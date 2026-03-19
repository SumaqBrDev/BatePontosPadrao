import { Request, Response } from 'express';
import path from 'path';
import ExcelJS from 'exceljs';
import prisma from '../utils/prisma';
import { ValidationError, NotFoundError } from '../utils/errors';

const TEMPLATE_PATH = path.join(__dirname, '..', '..', '..', 'excel_model', 'Folha Bate Pontos.xlsx');

const MESES_PT = [
  'JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO',
  'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO',
];

function fmtHora(t: string | null): string {
  if (!t) return '';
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
  const existe = await prisma.usuario.findUnique({ where: { id: userId, deletedAt: null } });
  if (!existe) throw new NotFoundError('Usuário');
  await gerarExcel(req, res, userId);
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

  const rowColabLabel = ws.getRow(36);
  rowColabLabel.getCell('B').value = 'Colaborador:';
  rowColabLabel.getCell('B').font = { bold: true };
  rowColabLabel.getCell('B').alignment = { horizontal: 'left' };
  rowColabLabel.commit();

  const rowCpfLabel = ws.getRow(37);
  rowCpfLabel.getCell('B').value = 'CPF:';
  rowCpfLabel.getCell('B').font = { bold: true };
  rowCpfLabel.getCell('B').alignment = { horizontal: 'left' };
  rowCpfLabel.commit();

  // Preencher rodapé: linha 36 = Colaborador, linha 37 = CPF
  const rowColab = ws.getRow(36);
  rowColab.getCell('C').value = usuario.nomeCompleto;
  rowColab.getCell('C').alignment = { horizontal: 'left' };
  rowColab.commit();

  const rowCpf = ws.getRow(37);
  const cpfFormatted = usuario.cpf
    ? usuario.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
    : '';
  rowCpf.getCell('C').value = cpfFormatted;
  rowCpf.commit();

  const rowRefLabel = ws.getRow(38);
  rowRefLabel.getCell('B').value = 'Mês Referência:';
  rowRefLabel.getCell('B').font = { bold: true };
  rowRefLabel.getCell('B').alignment = { horizontal: 'left' };
  rowRefLabel.commit();

  const rowRefMes = ws.getRow(38);
  rowRefMes.getCell('C').value = `${MESES_PT[m - 1]} ${a}`;
  rowRefMes.commit();

  // Nome do arquivo
  const nomeArquivo = `${usuario.nomeCompleto} - ${MESES_PT[m - 1]}${a}.xlsx`;
  const safeName = encodeURIComponent(nomeArquivo);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${safeName}`);

  await wb.xlsx.write(res);
  res.end();
}
