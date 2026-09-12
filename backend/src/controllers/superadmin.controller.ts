import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';
import { NotFoundError, ConflictError, ForbiddenError, ValidationError } from '../utils/errors';
import { z } from 'zod';
import { validarCPF } from '../utils/cpf';

// ============================================
// ZOD SCHEMAS
// ============================================

const criarEmpresaSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Slug inválido. Use apenas letras minúsculas, números e hífen.'),
  billingMode: z.enum(['stripe', 'free_forever']).default('stripe'),
  admin: z.object({
    nome: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
    email: z.string().email('E-mail inválido.'),
    cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'CPF deve conter apenas números.').refine(validarCPF, { message: 'CPF inválido. Verifique os dígitos verificadores.' }),
    senha: z.string().min(8, 'Senha deve ter ao menos 8 caracteres.'),
  }),
  logoUrl: z.string().max(5_000_000).optional().nullable(),
  corPrimaria: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor deve ser hexadecimal (#RRGGBB).').optional().nullable(),
  cargaHorariaDiaria: z.number().int().min(1).optional(),
  tempoAlmocoMaximo: z.number().int().min(0).optional(),
});

const atualizarEmpresaSchema = z.object({
  nome: z.string().min(2).optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/).optional(),
  ativo: z.boolean().optional(),
});

const atualizarBillingModeSchema = z.object({
  billingMode: z.enum(['stripe', 'free_forever']),
});

const REGULARIZATION_GRACE_DAYS = 7;

function calcularFimDaRegularizacao() {
  return new Date(Date.now() + REGULARIZATION_GRACE_DAYS * 24 * 60 * 60 * 1000);
}

const criarAdminSchema = z.object({
  nome: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  email: z.string().email('E-mail inválido.'),
  cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'CPF deve conter apenas números.').refine(validarCPF, { message: 'CPF inválido. Verifique os dígitos verificadores.' }),
  senha: z.string().min(8, 'Senha deve ter ao menos 8 caracteres.'),
});

const atualizarAdminSchema = z.object({
  nome: z.string().min(3).optional(),
  email: z.string().email().optional(),
  ativo: z.boolean().optional(),
});

type FinancialFilterInput = {
  status?: unknown;
  search?: unknown;
  dateFrom?: unknown;
  dateTo?: unknown;
  trialEndFrom?: unknown;
  trialEndTo?: unknown;
  periodEndFrom?: unknown;
  periodEndTo?: unknown;
};

function parseDateRange(dateFrom?: string, dateTo?: string) {
  if (!dateFrom && !dateTo) {
    return null;
  }

  return {
    ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
    ...(dateTo ? { lte: new Date(dateTo) } : {}),
  };
}

function buildFinancialSearchClause(searchTerm: string): Prisma.AssinaturaWhereInput {
  return {
    OR: [
      { stripeCustomerId: { contains: searchTerm, mode: 'insensitive' } },
      { stripeSubscriptionId: { contains: searchTerm, mode: 'insensitive' } },
      {
        empresa: {
          is: {
            OR: [
              { nome: { contains: searchTerm, mode: 'insensitive' } },
              { slug: { contains: searchTerm, mode: 'insensitive' } },
              {
                usuarios: {
                  some: {
                    OR: [
                      { email: { contains: searchTerm, mode: 'insensitive' } },
                      { nomeCompleto: { contains: searchTerm, mode: 'insensitive' } },
                    ],
                  },
                },
              },
            ],
          },
        },
      },
    ],
  };
}

