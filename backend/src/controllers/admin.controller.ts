import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { NotFoundError, ValidationError, ForbiddenError, ConflictError } from '../utils/errors';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { validarCPF } from '../utils/cpf';
import { stripHtml } from '../utils/sanitize';
import { escopoEmpresa } from '../utils/tenant';
import { agoraEm, cargaHorariaDiariaDaEmpresa, fusoHorarioDaEmpresa, toUTCNoon } from '../utils/timezone';
import { calcularResumoSalario } from '../utils/salarioMensal';
import { classificarDia } from '../utils/contratoUtils';

const criarUsuarioSchema = z.object({
  nomeCompleto: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.').transform(s => stripHtml(s) ?? ''),
  cpf:          z.string().length(11, 'CPF deve ter exatamente 11 dígitos.').regex(/^\d+$/, 'CPF deve conter apenas dígitos.').refine(validarCPF, { message: 'CPF inválido. Verifique os dígitos verificadores.' }),
  email:        z.string().email('E-mail inválido.').toLowerCase(),
  tipo:         z.enum(['administrador', 'colaborador']).default('colaborador'),
  senhaInicial: z.string().min(8, 'Senha deve ter ao menos 8 caracteres.'),
  // Cargos opcionais na criação: aplicam-se SOMENTE a colaboradores (validado
  // no handler, onde há acesso ao banco para conferir a empresa).
  // cargoIds é o formato atual (zero, um ou vários); cargoId (singular) segue
  // aceito por backwards compatibility com clientes antigos.
  cargoId:      z.number().int().positive('Cargo inválido.').optional(),
  cargoIds:     z
    .array(z.number().int().positive('Cargo inválido.'))
    .optional()
    .transform((ids) => (ids ? [...new Set(ids)] : undefined)),
  salario:       z.number().positive('Salário deve ser positivo.').optional(),
  horasMensuais: z.number().int().min(1, 'Horas mensais deve ser maior que zero.').max(744, 'Máximo 744 horas/mês.').optional(),
  tipoContratoId: z.number().int().positive('Contrato inválido.').nullable().optional(),
});

const atualizarUsuarioSchema = z.object({
  nomeCompleto: z.string().min(3).transform(s => stripHtml(s) ?? '').optional(),
  email:        z.string().email().toLowerCase().optional(),
  tipo:         z.enum(['administrador', 'colaborador']).optional(),
  ativo:        z.boolean().optional(),
  salario:       z.number().positive('Salário deve ser positivo.').nullable().optional(),
  horasMensuais: z.number().int().min(1, 'Horas mensais deve ser maior que zero.').max(744, 'Máximo 744 horas/mês.').nullable().optional(),
  tipoContratoId: z.number().int().positive('Contrato inválido.').nullable().optional(),
  cpf:           z.string().length(11, 'CPF deve ter exatamente 11 dígitos.').regex(/^\d+$/, 'CPF deve conter apenas dígitos.').refine(validarCPF, { message: 'CPF inválido. Verifique os dígitos verificadores.' }).optional(),
  telefone:      z.string().max(20, 'Telefone muito longo.').nullable().optional(),
  cargoIds:      z.array(z.number().int().positive('Cargo inválido.')).nullable().optional(),
});

