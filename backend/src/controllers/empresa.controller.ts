import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors';
import { getEmpresaId } from '../utils/tenant';
import { resolverFusoHorario } from '../utils/timezone';
import { z } from 'zod';
import { stripHtml } from '../utils/sanitize';

const atualizarConfigAdminSchema = z.object({
  logoUrl: z.string().max(5000000, 'Logo muito grande (máx 5MB).').optional().nullable(),
  corPrimaria: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor deve estar no formato #RRGGBB.').optional().nullable(),
  cargaHorariaDiaria: z.number().int().min(1, 'Carga horária deve ser positiva.').optional(),
  tempoAlmocoMaximo: z.number().int().min(0, 'Tempo de almoço não pode ser negativo.').optional(),
  sabadoSimplificado: z.boolean().optional(),
  toleranciaMinutos: z.number().int().min(0, 'Tolerância não pode ser negativa.').max(60, 'Tolerância máxima é 60 minutos.').optional(),
});

const atualizarConfigSuperAdminSchema = atualizarConfigAdminSchema.extend({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.').transform(s => stripHtml(s) ?? '').optional(),
});

/**
 * GET /api/admin/empresa
 * Retorna os dados da empresa do admin autenticado + configurações
 */
export async function obterMinhaEmpresa(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);

  const empresa = await prisma.empresa.findUnique({
    where: { id: empresaId },
    include: {
      configuracoes: true,
    },
  });

  if (!empresa) throw new NotFoundError('Empresa');

  // Se não tem config, cria uma com defaults
  let config = empresa.configuracoes ?? null;
  if (!config) {
    config = await prisma.configuracaoEmpresa.create({
      data: { empresaId },
    });
  }

  return res.json({
    sucesso: true,
    dados: {
      id: empresa.id,
      nome: empresa.nome,
      slug: empresa.slug,
      logoUrl: empresa.logoUrl,
      corPrimaria: empresa.corPrimaria,
      ativo: empresa.ativo,
      cargaHorariaDiaria: config.cargaHorariaDiaria,
      tempoAlmocoMaximo: config.tempoAlmocoMaximo,
      sabadoSimplificado: config.sabadoSimplificado,
      toleranciaMinutos: config.toleranciaMinutos,
      fusoHorario: config.fusoHorario,
    },
  });
}

/**
 * PATCH /api/admin/empresa
 * Atualiza dados da empresa e configurações do admin autenticado
 * REGRAS:
 * - Admin de empresa: pode editar logoUrl, corPrimaria, cargaHorariaDiaria, tempoAlmocoMaximo
 * - Super admin: pode editar tudo (incluindo nome)
 */
export async function atualizarMinhaEmpresa(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);

  const isSuperAdmin = req.usuario!.tipo === 'super_admin';
  const schema = isSuperAdmin ? atualizarConfigSuperAdminSchema : atualizarConfigAdminSchema;
  const body = schema.parse(req.body);

  // Validacao extra: admin de empresa nao pode editar nome
  if (!isSuperAdmin && req.body.nome !== undefined) {
    throw new ForbiddenError('Apenas super_admin pode alterar o nome da empresa.');
  }

  // Atualizar dados da empresa
  const empresaData: Record<string, unknown> = {};
  if (req.body.nome !== undefined) empresaData.nome = req.body.nome;
  if (body.logoUrl !== undefined) empresaData.logoUrl = body.logoUrl;
  if (body.corPrimaria !== undefined) empresaData.corPrimaria = body.corPrimaria;

  if (Object.keys(empresaData).length > 0) {
    await prisma.empresa.update({
      where: { id: empresaId },
      data: empresaData,
    });
  }

  // Atualizar configurações da empresa
  const configData: Record<string, unknown> = {};
  if (body.cargaHorariaDiaria !== undefined) configData.cargaHorariaDiaria = body.cargaHorariaDiaria;
  if (body.tempoAlmocoMaximo !== undefined) configData.tempoAlmocoMaximo = body.tempoAlmocoMaximo;
  if (body.sabadoSimplificado !== undefined) configData.sabadoSimplificado = body.sabadoSimplificado;
  if (body.toleranciaMinutos !== undefined) configData.toleranciaMinutos = body.toleranciaMinutos;

  if (Object.keys(configData).length > 0) {
    // Upsert: cria se não existir
    const existing = await prisma.configuracaoEmpresa.findUnique({
      where: { empresaId },
    });

    if (existing) {
      await prisma.configuracaoEmpresa.update({
        where: { empresaId },
        data: configData,
      });
    } else {
      await prisma.configuracaoEmpresa.create({
        data: {
          empresaId,
          ...configData as { cargaHorariaDiaria?: number; tempoAlmocoMaximo?: number; sabadoSimplificado?: boolean; toleranciaMinutos?: number },
        },
      });
    }
  }

  // Retornar dados atualizados
  const empresa = await prisma.empresa.findUnique({
    where: { id: empresaId },
    include: { configuracoes: true },
  });

  const config = empresa?.configuracoes ?? null;

  return res.json({
    sucesso: true,
    dados: {
      id: empresa!.id,
      nome: empresa!.nome,
      slug: empresa!.slug,
      logoUrl: empresa!.logoUrl,
      corPrimaria: empresa!.corPrimaria,
      cargaHorariaDiaria: config?.cargaHorariaDiaria ?? 480,
      tempoAlmocoMaximo: config?.tempoAlmocoMaximo ?? 60,
      sabadoSimplificado: config?.sabadoSimplificado ?? true,
      toleranciaMinutos: config?.toleranciaMinutos ?? 10,
      fusoHorario: resolverFusoHorario(config?.fusoHorario),
    },
  });
}

/**
 * GET /api/empresa/config
 * Retorna configuração pública da empresa para branding no frontend
 * Usa o slug ou empresa_id do header para identificar a empresa
 */
export async function obterConfigPublica(req: Request, res: Response) {
  // Tenta usar empresa_id do usuário autenticado, ou slug da query
  const empresaId = req.usuario?.empresaId;
  const slug = req.query.slug as string | undefined;

  let empresa;

  if (empresaId) {
    empresa = await prisma.empresa.findUnique({
      where: { id: empresaId },
    });
  } else if (slug) {
    empresa = await prisma.empresa.findUnique({
      where: { slug },
    });
  } else {
    // Fallback: usar a primeira empresa ativa
    empresa = await prisma.empresa.findFirst({
      where: { ativo: true },
    });
  }

  if (!empresa) throw new NotFoundError('Empresa');

  return res.json({
    sucesso: true,
    dados: {
      nome: empresa.nome,
      slug: empresa.slug,
      logoUrl: empresa.logoUrl,
      corPrimaria: empresa.corPrimaria,
    },
  });
}
