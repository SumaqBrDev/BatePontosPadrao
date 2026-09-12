import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { UnauthorizedError, NotFoundError, ValidationError, ForbiddenError } from '../utils/errors';
import { AuthPayload, SESSAO_MAX_MS } from '../middlewares/auth';
import { temCargoProfessor } from '../utils/professor';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  senha: z.string().min(6, 'Senha deve ter ao menos 6 caracteres.'),
});

const trocaSenhaSchema = z.object({
  senhaAtual: z.string().min(1),
  novaSenha: z.string()
    .min(8, 'A nova senha deve ter no mínimo 8 caracteres.')
    .regex(/[A-Z]/, 'Deve conter ao menos uma letra maiúscula.')
    .regex(/[0-9]/, 'Deve conter ao menos um número.'),
});

const atualizarPerfilSchema = z.object({
  telefone: z
    .string()
    .regex(/^\d+$/, 'Telefone deve conter apenas dígitos.')
    .min(10, 'Telefone deve ter entre 10 e 11 dígitos (DDD + número).')
    .max(11, 'Telefone deve ter entre 10 e 11 dígitos (DDD + número).'),
});

function gerarTokens(payload: Omit<AuthPayload, 'iat' | 'exp'>) {
  const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET as string, {
    expiresIn: (process.env.JWT_ACCESS_EXPIRY as jwt.SignOptions['expiresIn']) || '10m',
  });
  const refreshToken = jwt.sign({ sub: payload.sub, nonce: randomUUID() }, process.env.JWT_REFRESH_SECRET as string, {
    expiresIn: (process.env.JWT_REFRESH_EXPIRY as jwt.SignOptions['expiresIn']) || '7d',
  });
  return { accessToken, refreshToken };
}

function calcularExpiraEmRefresh() {
  const expiraEm = new Date();
  expiraEm.setDate(expiraEm.getDate() + 7);
  return expiraEm;
}

type UsuarioAutenticavel = {
  id: string;
  nomeCompleto: string;
  email: string;
  tipo: 'super_admin' | 'administrador' | 'colaborador';
  ativo: boolean;
  trocarSenha: boolean;
  inhabilitado: boolean;
  telefone: string | null;
  empresaId: string | null;
  empresa?: { id: string; slug: string } | null;
};

type AlertaRegularizacao = {
  tipo: 'grace_period_admin' | 'grace_period_colaborador';
  gracePeriodEndsAt: string;
  diasRestantes: number;
};

/**
 * D4 — Deriva o papel efetivo de professor a partir de FuncionarioCargo ativo
 * na MESMA empresa. O valor derivado ('professor') vive apenas no JWT; o enum
 * do banco não é alterado. super_admin nunca é professor (sem empresa).
 */
async function montarPayload(usuario: UsuarioAutenticavel): Promise<Omit<AuthPayload, 'iat' | 'exp' | 'loginAt'>> {
  const empresaId = usuario.tipo === 'super_admin' ? null : usuario.empresaId;
  const temProfessor = usuario.tipo === 'colaborador'
    ? await temCargoProfessor(usuario.id, empresaId)
    : false;

  return {
    sub: usuario.id,
    tipo: temProfessor ? 'professor' : usuario.tipo,
    nome: usuario.nomeCompleto,
    empresaId,
    empresaSlug: empresaId ? usuario.empresa?.slug ?? null : null,
    inhabilitado: usuario.inhabilitado,
  };
}

