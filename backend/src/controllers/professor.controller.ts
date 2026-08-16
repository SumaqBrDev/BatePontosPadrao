/**
 * Professor Controller — Diário do Professor (WU4)
 * ───────────────────────────────────────────────────────────
 * Listagem/detalhe do diário e atualização do progresso das aulas
 * (individual ou em lote atômico). Tudo escopado por:
 *   - empresaId (JWT) — nunca vaza dados de outra empresa;
 *   - professorId (sub do JWT) — o professor só enxerga/edita as PRÓPRIAS turmas.
 * O papel 'professor' vem exclusivamente do JWT (D4); GETs permanecem abertos
 * para inabilitados (D5), escritas exigem usuário habilitado (exigirHabilitado).
 */

import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors';
import { z } from 'zod';

// ─── Zod Schemas ─────────────────────────────────────────────────────

// Aceita datas/date-times ISO 8601: 2026-08-20, 2026-08-20T12:00:00Z,
// 2026-08-20T12:00:00-03:00, 2026-08-20T12:00:00 (sem fuso). O regex garante
// o formato ISO; a checagem de calendário rejeita datas impossíveis
// (2026-02-30 → V8 faz rollover para 03-02 → round-trip não bate → inválida).
const ISO_DATA_HORA_RE =
  /^(\d{4})-(\d{2})-(\d{2})(T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?)?$/;

export function ehDataISOValida(valor: string): boolean {
  const m = ISO_DATA_HORA_RE.exec(valor);
  if (!m) return false;
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (
    data.getUTCFullYear() !== ano ||
    data.getUTCMonth() !== mes - 1 ||
    data.getUTCDate() !== dia
  ) {
    return false;
  }
  return !Number.isNaN(Date.parse(valor));
}

// WU4B — item do diário exige ao menos UM campo atualizável (concluida ou
// dataRealizacao) e dataRealizacao parseável como data ISO 8601. Corpos como
// `{id}` (sem campos) ou `dataRealizacao: 'garbage'` viram 422 limpo ANTES de
// qualquer consulta/escrita — nunca um Prisma `data: {}` / `Invalid Date` → 500.
const diarioAulaSchema = z.object({
  concluida: z.boolean().optional(),
  dataRealizacao: z
    .string()
    .optional()
    .nullable()
    .refine(v => v === null || v === undefined || ehDataISOValida(v), {
      message: 'dataRealizacao deve ser uma data ISO 8601 válida.',
    }),
});

const exigirAtualizacao = (d: { concluida?: boolean; dataRealizacao?: string | null }) =>
  d.concluida !== undefined || d.dataRealizacao !== undefined;

const mensagemAtualizacaoObrigatoria = {
  message: 'Informe ao menos um dos campos: concluida ou dataRealizacao.',
};

const batchSchema = z.object({
  aulas: z
    .array(
      diarioAulaSchema
        .extend({ id: z.number().int().positive() })
        .refine(exigirAtualizacao, mensagemAtualizacaoObrigatoria)
    )
    .min(1, 'Envie ao menos uma aula no lote.'),
});

// ─── Helpers ──────────────────────────────────────────────────────────

function getEmpresaId(req: Request): string {
  const empresaId = req.usuario!.empresaId;
  if (!empresaId) throw new ForbiddenError('Super admin não tem empresa associada.');
  return empresaId;
}

// Monta o data de update a partir do corpo validado. `marcadaPor`/`desmarcadaPor`
// registram quem marcou/desmarcou a aula; campos ausentes não são tocados.
function montarDadosDiario(
  body: { concluida?: boolean; dataRealizacao?: string | null },
  professorId: string
): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  if (body.concluida !== undefined) {
    data.concluida = body.concluida;
    data.marcadaPor = body.concluida ? professorId : null;
    data.desmarcadaPor = body.concluida ? null : professorId;
  }
  if (body.dataRealizacao !== undefined) {
    data.dataRealizacao = body.dataRealizacao ? new Date(body.dataRealizacao) : null;
  }
  return data;
}

// ══════════════════════════════════════════════════════════════════════
//  DIÁRIO — leitura
// ══════════════════════════════════════════════════════════════════════

