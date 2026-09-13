import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { ConflictError, NotFoundError, ValidationError } from '../utils/errors';
import { escopoEmpresa, getEmpresaId } from '../utils/tenant';
import { calcularHorasMensuais } from '../utils/contratoUtils';

const diasConfigSchema = z.record(
  z.string().regex(/^[1-7]$/, 'Dia da semana inválido.'),
  z.number().min(0, 'As horas do dia não podem ser negativas.').max(24, 'Máximo de 24 horas por dia.'),
);

const criarContratoSchema = z.object({
  nome: z.string().trim().min(2, 'Nome deve ter ao menos 2 caracteres.').max(120),
  tipoBase: z.enum(['fulltime', 'meio_periodo', 'por_horas']),
  diasConfig: diasConfigSchema,
  horasMensuais: z.number().int().min(0).max(744).optional(),
});

const atualizarContratoSchema = z.object({
  nome: z.string().trim().min(2).max(120).optional(),
  diasConfig: diasConfigSchema.optional(),
  horasMensuais: z.number().int().min(0).max(744).optional(),
  ativo: z.boolean().optional(),
});

function horasMensaisPara(tipoBase: 'fulltime' | 'meio_periodo' | 'por_horas', diasConfig: Record<string, number>, informado?: number): number {
  return tipoBase === 'por_horas' ? informado ?? 0 : calcularHorasMensuais(diasConfig);
}

export async function listarContratos(req: Request, res: Response) {
  const contratos = await prisma.tipoContrato.findMany({
    where: { ...escopoEmpresa(req) },
    orderBy: [{ ativo: 'desc' }, { nome: 'asc' }],
  });
  return res.json({ sucesso: true, dados: contratos });
}

export async function criarContrato(req: Request, res: Response) {
  const body = criarContratoSchema.parse(req.body);
  const empresaId = getEmpresaId(req);
  const contrato = await prisma.tipoContrato.create({
    data: {
      empresaId,
      nome: body.nome,
      tipoBase: body.tipoBase,
      diasConfig: body.diasConfig,
      horasMensuais: horasMensaisPara(body.tipoBase, body.diasConfig, body.horasMensuais),
    },
  });
  return res.status(201).json({ sucesso: true, dados: contrato });
}

export async function atualizarContrato(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new NotFoundError('Contrato');
  const body = atualizarContratoSchema.parse(req.body);
  const contrato = await prisma.tipoContrato.findFirst({ where: { id, ...escopoEmpresa(req) } });
  if (!contrato) throw new NotFoundError('Contrato');
  if (body.horasMensuais !== undefined && contrato.tipoBase !== 'por_horas') {
    throw new ValidationError('horasMensuais só pode ser alterado em contratos Por Horas.');
  }

  const diasConfig = body.diasConfig ?? (contrato.diasConfig as Record<string, number>);
  const deveAtualizarHoras = body.diasConfig !== undefined || body.horasMensuais !== undefined;
  const horasMensuais = horasMensaisPara(
    contrato.tipoBase,
    diasConfig,
    body.horasMensuais ?? contrato.horasMensuais,
  );
  const atualizado = await prisma.tipoContrato.update({
    where: { id: contrato.id },
    data: {
      ...(body.nome !== undefined ? { nome: body.nome } : {}),
      ...(body.ativo !== undefined ? { ativo: body.ativo } : {}),
      ...(body.diasConfig !== undefined ? { diasConfig } : {}),
      ...(deveAtualizarHoras ? { horasMensuais } : {}),
    },
  });
  return res.json({ sucesso: true, dados: atualizado });
}

export async function excluirContrato(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new NotFoundError('Contrato');
  const contrato = await prisma.tipoContrato.findFirst({ where: { id, ...escopoEmpresa(req) } });
  if (!contrato) throw new NotFoundError('Contrato');

  const atribuicoesAtivas = await prisma.usuario.findMany({
    where: { tipoContratoId: contrato.id, ativo: true, deletedAt: null },
    select: { nomeCompleto: true },
    orderBy: { nomeCompleto: 'asc' },
  });
  if (atribuicoesAtivas.length > 0) {
    const nomes = atribuicoesAtivas.map(({ nomeCompleto }) => nomeCompleto).join(', ');
    throw new ConflictError(`Contrato não pode ser desativado enquanto houver colaboradores ativos atribuídos: ${nomes}.`);
  }

  await prisma.tipoContrato.update({ where: { id: contrato.id }, data: { ativo: false } });
  return res.status(204).send();
}
