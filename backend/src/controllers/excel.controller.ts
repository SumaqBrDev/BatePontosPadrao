import { Request, Response } from 'express';
import path from 'path';
import ExcelJS from 'exceljs';
import prisma from '../utils/prisma';
import { ValidationError, NotFoundError, ForbiddenError } from '../utils/errors';
import {
  linhasParaRegistros,
  normalizarAulasImportacao,
  numerosDuplicados,
  numerosSobrepostos,
} from '../utils/excelImport';

const TEMPLATE_PATH = path.join(__dirname, '..', '..', '..', 'excel_model', 'Folha Bate Pontos.xlsx');

const MESES_PT = [
  'JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO',
  'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO',
];

function fmtHora(t: string | Date | null): string {
  if (!t) return '';
  if (t instanceof Date) {
    return t.toLocaleTimeString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit', minute: '2-digit',
    });
  }
  return String(t).slice(0, 5);
}

function calcExtra(totalStr: string | null, dow: number): string {
  if (!totalStr) return '';
  let base = 0;
  if (dow >= 1 && dow <= 5) base = 8 * 60;       // seg-sex: 8h
  else if (dow === 6) base = 4 * 60;              // sábado: 4h
  else return '';
  const [h, m] = totalStr.split(':').map(Number);
  const extra = (h || 0) * 60 + (m || 0) - base;
  if (extra <= 0) return '';
  return `${String(Math.floor(extra / 60)).padStart(2, '0')}:${String(extra % 60).padStart(2, '0')}`;
}

// Usado pelo colaborador: exporta o próprio espelho
export async function exportarExcelColaborador(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  await gerarExcel(req, res, usuarioId);
}

// Usado pelo admin: exporta espelho de qualquer colaborador
export async function exportarExcelAdmin(req: Request, res: Response) {
  const { userId } = req.query as { userId?: string };
  if (!userId) throw new ValidationError('userId é obrigatório.');

  const empresaId = req.usuario!.empresaId;
  const isSuperAdmin = req.usuario!.tipo === 'super_admin';

  const existe = await prisma.usuario.findFirst({ 
    where: { 
      id: userId, 
      deletedAt: null,
      ...(isSuperAdmin ? {} : { empresaId }),
    } 
  });
  if (!existe) throw new NotFoundError('Usuário');
  await gerarExcel(req, res, userId);
}