function tempoParaMinutos(valor: string | null | undefined): number {
  if (!valor) return 0;
  const [h = 0, m = 0] = String(valor).split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

function minutosParaHHMM(minutos: number): string | null {
  if (minutos <= 0) return null;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function diasConfigFallback(cargaHorariaDiaria: number): Record<string, number> {
  return Object.fromEntries([1, 2, 3, 4, 5, 6].map((dia) => [String(dia), cargaHorariaDiaria / 60]));
}

function statusPontoPorClassificacao(classificacao: string): 'verde' | 'amarelo' | 'vermelho' | 'incompleto' {
  if (classificacao === 'completo') return 'verde';
  if (classificacao === 'irregular') return 'amarelo';
  if (classificacao === 'parcial') return 'vermelho';
  return 'incompleto';
}

export async function listarRelatorioGeral(req: Request, res: Response) {
  const { mes, ano } = req.query as { mes?: string; ano?: string };

  const empresaId = req.usuario!.empresaId;
  const fuso = await fusoHorarioDaEmpresa(empresaId);
  const now = agoraEm(fuso);
  const m = mes ? parseInt(mes) - 1 : now.getUTCMonth();
  const a = ano ? parseInt(ano) : now.getUTCFullYear();
  const mm = String(m + 1).padStart(2, '0');
  const lastDay = new Date(a, m + 1, 0).getDate();
  const inicio = toUTCNoon(`${a}-${mm}-01`);
  const fim = toUTCNoon(`${a}-${mm}-${String(lastDay).padStart(2, '0')}`);
  const config = empresaId
    ? await prisma.configuracaoEmpresa.findUnique({
        where: { empresaId },
        select: { cargaHorariaDiaria: true, toleranciaMinutos: true },
      })
    : null;
  const cargaHorariaDiaria = config?.cargaHorariaDiaria ?? 480;
  const toleranciaMinutos = config?.toleranciaMinutos ?? 10;
  const fallbackDiasConfig = diasConfigFallback(cargaHorariaDiaria);

  const usuarios = await prisma.usuario.findMany({
    where: { 
      deletedAt: null, 
      ativo: true,
      ...escopoEmpresa(req),
    },
    select: {
      id: true,
      nomeCompleto: true,
      email: true,
      tipo: true,
      registros: {
        where: { dataRegistro: { gte: inicio, lte: fim } },
        select: { totalTrabalhado: true, dataRegistro: true, horaEntrada: true, saidaAlmoco: true, retornoAlmoco: true, horaSaida: true, faltou: true, feriado: true },
      },
      tipoContrato: { select: { diasConfig: true } },
    },
    orderBy: { nomeCompleto: 'asc' },
  });

  const relatorio = usuarios
    .filter(u => u.tipo === 'colaborador')
    .map(u => ({
    id:           u.id,
    nome:         u.nomeCompleto,
    email:        u.email,
    tipo:         u.tipo,
    totalDias:    u.registros.length,
    completos:    u.registros.filter(r => classificarDia(r, (u.tipoContrato?.diasConfig as Record<string, number>) ?? fallbackDiasConfig, r.dataRegistro, toleranciaMinutos) === 'completo').length,
    parciais:     u.registros.filter(r => classificarDia(r, (u.tipoContrato?.diasConfig as Record<string, number>) ?? fallbackDiasConfig, r.dataRegistro, toleranciaMinutos) === 'parcial').length,
    irregulares:  u.registros.filter(r => classificarDia(r, (u.tipoContrato?.diasConfig as Record<string, number>) ?? fallbackDiasConfig, r.dataRegistro, toleranciaMinutos) === 'irregular').length,
  }));

  const totalColaboradores = usuarios.filter(u => u.tipo === 'colaborador').length;
  const totalAdmins = usuarios.filter(u => u.tipo === 'administrador').length;

  return res.json({
    sucesso: true,
    dados: relatorio,
    periodo: `${String(m + 1).padStart(2, '0')}/${a}`,
    totalColaboradores,
    totalAdmins,
  });
}

export async function listarUsuarios(req: Request, res: Response) {
  // Equipe — administradores comuns enxergam SOMENTE colaboradores na página
  // Gerir Equipe (não podem editar/desativar administradores). O super_admin
  // (plataforma) mantém a visão completa.
  const usuarios = await prisma.usuario.findMany({
    where: {
      deletedAt: null,
      ...escopoEmpresa(req),
      ...(req.usuario!.tipo === 'super_admin' ? {} : { tipo: 'colaborador' as const }),
    },
    select: {
      id: true, nomeCompleto: true, cpf: true,
      email: true, tipo: true, ativo: true,
      trocarSenha: true, inhabilitado: true, criadoEm: true,
      salario: true, horasMensuais: true, telefone: true,
      tipoContrato: { select: { id: true, nome: true, tipoBase: true, horasMensuais: true, diasConfig: true } },
    },
    orderBy: { nomeCompleto: 'asc' },
  });

  return res.json({ sucesso: true, dados: usuarios });
}

export async function buscarUsuario(req: Request, res: Response) {
  const usuario = await prisma.usuario.findFirst({
    where: { id: req.params.id, deletedAt: null, ...escopoEmpresa(req) },
    select: {
      id: true, nomeCompleto: true, cpf: true, email: true, tipo: true, ativo: true,
      trocarSenha: true, inhabilitado: true, criadoEm: true, salario: true, horasMensuais: true, telefone: true,
      tipoContrato: { select: { id: true, nome: true, tipoBase: true, horasMensuais: true, diasConfig: true } },
    },
  });
  if (!usuario) throw new NotFoundError('Usuário');
  return res.json({ sucesso: true, dados: usuario });
}

export async function listarSalarioMensal(req: Request, res: Response) {
  const empresaId = req.usuario!.empresaId;
  if (!empresaId) throw new ForbiddenError('Super admin não tem empresa associada.');
  const { mes, ano } = req.query as { mes?: string; ano?: string };
  const fuso = await fusoHorarioDaEmpresa(empresaId);
  const agora = agoraEm(fuso);
  const mesNumero = mes === undefined ? agora.getUTCMonth() + 1 : Number(mes);
  const anoNumero = ano === undefined ? agora.getUTCFullYear() : Number(ano);
  if (!Number.isInteger(mesNumero) || mesNumero < 1 || mesNumero > 12 || !Number.isInteger(anoNumero) || anoNumero < 2000 || anoNumero > 9999) {
    throw new ValidationError('mes (1-12) e ano válidos são obrigatórios.');
  }

  const mm = String(mesNumero).padStart(2, '0');
  const ultimoDia = new Date(anoNumero, mesNumero, 0).getDate();
  const inicio = toUTCNoon(`${anoNumero}-${mm}-01`);
  const fim = toUTCNoon(`${anoNumero}-${mm}-${String(ultimoDia).padStart(2, '0')}`);
  const cargaDiaria = await cargaHorariaDiariaDaEmpresa(empresaId);
  const usuarios = await prisma.usuario.findMany({
    where: { deletedAt: null, ativo: true, tipo: 'colaborador', salario: { not: null }, ...escopoEmpresa(req) },
    select: {
      id: true, nomeCompleto: true, salario: true, horasMensuais: true,
      tipoContrato: { select: { nome: true, tipoBase: true, horasMensuais: true, diasConfig: true } },
      registros: {
        where: { dataRegistro: { gte: inicio, lte: fim } },
        select: { dataRegistro: true, totalTrabalhado: true, horaEntrada: true, saidaAlmoco: true, retornoAlmoco: true, horaSaida: true, faltou: true, feriado: true },
      },
    },
    orderBy: { nomeCompleto: 'asc' },
  });

  const dados = usuarios.map((usuario) => {
    const contrato = usuario.tipoContrato
      ? {
        tipoBase: usuario.tipoContrato.tipoBase,
        horasMensuais: usuario.tipoContrato.horasMensuais,
        diasConfig: usuario.tipoContrato.diasConfig as Record<string, number>,
      }
      : {
        tipoBase: 'fulltime' as const,
        horasMensuais: usuario.horasMensuais ?? 0,
        diasConfig: Object.fromEntries([1, 2, 3, 4, 5, 6].map((dia) => [String(dia), cargaDiaria / 60])),
      };
    const resumo = calcularResumoSalario({ salarioBase: Number(usuario.salario), contrato, registros: usuario.registros });
    return {
      usuarioId: usuario.id,
      nome: usuario.nomeCompleto,
      tipoContrato: usuario.tipoContrato?.nome ?? null,
      tipoBase: usuario.tipoContrato?.tipoBase ?? null,
      ...resumo,
    };
  });

  return res.json({ sucesso: true, dados, periodo: `${mm}/${anoNumero}` });
}

// Lista TODOS os usuários da empresa (colaboradores + administradores) sem
// filtro de tipo — usado pelo seletor de funcionários no Relatório Detalhado,
// onde qualquer usuário da empresa pode ter registros de ponto.
export async function listarTodosFuncionarios(req: Request, res: Response) {
  const usuarios = await prisma.usuario.findMany({
    where: {
      deletedAt: null,
      ...escopoEmpresa(req),
    },
    select: {
      id: true,
      nomeCompleto: true,
      email: true,
      tipo: true,
      ativo: true,
      salario: true,
      horasMensuais: true,
      telefone: true,
    },
    orderBy: { nomeCompleto: 'asc' },
  });
  return res.json({ sucesso: true, dados: usuarios });
}

export async function criarUsuario(req: Request, res: Response) {
  const body = criarUsuarioSchema.parse(req.body);
  // Admin de empresa obrigatório: super_admin cria usuários pelo endpoint
  // próprio (/superadmin/empresas/:id/admins), não por aqui.
  const empresaId = req.usuario!.empresaId;
  if (!empresaId) throw new ForbiddenError('Super admin não tem empresa associada.');

  // D5 — enforce email uniqueness globally (including soft-deleted rows),
  // matching the existing CPF uniqueness contract.
  const existingByEmail = await prisma.usuario.findFirst({
    where: { email: body.email },
    select: { id: true, deletedAt: true },
  });
  if (existingByEmail) {
    throw new ConflictError('E-mail já cadastrado.');
  }

  // Cargos opcionais (zero, um ou vários) — aplicam-se SOMENTE a
  // colaboradores e precisam pertencer à MESMA empresa do admin autenticado
  // (cross-tenant → 404, mesmo padrão de criarTurma, sem vazar quais ids
  // falharam). `cargoIds` é o formato atual; `cargoId` (singular) permanece
  // aceito por backwards compatibility. A atribuição acontece de forma
  // atômica com a criação.
  const cargoIds = body.cargoIds ?? (body.cargoId ? [body.cargoId] : []);
  if (cargoIds.length > 0) {
    if (body.tipo !== 'colaborador') {
      throw new ValidationError('Cargos só podem ser atribuídos a um colaborador.');
    }
    const cargos = await prisma.cargo.findMany({
      where: { id: { in: cargoIds }, empresaId },
      select: { id: true },
    });
    if (cargos.length !== cargoIds.length) throw new NotFoundError('Cargo');
  }

  const contrato = body.tipoContratoId == null ? null : await prisma.tipoContrato.findFirst({
    where: { id: body.tipoContratoId, empresaId, ativo: true },
    select: { id: true, horasMensuais: true },
  });
  if (body.tipoContratoId != null && !contrato) throw new NotFoundError('Contrato');

  const hash = await bcrypt.hash(body.senhaInicial, 12);

  // Cria usuário + atribuição de cargos atomicamente: ou tudo persiste, ou
  // nada (evita colaborador com cargos pela metade em caso de falha).
  const usuario = await prisma.$transaction(async (tx) => {
    const criado = await tx.usuario.create({
      data: {
        nomeCompleto: body.nomeCompleto,
        cpf:          body.cpf,
        email:        body.email,
        tipo:         body.tipo,
        salario:      body.salario ?? null,
        tipoContratoId: body.tipoContratoId ?? null,
        horasMensuais: contrato?.horasMensuais ?? body.horasMensuais ?? 176,
        senhaHash:    hash,
        trocarSenha:  true, // Usuário troca na 1ª vez
        empresaId:    req.usuario!.empresaId,
      },
      select: {
        id: true, nomeCompleto: true, email: true, tipo: true, criadoEm: true, salario: true, horasMensuais: true,
        tipoContrato: { select: { id: true, nome: true, tipoBase: true, horasMensuais: true, diasConfig: true } },
      },
    });

    if (cargoIds.length > 0) {
      await tx.funcionarioCargo.createMany({
        data: cargoIds.map((cargoId) => ({
          empresaId,
          funcionarioId: criado.id,
          cargoId,
          atribuidoPor: req.usuario!.sub,
        })),
      });
    }

    return criado;
  });

  return res.status(201).json({ sucesso: true, dados: usuario });
}

export async function atualizarUsuario(req: Request, res: Response) {
  const { id } = req.params;
  const body = atualizarUsuarioSchema.parse(req.body);
  const { cargoIds, tipoContratoId, ...dadosUsuario } = body;

  const existe = await prisma.usuario.findFirst({ where: { id, deletedAt: null, ...escopoEmpresa(req) } });
  if (!existe) throw new NotFoundError('Usuário');

  // Equipe — desativar (ativo: false) é proibido para si mesmo e para
  // administradores/super_admin. Reativar (ativo: true) continua permitido.
  if (dadosUsuario.ativo === false) {
    if (existe.id === req.usuario!.sub) {
      throw new ForbiddenError('Você não pode desativar a si mesmo.');
    }
    if (existe.tipo === 'administrador' || existe.tipo === 'super_admin') {
      throw new ForbiddenError('Não é possível desativar administradores.');
    }
  }

  // D5 — email uniqueness must be enforced on update as well.
  if (dadosUsuario.email && dadosUsuario.email !== existe.email) {
    const existingByEmail = await prisma.usuario.findFirst({
      where: { email: dadosUsuario.email, deletedAt: null },
      select: { id: true },
    });
    if (existingByEmail) {
      throw new ConflictError('E-mail já cadastrado.');
    }
  }

  if (dadosUsuario.cpf && dadosUsuario.cpf !== existe.cpf) {
    const existingByCpf = await prisma.usuario.findFirst({
      where: { cpf: dadosUsuario.cpf, deletedAt: null },
      select: { id: true },
    });
    if (existingByCpf) {
      throw new ConflictError('CPF já cadastrado.');
    }
  }

  const empresaId = req.usuario!.empresaId;
  if (!empresaId) throw new ForbiddenError('Super admin não tem empresa associada.');

  const contrato = tipoContratoId == null ? null : await prisma.tipoContrato.findFirst({
    where: { id: tipoContratoId, empresaId, ativo: true },
    select: { id: true, horasMensuais: true },
  });
  if (tipoContratoId != null && !contrato) throw new NotFoundError('Contrato');

  const atualizado = await prisma.usuario.update({
    where: { id },
    data: {
      ...dadosUsuario,
      ...(tipoContratoId !== undefined ? {
        tipoContratoId,
        // Contract assignment is authoritative; ignore any manual value in the same request.
        ...(contrato ? { horasMensuais: contrato.horasMensuais } : {}),
      } : {}),
    },
    select: { id: true, nomeCompleto: true, cpf: true, telefone: true, email: true, tipo: true, ativo: true, salario: true, horasMensuais: true, tipoContrato: { select: { id: true, nome: true, tipoBase: true, horasMensuais: true, diasConfig: true } } },
  });

  if (cargoIds !== undefined) {
    await prisma.$transaction(async (tx) => {
      if (atualizado.tipo !== 'colaborador') {
        await tx.funcionarioCargo.updateMany({
          where: { funcionarioId: id, ativo: true },
          data: { ativo: false, dataRemocao: new Date(), removidoPor: req.usuario!.sub },
        });
        return;
      }

      const ids = [...new Set(cargoIds ?? [])];
      if (ids.length > 0) {
        const cargosValidos = await tx.cargo.findMany({
          where: { id: { in: ids }, empresaId },
          select: { id: true },
        });
        if (cargosValidos.length !== ids.length) throw new NotFoundError('Cargo');
      }

      await tx.funcionarioCargo.updateMany({
        where: { funcionarioId: id, ativo: true, cargoId: { notIn: ids } },
        data: { ativo: false, dataRemocao: new Date(), removidoPor: req.usuario!.sub },
      });

      for (const cargoId of ids) {
        const existenteCargo = await tx.funcionarioCargo.findFirst({
          where: { funcionarioId: id, cargoId, empresaId },
          select: { id: true },
        });
        if (existenteCargo) {
          await tx.funcionarioCargo.update({
            where: { id: existenteCargo.id },
            data: { ativo: true, dataRemocao: null, removidoPor: null },
          });
        } else {
          await tx.funcionarioCargo.create({
            data: { funcionarioId: id, cargoId, empresaId, atribuidoPor: req.usuario!.sub },
          });
        }
      }
    });
  }

  return res.json({ sucesso: true, dados: atualizado });
}

export async function desativarUsuario(req: Request, res: Response) {
  const { id } = req.params;

  const existe = await prisma.usuario.findFirst({ where: { id, deletedAt: null, ...escopoEmpresa(req) } });
  if (!existe) throw new NotFoundError('Usuário');

  // Equipe — desativação (soft delete) é proibida para si mesmo e para
  // administradores/super_admin.
  if (existe.id === req.usuario!.sub) {
    throw new ForbiddenError('Você não pode desativar a si mesmo.');
  }
  if (existe.tipo === 'administrador' || existe.tipo === 'super_admin') {
    throw new ForbiddenError('Não é possível desativar administradores.');
  }

  // Soft delete
  await prisma.usuario.update({
    where: { id },
    data: { deletedAt: new Date(), ativo: false },
  });

  return res.json({ sucesso: true, mensagem: 'Usuário desativado com sucesso.' });
}

export async function obterRelatorioDetalhado(req: Request, res: Response) {
  const { userId, mes, ano } = req.query as { userId?: string; mes?: string; ano?: string };

  if (!userId) throw new ValidationError('userId é obrigatório.');

  const empresaId = req.usuario!.empresaId;

  const usuario = await prisma.usuario.findFirst({
    where: { 
      id: userId, 
      deletedAt: null,
      ...escopoEmpresa(req),
    },
    select: { id: true, nomeCompleto: true, email: true, tipo: true, salario: true, horasMensuais: true, tipoContrato: { select: { diasConfig: true } } },
  });
  if (!usuario) throw new NotFoundError('Usuário');

  const fuso = await fusoHorarioDaEmpresa(empresaId);
  const cargaHorariaDiaria = await cargaHorariaDiariaDaEmpresa(empresaId);
  const config = empresaId
    ? await prisma.configuracaoEmpresa.findUnique({
        where: { empresaId },
        select: { toleranciaMinutos: true },
      })
    : null;
  const toleranciaMinutos = config?.toleranciaMinutos ?? 10;
  const diasConfig = (usuario.tipoContrato?.diasConfig as Record<string, number>) ?? diasConfigFallback(cargaHorariaDiaria);
  const now = agoraEm(fuso);
  const m = mes ? parseInt(mes) - 1 : now.getUTCMonth();
  const a = ano ? parseInt(ano) : now.getUTCFullYear();
  const mm = String(m + 1).padStart(2, '0');
  const lastDay = new Date(a, m + 1, 0).getDate();
  const inicio = toUTCNoon(`${a}-${mm}-01`);
  const fim = toUTCNoon(`${a}-${mm}-${String(lastDay).padStart(2, '0')}`);

  const registros = await prisma.registroPonto.findMany({
    where: { usuarioId: userId, dataRegistro: { gte: inicio, lte: fim } },
    orderBy: { dataRegistro: 'asc' },
    include: { historicos: { select: { justificativa: true, dataEdicao: true } } },
  });

  const registrosComExtras = registros.map((registro) => {
    const minutosTrabalhados = tempoParaMinutos(registro.totalTrabalhado);
    const classificacao = classificarDia(registro, diasConfig, registro.dataRegistro, toleranciaMinutos);
    return {
      ...registro,
      status: statusPontoPorClassificacao(classificacao),
      horasExtras: minutosParaHHMM(minutosTrabalhados - cargaHorariaDiaria),
    };
  });

  return res.json({
    sucesso: true,
    dados: {
      usuario,
      periodo: `${String(m + 1).padStart(2, '0')}/${a}`,
      cargaHorariaDiaria,
      registros: registrosComExtras,
    },
  });
}

// Preencher automaticamente os dias faltantes de um mês anterior para um colaborador (admin only)
export async function preencherDiasFaltantes(req: Request, res: Response) {
  const { userId, mes, ano } = req.body as { userId: string; mes: number; ano: number };

  if (!userId || !mes || !ano) throw new ValidationError('userId, mes e ano são obrigatórios.');

  // Validação: o mês não pode ser o atual nem futuro
  const empresaId = req.usuario!.empresaId;
  const fuso = await fusoHorarioDaEmpresa(empresaId);
  const nowBRT = agoraEm(fuso);
  const mesAtual = nowBRT.getUTCMonth() + 1;
  const anoAtual = nowBRT.getUTCFullYear();

  const ehFuturo = ano > anoAtual || (ano === anoAtual && mes >= mesAtual);
  if (ehFuturo) throw new ValidationError('Não é possível preencher dias de um mês atual ou futuro.');

  const usuario = await prisma.usuario.findFirst({ 
    where: { 
      id: userId, 
      deletedAt: null,
      ...escopoEmpresa(req),
    } 
  });
  if (!usuario) throw new NotFoundError('Usuário');

  // Buscar dias já registrados no mês
  const mm = String(mes).padStart(2, '0');
  const totalDias = new Date(ano, mes, 0).getDate();
  const inicio = toUTCNoon(`${ano}-${mm}-01`);
  const fim = toUTCNoon(`${ano}-${mm}-${String(totalDias).padStart(2, '0')}`);

  const registrosExistentes = await prisma.registroPonto.findMany({
    where: { usuarioId: userId, dataRegistro: { gte: inicio, lte: fim } },
    select: { dataRegistro: true },
  });

  const datasExistentes = new Set(
    registrosExistentes.map(r => {
      const d = new Date(r.dataRegistro);
      return d.getUTCDate();
    })
  );

  // Detectar dias faltantes (excluindo domingos)
  const diasParaAdicionar: Date[] = [];
  for (let dia = 1; dia <= totalDias; dia++) {
    const dt = new Date(`${ano}-${mm}-${String(dia).padStart(2, '0')}T12:00:00Z`);
    const dow = dt.getUTCDay(); // 0 = Domingo
    if (dow !== 0 && !datasExistentes.has(dia)) {
      diasParaAdicionar.push(dt);
    }
  }

  if (diasParaAdicionar.length === 0) {
    return res.json({ sucesso: true, mensagem: 'Não há dias pendentes para adicionar neste mês.', adicionados: 0 });
  }

  // Criar registros em lote (incompleto por padrão para o colaborador editar)
  await prisma.registroPonto.createMany({
    data: diasParaAdicionar.map(dt => ({
      usuarioId: userId,
      dataRegistro: dt,
      status: 'incompleto',
    })),
    skipDuplicates: true,
  });

  return res.json({
    sucesso: true,
    mensagem: `${diasParaAdicionar.length} dia(s) adicionado(s) com sucesso para o colaborador editar.`,
    adicionados: diasParaAdicionar.length,
  });
}

/**
 * PATCH /admin/usuarios/:id/inhabilitado — D5: toggle de habilitação.
 * - Proibido em si mesmo (self) e em alvos administradores/super_admin.
 * - Ao alterar, invalida TODAS as sessões ativas do usuário alvo.
 */
export async function toggleInhabilitado(req: Request, res: Response) {
  const { id } = req.params;
  const { inhabilitado } = req.body as { inhabilitado?: boolean };

  if (id === req.usuario!.sub) {
    throw new ForbiddenError('Você não pode alterar o seu próprio status de habilitação.');
  }

  const alvo = await prisma.usuario.findFirst({
    where: { id, deletedAt: null, ...escopoEmpresa(req) },
  });
  if (!alvo) throw new NotFoundError('Usuário');

  if (alvo.tipo === 'administrador' || alvo.tipo === 'super_admin') {
    throw new ForbiddenError('Não é possível inabilitar administradores.');
  }

  const atualizado = await prisma.usuario.update({
    where: { id },
    data: { inhabilitado: inhabilitado === true },
    select: { id: true, inhabilitado: true },
  });

  // Invalida as sessões ativas para aplicar a restrição imediatamente.
  await prisma.sessao.updateMany({
    where: { usuarioId: id, isActive: true },
    data: { isActive: false },
  });

  return res.json({ sucesso: true, dados: atualizado });
}

/**
 * PER-18 (LGPD) — GET /api/admin/usuarios/:id/consentimentos
 * Histórico de consentimento de UM usuário, SOMENTE da mesma empresa do admin
 * autenticado. Acesso cross-tenant → 403. super_admin (plataforma) pode ler
 * qualquer empresa (mesmo padrão de listarUsuarios). Somente leitura; sem
 * ipAddress/userAgent (decisão Fase 0 — aguarda DPO).
 */
export async function listarConsentimentosUsuario(req: Request, res: Response) {
  const { id } = req.params;
  const admin = req.usuario!;
  const isSuperAdmin = admin.tipo === 'super_admin';

  const alvo = await prisma.usuario.findFirst({
    where: { id, deletedAt: null },
    select: { id: true, empresaId: true },
  });
  if (!alvo) throw new NotFoundError('Usuário');

  // Regra 7 do plano: NUNCA permitir que admin inspecione outra empresa.
  if (!isSuperAdmin) {
    if (!admin.empresaId || alvo.empresaId !== admin.empresaId) {
      throw new ForbiddenError('Acesso negado: usuário pertence a outra empresa.');
    }
  }

  const eventos = await prisma.consentimento.findMany({
    where: { usuarioId: id },
    include: {
      documento: { select: { tipo: true, versao: true, titulo: true, hash: true } },
    },
    orderBy: { criadoEm: 'desc' },
  });

  return res.json({
    sucesso: true,
    dados: eventos.map((e) => ({
      id: e.id,
      tipo: e.documento.tipo,
      versao: e.documento.versao,
      titulo: e.documento.titulo,
      hash: e.documento.hash,
      finalidade: e.finalidade,
      baseLegal: e.baseLegal,
      concedido: e.concedido,
      concedidoEm: e.concedidoEm,
      revogadoEm: e.revogadoEm,
      origem: e.origem,
      locale: e.locale,
      criadoEm: e.criadoEm,
    })),
  });
}