export async function listarDiarioTurmas(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const professorId = req.usuario!.sub;

  const turmas = await prisma.turma.findMany({
    where: { empresaId, professorId, status: 'aberta', ativo: true },
    include: {
      curso: { select: { id: true, nome: true } },
      aulas: { select: { concluida: true } },
    },
    orderBy: { nome: 'asc' },
  });

  const dados = turmas.map(({ aulas, ...rest }) => ({
    ...rest,
    totalAulas: aulas.length,
    aulasConcluidas: aulas.filter(a => a.concluida).length,
  }));

  return res.json({ sucesso: true, dados });
}

export async function obterDiarioTurma(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const professorId = req.usuario!.sub;
  const { id } = req.params;

  const turma = await prisma.turma.findFirst({
    where: { id: parseInt(id), empresaId, professorId },
    include: {
      curso: { select: { id: true, nome: true } },
      aulas: {
        include: { aula: { select: { id: true, numero: true, titulo: true } } },
        orderBy: { aula: { numero: 'asc' } },
      },
    },
  });
  if (!turma) throw new NotFoundError('Turma');

  return res.json({ sucesso: true, dados: turma });
}

// ══════════════════════════════════════════════════════════════════════
//  DIÁRIO — escrita (exige habilitado; aplicado nas rotas)
// ══════════════════════════════════════════════════════════════════════

// Lote atômico: TODAS as entradas são validadas ANTES de qualquer escrita
// (aulas precisam pertencer à turma do professor, na mesma empresa). Se uma
// única entrada for inválida, o lote inteiro é rejeitado e nada persiste.
export async function atualizarDiarioLote(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const professorId = req.usuario!.sub;
  const { id } = req.params;
  const turmaId = parseInt(id);
  const body = batchSchema.parse(req.body);

  const turma = await prisma.turma.findFirst({
    where: { id: turmaId, empresaId, professorId },
    select: { id: true, status: true },
  });
  if (!turma) throw new NotFoundError('Turma');
  // WU4B — diário de turma fechada é imutável: rejeita o lote inteiro, sem escritas.
  if (turma.status === 'fechada') {
    throw new ValidationError('Turma fechada: o diário não pode ser alterado.');
  }

  const ids = body.aulas.map(a => a.id);
  if (new Set(ids).size !== ids.length) {
    throw new ValidationError('Lote contém aulas duplicadas.');
  }

  const rows = await prisma.turmaAula.findMany({
    where: { id: { in: ids }, turmaId, empresaId },
  });
  if (rows.length !== ids.length) {
    throw new ValidationError('Uma ou mais aulas não pertencem a esta turma.');
  }

  const porId = new Map(body.aulas.map(a => [a.id, a]));
  const updates = rows.map(row => {
    const item = porId.get(row.id)!;
    return prisma.turmaAula.update({
      where: { id: row.id },
      data: montarDadosDiario(item, professorId),
    });
  });

  const atualizadas = await prisma.$transaction(updates);
  return res.json({ sucesso: true, dados: atualizadas });
}

export async function atualizarDiarioAula(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const professorId = req.usuario!.sub;
  const { id, aulaId } = req.params;
  const turmaId = parseInt(id);
  const body = diarioAulaSchema.refine(exigirAtualizacao, mensagemAtualizacaoObrigatoria).parse(req.body);

  const turma = await prisma.turma.findFirst({
    where: { id: turmaId, empresaId, professorId },
    select: { id: true, status: true },
  });
  if (!turma) throw new NotFoundError('Turma');
  // WU4B — diário de turma fechada é imutável: rejeita, sem escrita.
  if (turma.status === 'fechada') {
    throw new ValidationError('Turma fechada: o diário não pode ser alterado.');
  }

  const row = await prisma.turmaAula.findFirst({
    where: { id: parseInt(aulaId), turmaId, empresaId },
  });
  if (!row) throw new NotFoundError('Aula da turma');

  const atualizada = await prisma.turmaAula.update({
    where: { id: row.id },
    data: montarDadosDiario(body, professorId),
  });
  return res.json({ sucesso: true, dados: atualizada });
}