export function buildFinancialAssinaturaWhere(filters: FinancialFilterInput): Prisma.AssinaturaWhereInput {
  const assinaturaWhere: Prisma.AssinaturaWhereInput = {};
  const searchTerm = typeof filters.search === 'string' ? filters.search.trim() : '';
  const normalizedTrialFrom = typeof (filters.trialEndFrom ?? filters.dateFrom) === 'string'
    ? String(filters.trialEndFrom ?? filters.dateFrom)
    : undefined;
  const normalizedTrialTo = typeof (filters.trialEndTo ?? filters.dateTo) === 'string'
    ? String(filters.trialEndTo ?? filters.dateTo)
    : undefined;
  const normalizedPeriodFrom = typeof (filters.periodEndFrom ?? filters.dateFrom) === 'string'
    ? String(filters.periodEndFrom ?? filters.dateFrom)
    : undefined;
  const normalizedPeriodTo = typeof (filters.periodEndTo ?? filters.dateTo) === 'string'
    ? String(filters.periodEndTo ?? filters.dateTo)
    : undefined;
  const andClauses: Prisma.AssinaturaWhereInput[] = [];
  const trialRange = parseDateRange(normalizedTrialFrom, normalizedTrialTo);
  const periodRange = parseDateRange(normalizedPeriodFrom, normalizedPeriodTo);

  if (typeof filters.status === 'string' && filters.status) {
    assinaturaWhere.status = filters.status as Prisma.AssinaturaWhereInput['status'];
  }

  if (trialRange || periodRange) {
    assinaturaWhere.OR = [
      ...(trialRange ? [{ trialEndsAt: trialRange }] : []),
      ...(periodRange ? [{ currentPeriodEnd: periodRange }] : []),
    ];
  }

  if (searchTerm) {
    andClauses.push(buildFinancialSearchClause(searchTerm));
  }

  if (andClauses.length) {
    assinaturaWhere.AND = andClauses;
  }

  return assinaturaWhere;
}

// ============================================
// CONTROLLER METHODS
// ============================================

// GET /api/super/empresas
export async function listarEmpresas(req: Request, res: Response) {
  const { ativo } = req.query;

  const where: Prisma.EmpresaWhereInput = {};
  if (ativo !== undefined) where.ativo = ativo === 'true';

  const empresas = await prisma.empresa.findMany({
    where,
    orderBy: { criadoEm: 'desc' },
  });

  const empresasIds = empresas.map((empresa) => empresa.id);
  const userCounts = empresasIds.length
    ? await prisma.usuario.groupBy({
        by: ['empresaId', 'tipo'],
        where: {
          empresaId: { in: empresasIds },
          deletedAt: null,
          tipo: { in: ['colaborador', 'administrador'] },
        },
        _count: { _all: true },
      })
    : [];

  const totalsByEmpresa = new Map<string, { totalColaboradores: number; totalAdmins: number }>();
  for (const count of userCounts) {
    if (!count.empresaId) {
      continue;
    }

    const current = totalsByEmpresa.get(count.empresaId) ?? { totalColaboradores: 0, totalAdmins: 0 };
    if (count.tipo === 'colaborador') {
      current.totalColaboradores = count._count._all;
    }
    if (count.tipo === 'administrador') {
      current.totalAdmins = count._count._all;
    }
    totalsByEmpresa.set(count.empresaId, current);
  }

  const dados = empresas.map((emp) => {
    const totals = totalsByEmpresa.get(emp.id) ?? { totalColaboradores: 0, totalAdmins: 0 };
    return {
      id: emp.id,
      nome: emp.nome,
      slug: emp.slug,
      logoUrl: emp.logoUrl,
      corPrimaria: emp.corPrimaria,
      billingMode: emp.billingMode,
      gracePeriodEndsAt: emp.gracePeriodEndsAt,
      ativo: emp.ativo,
      criadoEm: emp.criadoEm,
      totalColaboradores: totals.totalColaboradores,
      totalAdmins: totals.totalAdmins,
    };
  });

  return res.json({ sucesso: true, dados });
}

