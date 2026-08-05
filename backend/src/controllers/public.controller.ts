import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import prisma from '../utils/prisma';
import { ConflictError, ValidationError } from '../utils/errors';
import { validarCPF } from '../utils/cpf';

// ── Schema ──────────────────────────────────────────────────────────────

const solicitarAssinaturaSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  nomes: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'Apenas dígitos.').refine(validarCPF, { message: 'CPF inválido.' }),
});

// ── Helpers ─────────────────────────────────────────────────────────────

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

  // Gerar slug único baseado no nome
  const slug = gerarSlug(body.nomes);

  // Criar empresa + config + admin + assinatura em transação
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
        senhaHash: await bcrypt.hash(randomUUID().slice(0, 12), 12),
        tipo: 'administrador',
        trocarSenha: true,
        empresaId: empresa.id,
      },
    });

    // Criar assinatura trial de 15 dias
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 15);

    await tx.assinatura.create({
      data: {
        empresaId: empresa.id,
        stripeCustomerId: `trial_${empresa.id}`,
        status: 'trialing',
        trialEndsAt,
      },
    });

    return { empresa, admin };
  });

  return res.status(201).json({
    sucesso: true,
    mensagem: 'Empresa criada com sucesso! Verifique seu e-mail para acessar.',
    dados: {
      empresaId: resultado.empresa.id,
      empresaNome: resultado.empresa.nome,
      adminEmail: resultado.admin.email,
    },
  });
}
