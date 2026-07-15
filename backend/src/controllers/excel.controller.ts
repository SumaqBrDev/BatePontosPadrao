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