// POST /api/super/empresas
export async function criarEmpresa(req: Request, res: Response) {
  const body = criarEmpresaSchema.parse(req.body);

  // Verificar slug único
  const slugExistente = await prisma.empresa.findUnique({ where: { slug: body.slug } });
  if (slugExistente) throw new ConflictError('Slug já está em uso.');

  // Verificar email admin único globalmente
  const emailExistente = await prisma.usuario.findFirst({
    where: { email: { equals: body.admin.email, mode: 'insensitive' }, deletedAt: null },
  });
  if (emailExistente) throw new ConflictError('E-mail do administrador já está em uso.');

  // Verificar CPF único globalmente
  const cpfExistente = await prisma.usuario.findFirst({
    where: { cpf: body.admin.cpf, deletedAt: null },
  });
  if (cpfExistente) throw new ConflictError('CPF do administrador já está em uso.');

  // Criar empresa + config + admin em transação
  // Hash password before the transaction to avoid holding the connection
  // open during the bcrypt computation (reduces P2028 transaction timeout risk on Neon serverless).
  const senhaHash = await bcrypt.hash(body.admin.senha, 12);

  const resultado = await prisma.$transaction(async (tx) => {
    const empresa = await tx.empresa.create({
      data: {
        nome: body.nome,
        slug: body.slug,
        logoUrl: body.logoUrl ?? null,
        corPrimaria: body.corPrimaria ?? null,
        billingMode: body.billingMode,
      },
    });

    await tx.configuracaoEmpresa.create({
      data: {
        empresaId: empresa.id,
        cargaHorariaDiaria: body.cargaHorariaDiaria ?? 480,
        tempoAlmocoMaximo: body.tempoAlmocoMaximo ?? 60,
      },
    });

    const admin = await tx.usuario.create({
      data: {
        nomeCompleto: body.admin.nome,
        email: body.admin.email,
        cpf: body.admin.cpf,
        senhaHash,
        tipo: 'administrador',
        trocarSenha: true,
        empresaId: empresa.id,
      },
    });

    return { empresa, admin };
  }, { timeout: 30000 });

  return res.status(201).json({
    sucesso: true,
    dados: {
      id: resultado.empresa.id,
      nome: resultado.empresa.nome,
      slug: resultado.empresa.slug,
      logoUrl: resultado.empresa.logoUrl,
      corPrimaria: resultado.empresa.corPrimaria,
      billingMode: resultado.empresa.billingMode,
      gracePeriodEndsAt: resultado.empresa.gracePeriodEndsAt,
      ativo: resultado.empresa.ativo,
      admin: {
        id: resultado.admin.id,
        nome: resultado.admin.nomeCompleto,
        email: resultado.admin.email,
      },
    },
  });
}

// GET /api/super/empresas/:id
export async function obterEmpresa(req: Request, res: Response) {
  const { id } = req.params;

  const empresa = await prisma.empresa.findUnique({
    where: { id },
    include: {
      configuracoes: true,
      usuarios: {
        where: { tipo: 'administrador', deletedAt: null },
        select: { id: true, nomeCompleto: true, email: true, ativo: true, criadoEm: true },
      },
    },
  });

  if (!empresa) throw new NotFoundError('Empresa');

  return res.json({
    sucesso: true,
    dados: {
      id: empresa.id,
      nome: empresa.nome,
      slug: empresa.slug,
      logoUrl: empresa.logoUrl,
      corPrimaria: empresa.corPrimaria,
      billingMode: empresa.billingMode,
      gracePeriodEndsAt: empresa.gracePeriodEndsAt,
      ativo: empresa.ativo,
      criadoEm: empresa.criadoEm,
      configuracoes: empresa.configuracoes,
      admins: empresa.usuarios.map((u) => ({
        id: u.id,
        nome: u.nomeCompleto,
        email: u.email,
        ativo: u.ativo,
        criadoEm: u.criadoEm,
      })),
    },
  });
}

