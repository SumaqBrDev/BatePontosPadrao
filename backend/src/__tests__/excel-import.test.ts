import request from 'supertest';
import jwt from 'jsonwebtoken';
import ExcelJS from 'exceljs';
import app from '../server';
import prisma from '../utils/prisma';

// WU5 / task 5.1 — atomic Excel lesson import (spec: excel-imports).
// Runtime harness (tasks.md WU5: "Multipart in-memory buffers"): real Express
// app over mocked Prisma, uploading REAL .xlsx buffers built with exceljs via
// multer memoryStorage. Covers: whole-file duplicate rejection, DB overlap,
// malformed workbook/row, cross-company rejection without leaks, transaction
// rollback, and successful imports — with zero-write proofs on rejected files.
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    // PER-18 gate (middlewares/consentimento) consulta estes modelos; [] = sem pendências.
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    curso: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() },
    turma: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
    aula: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), createMany: jest.fn(), update: jest.fn(), delete: jest.fn() },
    turmaAula: { findFirst: jest.fn(), findMany: jest.fn(), createMany: jest.fn(), update: jest.fn(), updateMany: jest.fn(), count: jest.fn() },
    cargo: { findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    funcionarioCargo: { findFirst: jest.fn() },
    professorCurso: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
    sessao: { create: jest.fn(), findFirst: jest.fn(), updateMany: jest.fn() },
    empresa: { findUnique: jest.fn(), update: jest.fn() },
    configuracaoEmpresa: { findUnique: jest.fn() },
    registroPonto: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), findMany: jest.fn() },
    historicoEdicao: { create: jest.fn() },
    $transaction: jest.fn(),
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'wu5-excel-access-secret';

function token(payload: Record<string, unknown>): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '10m' });
}

function tokenDe(
  tipo: string,
  opts: { empresaId?: string | null; inhabilitado?: boolean; sub?: string } = {}
): string {
  return token({
    sub: opts.sub ?? 'admin-1',
    tipo,
    nome: 'Admin',
    empresaId: opts.empresaId === undefined ? 'emp-1' : opts.empresaId,
    inhabilitado: opts.inhabilitado ?? false,
    loginAt: Date.now(),
  });
}

const CABECALHO = ['Volume', 'Aula', 'Título', 'Projeto', 'Página'];

async function buildXlsxBuffer(rows: (string | number | null)[][]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Aulas');
  rows.forEach((r) => ws.addRow(r));
  return Buffer.from(await wb.xlsx.writeBuffer());
}

const arquivoCursoValido = () =>
  buildXlsxBuffer([
    CABECALHO,
    ['Vol 1', 1, 'Introdução', 'Projeto A', 'p. 5'],
    ['Vol 1', 2, 'Configuração', 'Projeto A', 'p. 10'],
    ['Vol 2', 1, 'Avaliação', 'Projeto B', 'p. 20'],
  ]);

const arquivoAulasValido = () =>
  buildXlsxBuffer([
    CABECALHO,
    ['Vol 1', 1, 'Introdução', 'Projeto A', 'p. 5'],
    ['Vol 1', 3, 'Configuração', null, null],
  ]);

