import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import prisma from '../utils/prisma';
import { ConflictError, ValidationError } from '../utils/errors';
import { validarCPF } from '../utils/cpf';
import {
  FINALIDADE_POR_TIPO,
  BASE_LEGAL_POR_FINALIDADE,
  TIPOS_OBRIGATORIOS,
  isTipoDocumento,
} from '../utils/legalDocs';

// ── Schema ──────────────────────────────────────────────────────────────

const consentimentoItemSchema = z.object({
  // O cliente envia APENAS intenção (tipo). A versão vigente é resolvida no
  // servidor; `versao` aqui é opcional e serve apenas para detectar clientes
  // com informação desatualizada (LGPD: nunca confiar no browser como prova).
  tipo: z.string().min(1, 'Tipo de documento é obrigatório.'),
  concedido: z.boolean(),
  versao: z.number().int().positive().optional(),
});

const solicitarAssinaturaSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  nomes: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'Apenas dígitos.').refine(validarCPF, { message: 'CPF inválido.' }),
  senha: z.string().min(8, 'Senha deve ter ao menos 8 caracteres.'),
  consentimentos: z.array(consentimentoItemSchema).min(1, 'Consentimentos são obrigatórios (LGPD).'),
  locale: z.string().min(2).max(10).optional(),
});

// ── Helpers ─────────────────────────────────────────────────────────────

/**
 * LGPD (PER-18) — valida os consentimentos de signup e resolve as versões
 * vigentes NO SERVIDOR. Lança ValidationError com mensagens pt-BR claras.
 *
 * Regras:
 * - Obrigatórios exatos: terms e privacy, concedido = true, sem duplicatas.
 * - Tipos desconhecidos → rejeitados.
 * - `versao` enviada pelo cliente diferente da vigente → rejeitada (stale).
 * - Opcionais (marketing/newsletter/cookies-analytics) são independentes.
 * - Opcionais concedidos (concedido=true) exigem documento ativo e versão
 *   vigente; opcionais recusados (concedido=false) não geram evento no ledger
 *   (ausência = não consentido) e não exigem documento publicado.
 */
async function validarConsentimentos(
  itens: z.infer<typeof solicitarAssinaturaSchema>['consentimentos']
): Promise<Map<string, { id: string; versao: number }>> {
  // 1. Duplicatas e tipos desconhecidos
  const vistos = new Set<string>();
  for (const item of itens) {
    if (!isTipoDocumento(item.tipo)) {
      throw new ValidationError(`Tipo de consentimento desconhecido: ${item.tipo}.`);
    }
    if (vistos.has(item.tipo)) {
      throw new ValidationError(`Consentimento duplicado para: ${item.tipo}.`);
    }
    vistos.add(item.tipo);
  }

  // 2. Obrigatórios presentes e concedidos
  for (const tipo of TIPOS_OBRIGATORIOS) {
    const item = itens.find((i) => i.tipo === tipo);
    if (!item) {
      throw new ValidationError(
        tipo === 'terms'
          ? 'Aceitação dos Termos de Serviço é obrigatória.'
          : 'Aceitação da Política de Privacidade é obrigatória.'
      );
    }
    if (item.concedido !== true) {
      throw new ValidationError(
        tipo === 'terms'
          ? 'Aceitação dos Termos de Serviço é obrigatória.'
          : 'Aceitação da Política de Privacidade é obrigatória.'
      );
    }
  }

  // 3. Resolve as versões ativas no servidor (fonte de verdade)
  const tiposRequisitados = [...vistos];
  const documentos = await prisma.documentoLegal.findMany({
    where: { tipo: { in: tiposRequisitados }, ativo: true },
  });
  const docPorTipo = new Map(documentos.map((d) => [d.tipo, d]));

  const resolvidos = new Map<string, { id: string; versao: number }>();
  for (const item of itens) {
    // Recusa de opcional (concedido=false) não gera evento no ledger de
    // consentimento (ausência = não consentido; ver loop de persistência),
    // portanto não exige documento publicado nem validação de versão.
    // Obrigatórios com concedido=false já foram rejeitados acima.
    if (item.concedido === false && !(TIPOS_OBRIGATORIOS as readonly string[]).includes(item.tipo)) {
      continue;
    }
    const doc = docPorTipo.get(item.tipo);
    if (!doc) {
      // Tipo conhecido sem versão ativa publicada → não há base verificável.
      throw new ValidationError(
        `Documento "${item.tipo}" não está disponível no momento. Tente novamente mais tarde.`
      );
    }
    if (item.versao !== undefined && item.versao !== doc.versao) {
      throw new ValidationError(
        `Versão desatualizada para "${item.tipo}". Recarregue a página e tente novamente.`
      );
    }
    resolvidos.set(item.tipo, { id: doc.id, versao: doc.versao });
  }

  return resolvidos;
}