// PATCH /api/super/empresas/:id
export async function atualizarEmpresa(req: Request, res: Response) {
  const { id } = req.params;
  const body = atualizarEmpresaSchema.parse(req.body);

  const empresa = await prisma.empresa.findUnique({ where: { id } });
  if (!empresa) throw new NotFoundError('Empresa');

  // Se slug está sendo alterado, verificar unicidade
  if (body.slug && body.slug !== empresa.slug) {
    const slugExistente = await prisma.empresa.findUnique({ where: { slug: body.slug } });
    if (slugExistente) throw new ConflictError('Slug já está em uso.');
  }

  const atualizada = await prisma.empresa.update({
    where: { id },
    data: {
      nome: body.nome ?? empresa.nome,
      slug: body.slug ?? empresa.slug,
      ativo: body.ativo ?? empresa.ativo,
    },
  });

  return res.json({
    sucesso: true,
    dados: {
      id: atualizada.id,
      nome: atualizada.nome,
      slug: atualizada.slug,
      ativo: atualizada.ativo,
    },
  });
}

// PATCH /api/super/empresas/:id/billing-mode
export async function atualizarBillingMode(req: Request, res: Response) {
  const { id } = req.params;
  const { billingMode } = atualizarBillingModeSchema.parse(req.body);

  const empresa = await prisma.empresa.findUnique({ where: { id } });
  if (!empresa) throw new NotFoundError('Empresa');

  const saiuDaIsencaoParaStripe = empresa.billingMode === 'free_forever' && billingMode === 'stripe';
  const voltouParaIsencao = billingMode === 'free_forever';

  const atualizada = await prisma.empresa.update({
    where: { id },
    data: {
      billingMode,
      gracePeriodEndsAt: saiuDaIsencaoParaStripe
        ? calcularFimDaRegularizacao()
        : voltouParaIsencao
          ? null
          : empresa.gracePeriodEndsAt,
      ...(voltouParaIsencao ? { ativo: true } : {}),
    },
    select: {
      id: true,
      nome: true,
      slug: true,
      billingMode: true,
      gracePeriodEndsAt: true,
      ativo: true,
    },
  });

  return res.json({ sucesso: true, dados: atualizada });
}

// DELETE /api/super/empresas/:id (soft delete)
export async function desativarEmpresa(req: Request, res: Response) {
  const { id } = req.params;

  const empresa = await prisma.empresa.findUnique({ where: { id } });
  if (!empresa) throw new NotFoundError('Empresa');

  await prisma.empresa.update({
    where: { id },
    data: { ativo: false },
  });

  return res.json({ sucesso: true, mensagem: 'Empresa desativada com sucesso.' });
}

// DELETE /api/super/empresas/:id/permanente (hard delete — cascade)
export async function excluirEmpresa(req: Request, res: Response) {
  const { id } = req.params;

  const empresa = await prisma.empresa.findUnique({ where: { id } });
  if (!empresa) throw new NotFoundError('Empresa');

  // Remove em cascata: Sessões → Histórico → Registros → FK intermediárias → Usuários → Config → Empresa
  // As cascatas do schema Prisma cuidam da maioria, limpamos sessões manualmente
  const usuarios = await prisma.usuario.findMany({
    where: { empresaId: id },
    select: { id: true },
  });
  const userIds = usuarios.map((u) => u.id);

  if (userIds.length > 0) {
    await prisma.sessao.deleteMany({ where: { usuarioId: { in: userIds } } });
    await prisma.historicoEdicao.deleteMany({ where: { ponto: { usuarioId: { in: userIds } } } });
    await prisma.registroPonto.deleteMany({ where: { usuarioId: { in: userIds } } });
  }

  // Remove a empresa (cascade: usuarios, config, cursos, turmas, aulas, cargos, etc.)
  await prisma.turmaAula.deleteMany({ where: { empresaId: id } });
  await prisma.funcionarioCargo.deleteMany({ where: { empresaId: id } });
  await prisma.professorCurso.deleteMany({ where: { empresaId: id } });
  await prisma.turma.deleteMany({ where: { empresaId: id } });
  await prisma.aula.deleteMany({ where: { empresaId: id } });
  await prisma.curso.deleteMany({ where: { empresaId: id } });
  await prisma.cargo.deleteMany({ where: { empresaId: id } });
  await prisma.configuracaoEmpresa.deleteMany({ where: { empresaId: id } });
  await prisma.usuario.deleteMany({ where: { empresaId: id } });

  await prisma.empresa.delete({ where: { id } });

  return res.json({ sucesso: true, mensagem: 'Empresa excluída permanentemente.' });
}