// WU5 — admin bulk export: one workbook with a sheet per colaborador.
export async function exportarExcelEmpresa(req: Request, res: Response) {
  const empresaId = req.usuario!.empresaId;
  const isSuperAdmin = req.usuario!.tipo === 'super_admin';

  const nowBRT = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const { mes, ano } = req.query as { mes?: string; ano?: string };
  const m = mes ? parseInt(mes) : nowBRT.getMonth() + 1;
  const a = ano ? parseInt(ano) : nowBRT.getFullYear();

  const colaboradores = await prisma.usuario.findMany({
    where: {
      deletedAt: null,
      ativo: true,
      tipo: 'colaborador',
      ...(isSuperAdmin ? {} : { empresaId }),
    },
    select: { id: true, nomeCompleto: true, cpf: true },
    orderBy: { nomeCompleto: 'asc' },
  });

  if (colaboradores.length === 0) {
    throw new NotFoundError('Nenhum colaborador encontrado para exportação.');
  }

  const mm = String(m).padStart(2, '0');
  const lastDay = new Date(a, m, 0).getDate();
  const inicio = new Date(`${a}-${mm}-01T12:00:00Z`);
  const fim = new Date(`${a}-${mm}-${String(lastDay).padStart(2, '0')}T12:00:00Z`);

  const registros = await prisma.registroPonto.findMany({
    where: {
      usuarioId: { in: colaboradores.map(c => c.id) },
      dataRegistro: { gte: inicio, lte: fim },
    },
    orderBy: [{ usuarioId: 'asc' }, { dataRegistro: 'asc' }],
  });

  const registrosPorUsuario = new Map<string, typeof registros>();
  for (const r of registros) {
    const atual = registrosPorUsuario.get(r.usuarioId) ?? [];
    atual.push(r);
    registrosPorUsuario.set(r.usuarioId, atual);
  }

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Bate Pontos Padrão';
  wb.created = new Date();
  const ws = wb.addWorksheet('Espelho Empresa');

  ws.columns = [
    { header: 'Colaborador', key: 'colaborador', width: 32 },
    { header: 'CPF', key: 'cpf', width: 18 },
    { header: 'Data', key: 'data', width: 14 },
    { header: 'Entrada', key: 'entrada', width: 12 },
    { header: 'Saída Almoço', key: 'saidaAlmoco', width: 14 },
    { header: 'Retorno Almoço', key: 'retornoAlmoco', width: 16 },
    { header: 'Saída', key: 'saida', width: 12 },
    { header: 'Total', key: 'total', width: 12 },
    { header: 'Extra', key: 'extra', width: 12 },
    { header: 'Status', key: 'status', width: 16 },
  ];
  ws.getRow(1).font = { bold: true };

  for (const col of colaboradores) {
    const colRegistros = registrosPorUsuario.get(col.id) ?? [];
    const cpfFormatted = col.cpf
      ? col.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
      : '--';

    if (colRegistros.length === 0) {
      ws.addRow({
        colaborador: col.nomeCompleto,
        cpf: cpfFormatted,
        data: `${MESES_PT[m - 1]} ${a}`,
        status: 'Sem registros no período',
      });
      continue;
    }

    for (const r of colRegistros) {
      const dt = new Date(r.dataRegistro);
      const dow = dt.getUTCDay();
      ws.addRow({
        colaborador: col.nomeCompleto,
        cpf: cpfFormatted,
        data: dt.toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
        entrada: fmtHora(r.horaEntrada),
        saidaAlmoco: fmtHora(r.saidaAlmoco),
        retornoAlmoco: fmtHora(r.retornoAlmoco),
        saida: fmtHora(r.horaSaida),
        total: r.totalTrabalhado ?? '',
        extra: calcExtra(r.totalTrabalhado, dow),
        status: r.status,
      });
    }
  }

  const nomeArquivo = `Espelho_Empresa_${MESES_PT[m - 1]}_${a}.xlsx`;
  const safeName = encodeURIComponent(nomeArquivo);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${safeName}`);

  await wb.xlsx.write(res);
  res.end();
}

async function preencherEspelhoWorksheet(
  ws: ExcelJS.Worksheet,
  usuarioId: string,
  nomeCompleto: string,
  cpf: string,
  m: number,
  a: number
) {
  const mm = String(m).padStart(2, '0');
  const lastDay = new Date(a, m, 0).getDate();
  const inicio = new Date(`${a}-${mm}-01T12:00:00Z`);
  const fim = new Date(`${a}-${mm}-${String(lastDay).padStart(2, '0')}T12:00:00Z`);

  const registros = await prisma.registroPonto.findMany({
    where: { usuarioId, dataRegistro: { gte: inicio, lte: fim } },
    orderBy: { dataRegistro: 'asc' },
  });

  registros.forEach(r => {
    const dt = new Date(r.dataRegistro);
    const dia = dt.getUTCDate();
    const dow = dt.getUTCDay();
    const rowIdx = dia + 3;
    const row = ws.getRow(rowIdx);
    row.getCell('B').value = fmtHora(r.horaEntrada);
    row.getCell('C').value = fmtHora(r.saidaAlmoco);
    row.getCell('D').value = fmtHora(r.retornoAlmoco);
    row.getCell('E').value = fmtHora(r.horaSaida);
    row.getCell('F').value = calcExtra(r.totalTrabalhado, dow);
    row.commit();
  });

  const footerStyle = { bold: true };
  const alignmentLeft = { horizontal: 'left' as const, vertical: 'middle' as const };

  const r36 = ws.getRow(36);
  r36.getCell('B').value = 'Colaborador:';
  r36.getCell('B').font = footerStyle;
  r36.getCell('B').alignment = alignmentLeft;
  r36.getCell('C').value = nomeCompleto;
  r36.getCell('C').alignment = alignmentLeft;
  r36.commit();

  const r37 = ws.getRow(37);
  r37.getCell('B').value = 'CPF:';
  r37.getCell('B').font = footerStyle;
  r37.getCell('B').alignment = alignmentLeft;
  const cpfFormatted = cpf ? cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : '--';
  r37.getCell('C').value = cpfFormatted;
  r37.getCell('C').alignment = alignmentLeft;
  r37.commit();

  const r38 = ws.getRow(38);
  r38.getCell('B').value = 'Mês Referência:';
  r38.getCell('B').font = footerStyle;
  r38.getCell('B').alignment = alignmentLeft;
  r38.getCell('C').value = `${MESES_PT[m - 1]} ${a}`;
  r38.getCell('C').alignment = alignmentLeft;
  r38.commit();
}

async function gerarExcel(req: Request, res: Response, usuarioId: string) {
  const { mes, ano } = req.query as { mes?: string; ano?: string };

  const nowBRT = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const m = mes ? parseInt(mes) : nowBRT.getMonth() + 1;
  const a = ano ? parseInt(ano) : nowBRT.getFullYear();

  const mm = String(m).padStart(2, '0');
  const lastDay = new Date(a, m, 0).getDate();
  const inicio = new Date(`${a}-${mm}-01T12:00:00Z`);
  const fim = new Date(`${a}-${mm}-${String(lastDay).padStart(2, '0')}T12:00:00Z`);

  const [usuario, registros] = await Promise.all([
    prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: { nomeCompleto: true, cpf: true },
    }),
    prisma.registroPonto.findMany({
      where: { usuarioId, dataRegistro: { gte: inicio, lte: fim } },
      orderBy: { dataRegistro: 'asc' },
    }),
  ]);

  if (!usuario) throw new NotFoundError('Usuário');

  // Ler o template preservando todos os estilos
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(TEMPLATE_PATH);
  const ws = wb.worksheets[0];

  // Preencher dados por dia
  // Template: row 4 = dia 1, row 5 = dia 2, ..., row 34 = dia 31
  registros.forEach(r => {
    const dt = new Date(r.dataRegistro);
    const dia = dt.getUTCDate();
    const dow = dt.getUTCDay(); // 0=Dom
    const rowIdx = dia + 3; // dia 1 → row 4

    const row = ws.getRow(rowIdx);
    row.getCell('B').value = fmtHora(r.horaEntrada);
    row.getCell('C').value = fmtHora(r.saidaAlmoco);
    row.getCell('D').value = fmtHora(r.retornoAlmoco);
    row.getCell('E').value = fmtHora(r.horaSaida);
    row.getCell('F').value = calcExtra(r.totalTrabalhado, dow);
    row.commit();
  });

  // Estilização do Rodapé
  const footerStyle = { bold: true };
  const alignmentLeft = { horizontal: 'left' as const, vertical: 'middle' as const };

  const r36 = ws.getRow(36);
  r36.getCell('B').value = 'Colaborador:';
  r36.getCell('B').font = footerStyle;
  r36.getCell('B').alignment = alignmentLeft;
  r36.getCell('C').value = usuario.nomeCompleto;
  r36.getCell('C').alignment = alignmentLeft;
  r36.commit();

  const r37 = ws.getRow(37);
  r37.getCell('B').value = 'CPF:';
  r37.getCell('B').font = footerStyle;
  r37.getCell('B').alignment = alignmentLeft;
  const cpfFormatted = usuario.cpf
    ? usuario.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
    : '--';
  r37.getCell('C').value = cpfFormatted;
  r37.getCell('C').alignment = alignmentLeft;
  r37.commit();

  const r38 = ws.getRow(38);
  r38.getCell('B').value = 'Mês Referência:';
  r38.getCell('B').font = footerStyle;
  r38.getCell('B').alignment = alignmentLeft;
  r38.getCell('C').value = `${MESES_PT[m - 1]} ${a}`;
  r38.getCell('C').alignment = alignmentLeft;
  r38.commit();

  // Nome do arquivo
  const nomeArquivo = `${usuario.nomeCompleto} - ${MESES_PT[m - 1]}${a}.xlsx`;
  const safeName = encodeURIComponent(nomeArquivo);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${safeName}`);

  await wb.xlsx.write(res);
  res.end();
}