function gerarSlug(nome: string): string {
  const base = nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);

  const suffix = randomUUID().slice(0, 8);
  return `${base}-${suffix}`;
}

// ── POST /api/public/solicitar-assinatura ───────────────────────────────

export async function solicitarAssinatura(req: Request, res: Response) {
  const body = solicitarAssinaturaSchema.parse(req.body);

  // Verificar se email já existe
  const emailExistente = await prisma.usuario.findFirst({
    where: { email: { equals: body.email, mode: 'insensitive' }, deletedAt: null },
  });
  if (emailExistente) throw new ConflictError('E-mail já está em uso.');

  // Verificar se CPF já existe
  const cpfExistente = await prisma.usuario.findUnique({ where: { cpf: body.cpf } });
  if (cpfExistente) throw new ConflictError('CPF já está cadastrado.');

  // LGPD (PER-18) — valida consentimentos e resolve versões vigentes no
  // servidor ANTES de qualquer escrita. Sem evidência válida → sem conta.
  const consentimentosResolvidos = await validarConsentimentos(body.consentimentos);

  // Gerar slug único baseado no nome
  const slug = gerarSlug(body.nomes);

  const locale = body.locale ?? 'pt-BR';

  // Criar empresa + config + admin + assinatura + consentimentos em transação
  const resultado = await prisma.$transaction(async (tx) => {
    const empresa = await tx.empresa.create({
      data: {
        nome: `${body.nomes.split(' ')[0]} - Bate Pontos`,
        slug,
      },
    });

    await tx.configuracaoEmpresa.create({
      data: {
        empresaId: empresa.id,
        cargaHorariaDiaria: 480,
        tempoAlmocoMaximo: 60,
      },
    });

    const admin = await tx.usuario.create({
      data: {
        nomeCompleto: body.nomes.trim(),
        email: body.email,
        cpf: body.cpf,
        senhaHash: await bcrypt.hash(body.senha, 12),
        tipo: 'administrador',
        // The signup password is already chosen and confirmed by the user.
        trocarSenha: false,
        empresaId: empresa.id,
      },
    });

    // Criar assinatura trial com duração configurável (padrão de desenvolvimento: 30 dias)
    const trialEndsAt = new Date();
    const trialPeriodDays = parseInt(process.env.TRIAL_PERIOD_DAYS || '30', 10);
    trialEndsAt.setDate(trialEndsAt.getDate() + trialPeriodDays);

    await tx.assinatura.create({
      data: {
        empresaId: empresa.id,
        stripeCustomerId: `trial_${empresa.id}`,
        status: 'trialing',
        trialEndsAt,
      },
    });

    // LGPD (PER-18) — evidência de consentimento na MESMA transação.
    // Apenas concessões (concedido=true) geram eventos; recusa de opcionais
    // não gera evento (ausência = não consentido). ipAddress/userAgent ficam
    // NULL até aprovação legal explícita (Fase 0 do plano).
    for (const item of body.consentimentos) {
      if (item.concedido !== true) continue;
      // Já validado por validarConsentimentos (isTipoDocumento) — guarda para
      // o type checker e para defesa em profundidade.
      if (!isTipoDocumento(item.tipo)) continue;
      const doc = consentimentosResolvidos.get(item.tipo)!;
      const finalidade = FINALIDADE_POR_TIPO[item.tipo];
      await tx.consentimento.create({
        data: {
          usuarioId: admin.id,
          documentoId: doc.id,
          finalidade,
          baseLegal: BASE_LEGAL_POR_FINALIDADE[finalidade] ?? 'aguardando_dpo',
          concedido: true,
          concedidoEm: new Date(),
          origem: 'signup',
          locale,
          // ipAddress / userAgent: não populados (decisão PER-18 Fase 0)
        },
      });
    }

    return { empresa, admin };
  });

  return res.status(201).json({
    sucesso: true,
    mensagem: 'Empresa criada com sucesso! Use o e-mail e a senha definidos para acessar.',
    dados: {
      empresaId: resultado.empresa.id,
      empresaNome: resultado.empresa.nome,
      adminEmail: resultado.admin.email,
    },
  });
}