// GET /api/super/empresas/:id/admins
export async function listarAdmins(req: Request, res: Response) {
  const { id } = req.params;

  const empresa = await prisma.empresa.findUnique({ where: { id } });
  if (!empresa) throw new NotFoundError('Empresa');

  const admins = await prisma.usuario.findMany({
    where: { empresaId: id, tipo: 'administrador', deletedAt: null },
    select: { id: true, nomeCompleto: true, email: true, cpf: true, ativo: true, criadoEm: true },
  });

  return res.json({ sucesso: true, dados: admins });
}

// POST /api/super/empresas/:id/admins
export async function criarAdmin(req: Request, res: Response) {
  const { id } = req.params;
  const body = criarAdminSchema.parse(req.body);

  const empresa = await prisma.empresa.findUnique({ where: { id } });
  if (!empresa) throw new NotFoundError('Empresa');
  if (!empresa.ativo) throw new ForbiddenError('Não é possível criar admin em empresa desativada.');

  // Verificar email único globalmente
  const emailExistente = await prisma.usuario.findFirst({
    where: { email: { equals: body.email, mode: 'insensitive' }, deletedAt: null },
  });
  if (emailExistente) throw new ConflictError('E-mail já está em uso.');

  const hash = await bcrypt.hash(body.senha, 12);
  const admin = await prisma.usuario.create({
    data: {
      nomeCompleto: body.nome,
      email: body.email,
      cpf: body.cpf,
      senhaHash: hash,
      tipo: 'administrador',
      trocarSenha: true,
      empresaId: id,
    },
    select: { id: true, nomeCompleto: true, email: true, tipo: true },
  });

  return res.status(201).json({ sucesso: true, dados: admin });
}

// PATCH /api/super/empresas/:id/admins/:userId
export async function atualizarAdmin(req: Request, res: Response) {
  const { id, userId } = req.params;
  const body = atualizarAdminSchema.parse(req.body);

  const admin = await prisma.usuario.findFirst({
    where: { id: userId, empresaId: id, tipo: 'administrador', deletedAt: null },
  });
  if (!admin) throw new NotFoundError('Administrador');

  // Se email está sendo alterado, verificar unicidade
  if (body.email && body.email !== admin.email) {
    const emailExistente = await prisma.usuario.findFirst({
      where: { email: { equals: body.email, mode: 'insensitive' }, deletedAt: null, id: { not: userId } },
    });
    if (emailExistente) throw new ConflictError('E-mail já está em uso.');
  }

  const atualizado = await prisma.usuario.update({
    where: { id: userId },
    data: {
      nomeCompleto: body.nome ?? admin.nomeCompleto,
      email: body.email ?? admin.email,
      ativo: body.ativo ?? admin.ativo,
    },
    select: { id: true, nomeCompleto: true, email: true, ativo: true },
  });

  return res.json({ sucesso: true, dados: atualizado });
}

// DELETE /api/super/empresas/:id/admins/:userId (soft delete)
export async function desativarAdmin(req: Request, res: Response) {
  const { id, userId } = req.params;

  const admin = await prisma.usuario.findFirst({
    where: { id: userId, empresaId: id, tipo: 'administrador', deletedAt: null },
  });
  if (!admin) throw new NotFoundError('Administrador');

  await prisma.usuario.update({
    where: { id: userId },
    data: { deletedAt: new Date(), ativo: false },
  });

  return res.json({ sucesso: true, mensagem: 'Administrador desativado com sucesso.' });
}