// ══════════════════════════════════════════════════════════════════════
//  WU5 — Atomic Excel lesson import (spec: excel-imports, design D6)
// ══════════════════════════════════════════════════════════════════════
//
// Both flows pre-validate the WHOLE file before any write and persist all
// rows inside a single Prisma $transaction (rollback on any failure):
//   - POST /admin/cursos/importar-excel        → creates curso + aulas
//     (lesson numbers assigned sequentially 1..N — source parity)
//   - POST /admin/cursos/:id/importar-excel    → imports aulas into an
//     existing curso using explicit 'Aula' column numbers
//
// Whole-file rejection (422, zero writes): duplicate lesson numbers in the
// file, malformed rows/workbook, overlap with existing lessons, or a
// conflicting course name. All lookups are scoped by req.usuario.empresaId
// so cross-company references fail with 404/422 without leaking tenant data.

function getEmpresaId(req: Request): string {
  const empresaId = req.usuario!.empresaId;
  if (!empresaId) throw new ForbiddenError('Super admin não tem empresa associada.');
  return empresaId;
}

/** Parses the uploaded buffer's first worksheet into header-keyed records. */
async function lerPlanilha(buffer: Buffer): Promise<Record<string, unknown>[]> {
  const wb = new ExcelJS.Workbook();
  try {
    // exceljs/index.d.ts declares a module-local `Buffer extends ArrayBuffer`,
    // shadowing Node's Buffer; cast via unknown keeps the Node Buffer at runtime.
    await wb.xlsx.load(buffer as unknown as ArrayBuffer);
  } catch {
    throw new ValidationError('Arquivo Excel inválido ou ilegível.');
  }
  const ws = wb.worksheets[0];
  if (!ws) throw new ValidationError('Arquivo Excel inválido ou ilegível.');

  const linhas: unknown[][] = [];
  ws.eachRow((row) => {
    linhas.push((row.values as unknown[]).slice(1));
  });
  return linhasParaRegistros(linhas);
}