async function avaliarRegularizacaoEmpresa(usuario: UsuarioAutenticavel): Promise<AlertaRegularizacao | null> {
  if (!usuario.empresaId || (usuario.tipo !== 'administrador' && usuario.tipo !== 'colaborador')) {
    return null;
  }

  const empresa = await prisma.empresa.findUnique({
    where: { id: usuario.empresaId },
    select: { ativo: true, billingMode: true, gracePeriodEndsAt: true },
  });

  if (!empresa) throw new ForbiddenError('Empresa não encontrada.');

  const now = new Date();
  if (empresa.billingMode === 'stripe' && empresa.gracePeriodEndsAt && new Date(empresa.gracePeriodEndsAt) <= now) {
    await prisma.empresa.update({
      where: { id: usuario.empresaId },
      data: { ativo: false },
    });
    throw new ForbiddenError(
      'O prazo de regularização expirou. A empresa foi inabilitada. Entre em contato com o suporte.',
      'EMPRESA_INABILITADA',
      { gracePeriodEndsAt: empresa.gracePeriodEndsAt }
    );
  }

  if (!empresa.ativo) {
    throw new ForbiddenError(
      'Empresa inabilitada. Regularize a assinatura para recuperar o acesso.',
      'EMPRESA_INABILITADA',
      { gracePeriodEndsAt: empresa.gracePeriodEndsAt }
    );
  }

  if (empresa.billingMode !== 'stripe' || !empresa.gracePeriodEndsAt || new Date(empresa.gracePeriodEndsAt) <= now) {
    return null;
  }

  return {
    tipo: usuario.tipo === 'administrador' ? 'grace_period_admin' : 'grace_period_colaborador',
    gracePeriodEndsAt: empresa.gracePeriodEndsAt.toISOString(),
    diasRestantes: Math.ceil((new Date(empresa.gracePeriodEndsAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
  };
}

export async function login(req: Request, res: Response) {
  const { email, senha } = loginSchema.parse(req.body);

  const usuario = await prisma.usuario.findFirst({
    where: { 
      email: { equals: email, mode: 'insensitive' },
      deletedAt: null 
    },
    include: {
      empresa: {
        select: { id: true, slug: true },
      },
    },
  });

  if (!usuario || !usuario.ativo) {
    throw new UnauthorizedError('E-mail ou senha inválidos.');
  }

  const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
  if (!senhaValida) {
    throw new UnauthorizedError('E-mail ou senha inválidos.');
  }

  const alerta = await avaliarRegularizacaoEmpresa(usuario);
  const base = await montarPayload(usuario);

  // D1 — loginAt é cunhado no login; Sessao.criadoEm ancora a mesma linha do tempo.
  const { accessToken, refreshToken } = gerarTokens({ ...base, loginAt: Date.now() });

  // Persiste refresh token
  const expiraEm = new Date();
  expiraEm.setDate(expiraEm.getDate() + 7);

  await prisma.sessao.create({
    data: {
      usuarioId: usuario.id,
      token: refreshToken,
      tokenType: 'refresh',
      ipAddress: req.ip,
      userAgent: req.headers?.['user-agent'],
      expiraEm,
    },
  });

  return res.json({
    sucesso: true,
    dados: {
      accessToken,
      refreshToken,
      usuario: {
        id: usuario.id,
        nome: usuario.nomeCompleto,
        email: usuario.email,
        tipo: base.tipo,
        professor: base.tipo === 'professor',
        inhabilitado: usuario.inhabilitado,
        trocarSenha: usuario.tipo === 'colaborador' && usuario.trocarSenha,
        ...(usuario.tipo !== 'super_admin' && {
          empresaId: usuario.empresaId,
          empresaSlug: usuario.empresa?.slug ?? null,
        }),
        alerta,
      },
    },
  });
}

export async function logout(req: Request, res: Response) {
  const { refreshToken } = req.body as { refreshToken?: string };

  if (refreshToken) {
    await prisma.sessao.updateMany({
      where: { token: refreshToken, usuarioId: req.usuario!.sub },
      data: { isActive: false },
    });
  }

  return res.json({ sucesso: true, mensagem: 'Sessão encerrada com sucesso.' });
}

export async function refreshToken(req: Request, res: Response) {
  const { refreshToken: token } = req.body as { refreshToken?: string };

  if (!token) throw new UnauthorizedError('Refresh token não fornecido.');

  let decoded: { sub: string };
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as { sub: string };
  } catch {
    throw new UnauthorizedError('Refresh token inválido ou expirado.');
  }

  const sessao = await prisma.sessao.findFirst({
    where: { token, isActive: true, expiraEm: { gt: new Date() } },
  });

  if (!sessao) throw new UnauthorizedError('Sessão não encontrada ou expirada.');

  // D1 — sessão absoluta: rejeita refresh após 10 minutos do login
  // (Sessao.criadoEm ancora o login) e invalida a sessão expirada.
  if (Date.now() - sessao.criadoEm.getTime() >= SESSAO_MAX_MS) {
    await prisma.sessao.updateMany({
      where: { token, isActive: true },
      data: { isActive: false },
    });
    throw new UnauthorizedError('Sessão expirada. Faça login novamente.');
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: decoded.sub, deletedAt: null },
    include: {
      empresa: {
        select: { id: true, slug: true },
      },
    },
  });

  if (!usuario || !usuario.ativo) throw new UnauthorizedError('Usuário inativo.');

  const base = await montarPayload(usuario);

  // D1 — o novo access token carrega o loginAt original (Sessao.criadoEm).
  const { accessToken, refreshToken } = gerarTokens({ ...base, loginAt: sessao.criadoEm.getTime() });

  try {
    await prisma.sessao.update({
      where: { token },
      data: {
        token: refreshToken,
        expiraEm: calcularExpiraEmRefresh(),
        ipAddress: req.ip,
        userAgent: req.headers?.['user-agent'],
      },
    });
  } catch (error) {
    if ((error as { code?: string })?.code === 'P2025') {
      throw new UnauthorizedError('Sessão inválida ou já renovada.');
    }

    throw error;
  }

  return res.json({ sucesso: true, dados: { accessToken, refreshToken } });
}

