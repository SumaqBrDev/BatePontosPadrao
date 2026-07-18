import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';
import { NotFoundError, ConflictError, ForbiddenError, ValidationError } from '../utils/errors';
import { z } from 'zod';

// ============================================
// ZOD SCHEMAS
// ============================================

const criarEmpresaSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Slug inválido. Use apenas letras minúsculas, números e hífen.'),
  admin: z.object({
    nome: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
    email: z.string().email('E-mail inválido.'),
    cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'CPF deve conter apenas números.'),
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

const criarAdminSchema = z.object({
  nome: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  email: z.string().email('E-mail inválido.'),
  cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'CPF deve conter apenas números.'),
  senha: z.string().min(8, 'Senha deve ter ao menos 8 caracteres.'),
});

const atualizarAdminSchema = z.object({
  nome: z.string().min(3).optional(),
  email: z.string().email().optional(),
  ativo: z.boolean().optional(),
});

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
    include: {
      _count: {
        select: {
          usuarios: {
            where: { deletedAt: null },
          },
        },
      },
    },
    orderBy: { criadoEm: 'desc' },
  });

  // Calcular totalAdmins para cada empresa
  const dados = await Promise.all(empresas.map(async (emp) => {
    const totalAdmins = await prisma.usuario.count({
      where: { empresaId: emp.id, tipo: 'administrador', deletedAt: null },
    });
    return {
      id: emp.id,
      nome: emp.nome,
      slug: emp.slug,
      logoUrl: emp.logoUrl,
      corPrimaria: emp.corPrimaria,
      ativo: emp.ativo,
      criadoEm: emp.criadoEm,
      totalUsuarios: emp._count.usuarios,
      totalAdmins,
    };
  }));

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

  // Criar empresa + config + admin em transação
  const resultado = await prisma.$transaction(async (tx) => {
    const empresa = await tx.empresa.create({
      data: {
        nome: body.nome,
        slug: body.slug,
        logoUrl: body.logoUrl ?? null,
        corPrimaria: body.corPrimaria ?? null,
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
        senhaHash: await bcrypt.hash(body.admin.senha, 12),
        tipo: 'administrador',
        trocarSenha: true,
        empresaId: empresa.id,
      },
    });

    return { empresa, admin };
  });

  return res.status(201).json({
    sucesso: true,
    dados: {
      id: resultado.empresa.id,
      nome: resultado.empresa.nome,
      slug: resultado.empresa.slug,
      logoUrl: resultado.empresa.logoUrl,
      corPrimaria: resultado.empresa.corPrimaria,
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