/** Cria um curso (nome único na empresa) e importa todas as aulas na mesma transação. */
export async function importarCursoExcel(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const nomeCurso = typeof req.body?.nomeCurso === 'string' ? req.body.nomeCurso.trim() : '';
  if (!nomeCurso) throw new ValidationError('Nome do curso é obrigatório.');
  if (!req.file) throw new ValidationError('Arquivo Excel é obrigatório.');

  const registros = await lerPlanilha(req.file.buffer);
  // Números sequenciais 1..N (parity com a fonte; coluna Aula é ignorada aqui).
  const aulas = normalizarAulasImportacao(registros, { numeracaoSequencial: true });

  // Unicidade de nome scoped pela empresa do JWT — nunca global.
  const existente = await prisma.curso.findFirst({
    where: { nome: nomeCurso, empresaId, ativo: true },
  });
  if (existente) throw new ValidationError('Já existe um curso ativo com este nome.');

  const curso = await prisma.$transaction(async (tx) => {
    const criado = await tx.curso.create({
      data: {
        empresaId,
        nome: nomeCurso,
        descricao: typeof req.body?.descricao === 'string' && req.body.descricao.trim()
          ? req.body.descricao.trim()
          : null,
      },
    });
    await tx.aula.createMany({
      data: aulas.map((a) => ({
        empresaId,
        cursoId: criado.id,
        numero: a.numero,
        titulo: a.titulo,
        descricao: a.descricao,
      })),
    });
    return criado;
  });

  return res.status(201).json({
    sucesso: true,
    dados: { curso, aulasImportadas: aulas.length },
  });
}

/** Importa aulas com números explícitos em um curso existente (mesma empresa). */
export async function importarAulasExcel(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  if (!req.file) throw new ValidationError('Arquivo Excel é obrigatório.');

  const cursoId = parseInt(req.params.id, 10);
  if (!Number.isInteger(cursoId) || cursoId <= 0) {
    throw new ValidationError('ID do curso inválido.');
  }

  // Scoped pela empresa — curso de outra empresa → 404 (sem vazamento).
  const curso = await prisma.curso.findFirst({
    where: { id: cursoId, empresaId, ativo: true },
  });
  if (!curso) throw new NotFoundError('Curso');

  const registros = await lerPlanilha(req.file.buffer);
  const aulas = normalizarAulasImportacao(registros, { numeracaoSequencial: false });

  // Duplicatas DENTRO do arquivo → rejeita o arquivo inteiro.
  const duplicados = numerosDuplicados(aulas.map((a) => a.numero));
  if (duplicados.length > 0) {
    throw new ValidationError(
      `O arquivo contém números de aula duplicados: ${duplicados.join(', ')}.`
    );
  }

  // Sobreposição com aulas já existentes no curso → rejeita antes de qualquer escrita.
  const existentes = await prisma.aula.findMany({
    where: { cursoId, empresaId },
    select: { numero: true },
  });
  const sobrepostos = numerosSobrepostos(
    aulas.map((a) => a.numero),
    new Set(existentes.map((e) => e.numero))
  );
  if (sobrepostos.length > 0) {
    throw new ValidationError(
      `O arquivo contém números de aula que já existem neste curso: ${sobrepostos.join(', ')}.`
    );
  }

  const resultado = await prisma.$transaction(async (tx) =>
    tx.aula.createMany({
      data: aulas.map((a) => ({
        empresaId,
        cursoId,
        numero: a.numero,
        titulo: a.titulo,
        descricao: a.descricao,
      })),
    })
  );

  return res.status(201).json({
    sucesso: true,
    dados: { cursoId, importadas: resultado.count },
  });
}