describe('WU5 — importação atômica de aulas via Excel', () => {
  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      ativo: true,
      billingMode: 'free_forever',
      trialEndsAt: null,
      gracePeriodEndsAt: null,
      stripeCustomerId: null,
    });
    // Interactive $transaction: callback receives the (mocked) Prisma client,
    // so every write inside the callback is observable on the same mock.
    (prisma.$transaction as jest.Mock).mockImplementation(async (fn: any) => fn(prisma));
  });

  // ── Guards ──────────────────────────────────────────────────────────────
  it('colaborador (não-admin) → 403 e nenhuma escrita', async () => {
    const res = await request(app)
      .post('/api/admin/cursos/importar-excel')
      .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
      .field('nomeCurso', 'Curso X')
      .attach('file', await arquivoCursoValido(), 'cursos.xlsx');

    expect(res.status).toBe(403);
    expect(res.body.codigo).toBe('FORBIDDEN');
    expect(prisma.curso.create).not.toHaveBeenCalled();
    expect(prisma.aula.createMany).not.toHaveBeenCalled();
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('admin inabilitado → 403 em ambas as rotas de importação (escrita fechada)', async () => {
    const res1 = await request(app)
      .post('/api/admin/cursos/importar-excel')
      .set('Authorization', `Bearer ${tokenDe('administrador', { inhabilitado: true })}`)
      .field('nomeCurso', 'Curso X')
      .attach('file', await arquivoCursoValido(), 'cursos.xlsx');
    expect(res1.status).toBe(403);
    expect(res1.body.codigo).toBe('FORBIDDEN');

    const res2 = await request(app)
      .post('/api/admin/cursos/10/importar-excel')
      .set('Authorization', `Bearer ${tokenDe('administrador', { inhabilitado: true })}`)
      .attach('file', await arquivoAulasValido(), 'aulas.xlsx');
    expect(res2.status).toBe(403);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('super admin sem empresa → 403 (sem escopo de empresa para importar)', async () => {
    const res = await request(app)
      .post('/api/admin/cursos/importar-excel')
      .set('Authorization', `Bearer ${tokenDe('super_admin', { empresaId: null })}`)
      .field('nomeCurso', 'Curso X')
      .attach('file', await arquivoCursoValido(), 'cursos.xlsx');

    expect(res.status).toBe(403);
    expect(prisma.curso.create).not.toHaveBeenCalled();
  });

  // ── POST /admin/cursos/importar-excel (cria curso + aulas sequenciais) ──
  describe('POST /admin/cursos/importar-excel', () => {
    it('importa curso + todas as aulas em UMA transação (números sequenciais)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.curso.create as jest.Mock).mockResolvedValue({ id: 1, nome: 'Curso X', empresaId: 'emp-1' });
      (prisma.aula.createMany as jest.Mock).mockResolvedValue({ count: 3 });

      const res = await request(app)
        .post('/api/admin/cursos/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .field('nomeCurso', 'Curso X')
        .attach('file', await arquivoCursoValido(), 'cursos.xlsx');

      expect(res.status).toBe(201);
      expect(res.body.sucesso).toBe(true);
      expect(res.body.dados.curso.nome).toBe('Curso X');
      expect(res.body.dados.aulasImportadas).toBe(3);
      // scoped pelo JWT, nunca global
      expect(prisma.curso.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ nome: 'Curso X', empresaId: 'emp-1' }),
        })
      );
      expect(prisma.curso.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ nome: 'Curso X', empresaId: 'emp-1' }),
        })
      );
      // números sequenciais 1..N (parity com a fonte; coluna Aula do arquivo é ignorada)
      expect(prisma.aula.createMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.arrayContaining([
            expect.objectContaining({ numero: 1, titulo: 'Introdução', descricao: 'Projeto A' }),
            expect.objectContaining({ numero: 2, titulo: 'Configuração' }),
            expect.objectContaining({ numero: 3, titulo: 'Avaliação', descricao: 'Projeto B' }),
          ]),
        })
      );
      // atômico: TODAS as escritas dentro do único $transaction
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    });

    it('arquivo sem campo file → 422 e zero escritas', async () => {
      const res = await request(app)
        .post('/api/admin/cursos/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .field('nomeCurso', 'Curso X');

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.curso.create).not.toHaveBeenCalled();
    });

    it('nome do curso ausente → 422 e zero escritas', async () => {
      const res = await request(app)
        .post('/api/admin/cursos/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .attach('file', await arquivoCursoValido(), 'cursos.xlsx');

      expect(res.status).toBe(422);
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.curso.create).not.toHaveBeenCalled();
    });

    it('curso ativo com o mesmo nome NA MESMA empresa → 422 e zero escritas', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 9, nome: 'Curso X', empresaId: 'emp-1' });

      const res = await request(app)
        .post('/api/admin/cursos/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .field('nomeCurso', 'Curso X')
        .attach('file', await arquivoCursoValido(), 'cursos.xlsx');

      expect(res.status).toBe(422);
      expect(prisma.curso.create).not.toHaveBeenCalled();
      expect(prisma.aula.createMany).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('curso com o mesmo nome em OUTRA empresa → importação permitida (sem vazamento cross-tenant)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue(null); // nada na empresa do JWT
      (prisma.curso.create as jest.Mock).mockResolvedValue({ id: 5, nome: 'Curso X', empresaId: 'emp-1' });
      (prisma.aula.createMany as jest.Mock).mockResolvedValue({ count: 1 });

      const res = await request(app)
        .post('/api/admin/cursos/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .field('nomeCurso', 'Curso X')
        .attach('file', await buildXlsxBuffer([CABECALHO, ['Vol 1', 1, 'Introdução']]), 'cursos.xlsx');

      expect(res.status).toBe(201);
      // a checagem de unicidade é scoped por empresa
      expect(prisma.curso.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ empresaId: 'emp-1' }),
        })
      );
      expect(prisma.curso.create).toHaveBeenCalled();
    });

    it('workbook malformado (buffer não-xlsx) → 422 e zero escritas', async () => {
      const res = await request(app)
        .post('/api/admin/cursos/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .field('nomeCurso', 'Curso X')
        .attach('file', Buffer.from('isto não é um xlsx'), 'cursos.xlsx');

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.curso.create).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('linha malformada (título vazio) → 422 e zero escritas', async () => {
      const res = await request(app)
        .post('/api/admin/cursos/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .field('nomeCurso', 'Curso X')
        .attach(
          'file',
          await buildXlsxBuffer([CABECALHO, ['Vol 1', 1, 'Introdução'], ['Vol 1', 2, '']]),
          'cursos.xlsx'
        );

      expect(res.status).toBe(422);
      expect(prisma.curso.create).not.toHaveBeenCalled();
      expect(prisma.aula.createMany).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('planilha vazia (apenas cabeçalho) → 422 e zero escritas', async () => {
      const res = await request(app)
        .post('/api/admin/cursos/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .field('nomeCurso', 'Curso X')
        .attach('file', await buildXlsxBuffer([CABECALHO]), 'cursos.xlsx');

      expect(res.status).toBe(422);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('falha no meio da transação → 500 e NENHUM sucesso parcial (rollback)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.curso.create as jest.Mock).mockResolvedValue({ id: 1, nome: 'Curso X', empresaId: 'emp-1' });
      (prisma.aula.createMany as jest.Mock).mockRejectedValue(new Error('db explode'));

      const res = await request(app)
        .post('/api/admin/cursos/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .field('nomeCurso', 'Curso X')
        .attach('file', await arquivoCursoValido(), 'cursos.xlsx');

      expect(res.status).toBe(500);
      expect(res.body.sucesso).toBe(false);
      // a escrita tentada aconteceu DENTRO do único $transaction — o mock do
      // callback propaga a rejeição, então nada é reportado como sucesso
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.curso.create).toHaveBeenCalledTimes(1);
      expect(res.body.dados).toBeUndefined();
    });
  });

  // ── POST /admin/cursos/:id/importar-excel (aulas em curso existente) ────
  describe('POST /admin/cursos/:id/importar-excel', () => {
    it('importa aulas com números explícitos em UMA transação', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, nome: 'Curso Y', empresaId: 'emp-1', ativo: true });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.aula.createMany as jest.Mock).mockResolvedValue({ count: 2 });

      const res = await request(app)
        .post('/api/admin/cursos/10/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .attach('file', await arquivoAulasValido(), 'aulas.xlsx');

      expect(res.status).toBe(201);
      expect(res.body.sucesso).toBe(true);
      expect(res.body.dados.importadas).toBe(2);
      expect(prisma.curso.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 10, empresaId: 'emp-1', ativo: true }),
        })
      );
      expect(prisma.aula.createMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.arrayContaining([
            expect.objectContaining({ numero: 1, titulo: 'Introdução', cursoId: 10, empresaId: 'emp-1' }),
            expect.objectContaining({ numero: 3, titulo: 'Configuração' }),
          ]),
        })
      );
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    });

    it('números de aula duplicados no arquivo → 422 rejeita o arquivo INTEIRO', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, nome: 'Curso Y', empresaId: 'emp-1', ativo: true });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([]);

      const res = await request(app)
        .post('/api/admin/cursos/10/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .attach(
          'file',
          await buildXlsxBuffer([
            CABECALHO,
            ['Vol 1', 1, 'Introdução'],
            ['Vol 1', 1, 'Duplicada'],
          ]),
          'aulas.xlsx'
        );

      expect(res.status).toBe(422);
      expect(prisma.aula.createMany).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('sobreposição com aulas já existentes no curso → 422 e zero escritas', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, nome: 'Curso Y', empresaId: 'emp-1', ativo: true });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ numero: 1 }]);

      const res = await request(app)
        .post('/api/admin/cursos/10/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .attach('file', await arquivoAulasValido(), 'aulas.xlsx'); // contém numero 1

      expect(res.status).toBe(422);
      expect(prisma.aula.createMany).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('curso de OUTRA empresa → 404 e zero escritas (sem vazamento cross-tenant)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post('/api/admin/cursos/99/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador', { empresaId: 'emp-2' })}`)
        .attach('file', await arquivoAulasValido(), 'aulas.xlsx');

      expect(res.status).toBe(404);
      expect(res.body.codigo).toBe('NOT_FOUND');
      expect(prisma.curso.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 99, empresaId: 'emp-2' }),
        })
      );
      expect(prisma.aula.createMany).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('curso inexistente → 404 e zero escritas', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post('/api/admin/cursos/404/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .attach('file', await arquivoAulasValido(), 'aulas.xlsx');

      expect(res.status).toBe(404);
      expect(res.body.codigo).toBe('NOT_FOUND');
      // o controller rodou (findFirst scoped consultado) — não é o 404 genérico de rota
      expect(prisma.curso.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 404, empresaId: 'emp-1' }),
        })
      );
      expect(prisma.aula.createMany).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('linha malformada (número de aula não-parseável) → 422 e zero escritas', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, nome: 'Curso Y', empresaId: 'emp-1', ativo: true });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([]);

      const res = await request(app)
        .post('/api/admin/cursos/10/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .attach(
          'file',
          await buildXlsxBuffer([CABECALHO, ['Vol 1', 'abc', 'Título qualquer']]),
          'aulas.xlsx'
        );

      expect(res.status).toBe(422);
      expect(prisma.aula.createMany).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('arquivo sem campo file → 422 e zero escritas', async () => {
      const res = await request(app)
        .post('/api/admin/cursos/10/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(422);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('falha no meio da transação → 500 e NENHUM sucesso parcial (rollback)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, nome: 'Curso Y', empresaId: 'emp-1', ativo: true });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.aula.createMany as jest.Mock).mockRejectedValue(new Error('db explode'));

      const res = await request(app)
        .post('/api/admin/cursos/10/importar-excel')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .attach('file', await arquivoAulasValido(), 'aulas.xlsx');

      expect(res.status).toBe(500);
      expect(res.body.sucesso).toBe(false);
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(res.body.dados).toBeUndefined();
    });
  });
});