// ============================================
// SUPERADMIN FINANCIAL DASHBOARD
// ============================================

// GET /api/super/empresas/financiero
// Paginated companies table with subscription info
export async function listarEmpresasFinanceiro(req: Request, res: Response) {
  const {
    page = '1',
    limit = '20',
    status,
    search,
    dateFrom,
    dateTo,
    trialEndFrom,
    trialEndTo,
    periodEndFrom,
    periodEndTo,
    sort_by,
    sort_dir,
  } = req.query;

  const pageNum = Math.max(1, parseInt(page as string, 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10)));
  const skip = (pageNum - 1) * limitNum;

  const assinaturaWhere = buildFinancialAssinaturaWhere({
    status,
    search,
    dateFrom,
    dateTo,
    trialEndFrom,
    trialEndTo,
    periodEndFrom,
    periodEndTo,
  });

  const allowedSortFields: Record<string, Prisma.AssinaturaOrderByWithRelationInput> = {
    status: { status: sort_dir === 'desc' ? 'desc' : 'asc' },
    trialEndsAt: { trialEndsAt: sort_dir === 'desc' ? 'desc' : 'asc' },
    currentPeriodEnd: { currentPeriodEnd: sort_dir === 'desc' ? 'desc' : 'asc' },
    criadoEm: { criadoEm: sort_dir === 'desc' ? 'desc' : 'asc' },
    empresaNome: { empresa: { nome: sort_dir === 'desc' ? 'desc' : 'asc' } },
    empresaSlug: { empresa: { slug: sort_dir === 'desc' ? 'desc' : 'asc' } },
  };

  const orderBy = (typeof sort_by === 'string' && allowedSortFields[sort_by]) ? allowedSortFields[sort_by] : { criadoEm: 'desc' as const };

  const [assinaturas, total] = await Promise.all([
    prisma.assinatura.findMany({
      where: assinaturaWhere,
      include: {
        empresa: {
          select: {
            id: true,
            nome: true,
            slug: true,
            stripeCustomerId: true,
            trialEndsAt: true,
            usuarios: {
              where: { tipo: 'administrador', deletedAt: null },
              select: { email: true, nomeCompleto: true },
              take: 1,
            },
          },
        },
      },
      orderBy,
      skip,
      take: limitNum,
    }),
    prisma.assinatura.count({ where: assinaturaWhere }),
  ]);

  const dados = assinaturas.map((a) => ({
    empresaId: a.empresa.id,
    empresaNome: a.empresa.nome,
    empresaSlug: a.empresa.slug,
    adminEmail: a.empresa.usuarios[0]?.email ?? null,
    adminNome: a.empresa.usuarios[0]?.nomeCompleto ?? null,
    stripeCustomerId: a.stripeCustomerId,
    stripeSubscriptionId: a.stripeSubscriptionId,
    status: a.status,
    trialEndsAt: a.trialEndsAt,
    currentPeriodStart: a.currentPeriodStart,
    currentPeriodEnd: a.currentPeriodEnd,
    cancelAtPeriodEnd: a.cancelAtPeriodEnd,
    canceledAt: a.canceledAt,
    // Computed
    daysRemaining: a.trialEndsAt
      ? Math.max(0, Math.ceil((a.trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : a.currentPeriodEnd
      ? Math.max(0, Math.ceil((a.currentPeriodEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : null,
    nextChargeDate: a.currentPeriodEnd ?? a.trialEndsAt,
    lastPaymentDate: null, // Could be fetched from Stripe invoice history
    customerPortalUrl: a.stripeCustomerId
      ? `https://billing.stripe.com/p/login/${a.stripeCustomerId}`
      : null,
    stripeDashboardUrl: a.stripeSubscriptionId
      ? `https://dashboard.stripe.com/subscriptions/${a.stripeSubscriptionId}`
      : null,
  }));

  return res.json({
    sucesso: true,
    dados,
    paginacao: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
}

// GET /api/super/empresas/financiero/export
// CSV export of financial report
export async function exportarRelatorioFinanceiro(req: Request, res: Response) {
  const { status, search, dateFrom, dateTo, trialEndFrom, trialEndTo, periodEndFrom, periodEndTo } = req.query;

  const assinaturaWhere = buildFinancialAssinaturaWhere({
    status,
    search,
    dateFrom,
    dateTo,
    trialEndFrom,
    trialEndTo,
    periodEndFrom,
    periodEndTo,
  });

  const assinaturas = await prisma.assinatura.findMany({
    where: assinaturaWhere,
    include: {
      empresa: {
        select: {
          id: true,
          nome: true,
          slug: true,
          stripeCustomerId: true,
          trialEndsAt: true,
          usuarios: {
            where: { tipo: 'administrador', deletedAt: null },
            select: { email: true, nomeCompleto: true },
            take: 1,
          },
        },
      },
    },
    orderBy: { criadoEm: 'desc' },
  });

  const csvHeader = [
    'empresa_id',
    'empresa_nome',
    'empresa_slug',
    'admin_nome',
    'admin_email',
    'stripe_customer_id',
    'stripe_subscription_id',
    'status',
    'trial_ends_at',
    'current_period_start',
    'current_period_end',
    'cancel_at_period_end',
    'canceled_at',
    'amount_paid_brl', // Would need to fetch from Stripe invoices
  ].join(',');

  const csvRows = assinaturas.map((a) => [
    a.empresa.id,
    `"${a.empresa.nome.replace(/\"/g, '\\"')}"`, // Escape quotes
    a.empresa.slug,
    a.empresa.usuarios[0]?.nomeCompleto ?? '',
    a.empresa.usuarios[0]?.email ?? '',
    a.stripeCustomerId ?? '',
    a.stripeSubscriptionId ?? '',
    a.status,
    a.trialEndsAt?.toISOString() ?? '',
    a.currentPeriodStart?.toISOString() ?? '',
    a.currentPeriodEnd?.toISOString() ?? '',
    a.cancelAtPeriodEnd ? 'true' : 'false',
    a.canceledAt?.toISOString() ?? '',
    '450.00', // Fixed plan price (monthly anchor; annual ≈ R$425/mês)
  ].join(','));

  const csv = [csvHeader, ...csvRows].join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="relatorio-financeiro-${new Date().toISOString().split('T')[0]}.csv"`);
  return res.send(csv);
}

// GET /api/super/empresas/financiero/metrics
// Aggregated metrics: MRR, churn, trials
export async function obterMetricasFinanceiras(req: Request, res: Response) {
  const now = new Date();
  const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  // Get all assinaturas
  const [
    allAssinaturas,
    activeAssinaturas,
    trialAssinaturas,
    pastDueAssinaturas,
    canceledThisMonth,
    canceledLastMonth,
  ] = await Promise.all([
    prisma.assinatura.findMany({
      select: { status: true, currentPeriodEnd: true, trialEndsAt: true, criadoEm: true },
    }),
    prisma.assinatura.count({ where: { status: 'active' } }),
    prisma.assinatura.count({ where: { status: 'trialing' } }),
    prisma.assinatura.count({ where: { status: 'past_due' } }),
    prisma.assinatura.count({
      where: {
        status: 'canceled',
        canceledAt: { gte: firstDayThisMonth, lte: now },
      },
    }),
    prisma.assinatura.count({
      where: {
        status: 'canceled',
        canceledAt: { gte: firstDayLastMonth, lte: lastDayLastMonth },
      },
    }),
  ]);

  // MRR: active subscriptions * 450 BRL (monthly plan anchor; annual ≈ R$425/mês)
  const mrr = activeAssinaturas * 450;

  // Churn rate
  const activeStartOfMonth = activeAssinaturas + canceledThisMonth; // Approximation
  const churnRate = activeStartOfMonth > 0 ? (canceledThisMonth / activeStartOfMonth) * 100 : 0;

  // Active trials
  const activeTrials = allAssinaturas.filter(a => a.status === 'trialing' && a.trialEndsAt && a.trialEndsAt > now).length;

  // Expired trials without payment (trialing but trialEndsAt < now)
  const expiredTrialsNoPayment = allAssinaturas.filter(
    a => a.status === 'trialing' && a.trialEndsAt && a.trialEndsAt < now
  ).length;

  // Trials ending in next 7 days
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const trialsEndingSoon = allAssinaturas.filter(
    a => a.status === 'trialing' && a.trialEndsAt && a.trialEndsAt > now && a.trialEndsAt <= sevenDaysFromNow
  ).length;

  // Total companies
  const totalEmpresas = await prisma.empresa.count();

  return res.json({
    sucesso: true,
    dados: {
      mrr: mrr,
      mrrFormatted: `R$ ${mrr.toFixed(2).replace('.', ',')}`,
      activeSubscriptions: activeAssinaturas,
      churnRate: parseFloat(churnRate.toFixed(2)),
      churnRateFormatted: `${churnRate.toFixed(2)}%`,
      activeTrials,
      expiredTrialsNoPayment,
      trialsEndingSoon,
      pastDueSubscriptions: pastDueAssinaturas,
      totalEmpresas,
      canceledThisMonth,
      canceledLastMonth,
      // Status breakdown
      statusBreakdown: allAssinaturas.reduce((acc, a) => {
        acc[a.status] = (acc[a.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    },
  });
}

// GET /api/super/empresas/financiero/:id/timeline
// Stripe event timeline for a company
export async function obterTimelineEmpresa(req: Request, res: Response) {
  const { id } = req.params;

  const empresa = await prisma.empresa.findUnique({
    where: { id },
    select: { id: true, nome: true, stripeCustomerId: true },
  });

  if (!empresa) {
    throw new NotFoundError('Empresa');
  }

  // Get Stripe events from our log
  const stripeEvents = await prisma.stripeEvent.findMany({
    where: {
      payload: {
        path: ['metadata', 'empresaId'],
        equals: id,
      },
    },
    orderBy: { processedAt: 'desc' },
    take: 50,
  });

  // Map event types to friendly names
  const eventMap: Record<string, string> = {
    'invoice.payment_succeeded': 'payment_succeeded',
    'invoice.payment_failed': 'payment_failed',
    'customer.subscription.updated': 'subscription_updated',
    'customer.subscription.deleted': 'canceled',
    'customer.subscription.trial_will_end': 'trial_ending',
    'checkout.session.completed': 'checkout_initiated',
  };

  const timeline = stripeEvents.map((e) => ({
    id: e.id,
    type: eventMap[e.type] || e.type,
    rawType: e.type,
    processedAt: e.processedAt,
    payload: e.payload,
    // Extract relevantFields ofuscar dados sensíveis
    description: getEventDescription(e.type, e.payload),
  }));

  return res.json({
    sucesso: true,
    dados: {
      empresa: { id: empresa.id, nome: empresa.nome, stripeCustomerId: empresa.stripeCustomerId },
      timeline,
    },
  });
}

function getEventDescription(type: string, payload: any): string {
  switch (type) {
    case 'invoice.payment_succeeded':
      return `Pagamento de R$ ${(payload.amount_paid / 100).toFixed(2).replace('.', ',')} confirmado`;
    case 'invoice.payment_failed':
      return `Pagamento de R$ ${(payload.amount_due / 100).toFixed(2).replace('.', ',')} falhou`;
    case 'customer.subscription.updated':
      return `Assinatura atualizada: ${payload.status}`;
    case 'customer.subscription.deleted':
      return 'Assinatura cancelada';
    case 'customer.subscription.trial_will_end':
      return 'Período de teste acabando em 3 dias';
    case 'checkout.session.completed':
      return 'Checkout iniciado';
    default:
      return type;
  }
}