export async function trocarSenha(req: Request, res: Response) {
  const { senhaAtual, novaSenha } = trocaSenhaSchema.parse(req.body);
  const usuarioId = req.usuario!.sub;

  const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId } });
  if (!usuario) throw new NotFoundError('Usuário');

  const senhaValida = await bcrypt.compare(senhaAtual, usuario.senhaHash);
  if (!senhaValida) throw new ValidationError('Senha atual incorreta.');

  const hash = await bcrypt.hash(novaSenha, 12);
  await prisma.usuario.update({
    where: { id: usuarioId },
    data: { senhaHash: hash, trocarSenha: false },
  });

  return res.json({ sucesso: true, mensagem: 'Senha alterada com sucesso.' });
}

/**
 * PATCH /auth/profile — edição SOMENTE do próprio perfil (spec: Profile Update).
 * - Apenas `telefone` é editável nesta WU; validação exige apenas dígitos.
 * - Tentativa de mirar outro usuário (userId/usuarioId no corpo) → 403.
 * - Usuários inabilitados são bloqueados por `exigirHabilitado` na rota.
 */
export async function atualizarPerfil(req: Request, res: Response) {
  const body = req.body as Record<string, unknown>;

  if (body.userId !== undefined || body.usuarioId !== undefined) {
    throw new ForbiddenError('Você só pode alterar o seu próprio perfil.');
  }

  const { telefone } = atualizarPerfilSchema.parse(body);
  const usuarioId = req.usuario!.sub;

  const atualizado = await prisma.usuario.update({
    where: { id: usuarioId },
    data: { telefone },
    select: { id: true, nomeCompleto: true, email: true, telefone: true },
  });

  return res.json({ sucesso: true, dados: atualizado });
}

export async function resetarSenha(req: Request, res: Response) {
  // Apenas administradores; verificado pelo middleware exigirAdmin
  const { userId } = req.params;
  const { novaSenha } = req.body as { novaSenha: string };

  if (!novaSenha || novaSenha.length < 8) {
    throw new ValidationError('A nova senha deve ter no mínimo 8 caracteres.');
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: userId, deletedAt: null },
  });
  if (!usuario) throw new NotFoundError('Usuário');

  const solicitante = req.usuario!;
  const solicitanteEhSuperAdmin = solicitante.tipo === 'super_admin';

  if (!solicitanteEhSuperAdmin && usuario.empresaId !== solicitante.empresaId) {
    throw new NotFoundError('Usuário');
  }

  if (!solicitanteEhSuperAdmin && usuario.tipo !== 'colaborador') {
    throw new ForbiddenError('Administradores não podem redefinir a senha de outro administrador.');
  }

  const hash = await bcrypt.hash(novaSenha, 12);
  await prisma.usuario.update({
    where: { id: userId },
    data: { senhaHash: hash, trocarSenha: true },
  });

  return res.json({ sucesso: true, mensagem: 'Senha redefinida. Usuário deverá trocar no próximo acesso.' });
}
