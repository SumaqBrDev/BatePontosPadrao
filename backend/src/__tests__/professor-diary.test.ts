import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';
import { ehDataISOValida } from '../controllers/professor.controller';

// WU4 / task 4.2 — Professor Diary (spec: turma-lifecycle-professor-diary).
// Runtime harness (tasks.md WU4: "Seeded turma API flow"): real Express app over a
// mocked Prisma, exercising the mounted /api/professor routes end-to-end.
// Covers: scoped list/detail (ownership + empresa), non-professor 403,
// inhabilitado read-open/write-closed (D5), atomic batch with no partial
// persistence, and single-aula update.
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    // PER-18 gate (middlewares/consentimento) consulta estes modelos; [] = sem pendências.
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    assinatura: { findUnique: jest.fn() },
    empresa: { findUnique: jest.fn(), update: jest.fn() },
    curso: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() },
    turma: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
    aula: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    turmaAula: { findFirst: jest.fn(), findMany: jest.fn(), createMany: jest.fn(), update: jest.fn(), updateMany: jest.fn(), count: jest.fn() },
    cargo: { findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    funcionarioCargo: { findFirst: jest.fn() },
    professorCurso: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
    sessao: { create: jest.fn(), findFirst: jest.fn(), updateMany: jest.fn() },
    configuracaoEmpresa: { findUnique: jest.fn() },
    registroPonto: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), findMany: jest.fn() },
    historicoEdicao: { create: jest.fn() },
    $transaction: jest.fn(),
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'wu4-professor-access-secret';

function token(payload: Record<string, unknown>): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '10m' });
}

function tokenDe(
  tipo: string,
  opts: { empresaId?: string | null; inhabilitado?: boolean; sub?: string } = {}
): string {
  return token({
    sub: opts.sub ?? 'prof-1',
    tipo,
    nome: 'X',
    empresaId: opts.empresaId ?? 'emp-1',
    inhabilitado: opts.inhabilitado ?? false,
    loginAt: Date.now(),
  });
}

const turmaBase = {
  id: 1,
  empresaId: 'emp-1',
  nome: 'Turma A',
  cursoId: 10,
  professorId: 'prof-1',
  diaSemana: 2,
  horarioInicio: '08:00',
  horarioFim: null,
  ativo: true,
  status: 'aberta',
  tipo: 'ciclica',
  justificativaFechamento: null,
  fechadaEm: null,
};

describe('WU4 task 4.2 — Diário do professor (scoped /api/professor)', () => {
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
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue({
      status: 'active',
      trialEndsAt: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      stripeCustomerId: 'cus_professor',
      stripeSubscriptionId: 'sub_professor',
    });
    (prisma.$transaction as jest.Mock).mockImplementation(async (ops: any[]) => {
      const results: any[] = [];
      for (const op of ops) results.push(await op);
      return results;
    });
  });

  describe('Listagem do diário', () => {
    it('GET /api/professor/turmas retorna apenas turmas do professor, da sua empresa, abertas, com progresso', async () => {
      const turmaComAulas = {
        ...turmaBase,
        aulas: [{ concluida: true }, { concluida: false }, { concluida: false }],
      };
      (prisma.turma.findMany as jest.Mock).mockResolvedValue([turmaComAulas]);

      const res = await request(app)
        .get('/api/professor/turmas')
        .set('Authorization', `Bearer ${tokenDe('professor', { sub: 'prof-1' })}`);

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
      expect(res.body.dados).toHaveLength(1);
      expect(res.body.dados[0].totalAulas).toBe(3);
      expect(res.body.dados[0].aulasConcluidas).toBe(1);
      expect(prisma.turma.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            professorId: 'prof-1',
            empresaId: 'emp-1',
            status: 'aberta',
          }),
        })
      );
    });

    it('professor inabilitado ainda consegue LER o diário (D5: leitura aberta)', async () => {
      (prisma.turma.findMany as jest.Mock).mockResolvedValue([{ ...turmaBase, aulas: [] }]);

      const res = await request(app)
        .get('/api/professor/turmas')
        .set('Authorization', `Bearer ${tokenDe('professor', { inhabilitado: true })}`);

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
    });

    it('não-professor → 403 e nenhuma query de turma', async () => {
      const res = await request(app)
        .get('/api/professor/turmas')
        .set('Authorization', `Bearer ${tokenDe('colaborador', { sub: 'u-9' })}`);

      expect(res.status).toBe(403);
      expect(res.body.codigo).toBe('FORBIDDEN');
      expect(prisma.turma.findMany).not.toHaveBeenCalled();
    });
  });

  describe('Detalhe do diário', () => {
    const detalhe = {
      ...turmaBase,
      curso: { id: 10, nome: 'Curso X' },
      aulas: [
        {
          id: 11,
          concluida: false,
          dataRealizacao: null,
          marcadaPor: null,
          desmarcadaPor: null,
          aula: { id: 1, numero: 1, titulo: 'Aula 1' },
        },
      ],
    };

    it('GET /api/professor/turmas/:id retorna o diário com aulas, scoped por professorId + empresaId', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(detalhe);

      const res = await request(app)
        .get('/api/professor/turmas/1')
        .set('Authorization', `Bearer ${tokenDe('professor')}`);

      expect(res.status).toBe(200);
      expect(res.body.dados.aulas).toHaveLength(1);
      expect(res.body.dados.aulas[0].aula.titulo).toBe('Aula 1');
      expect(prisma.turma.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 1, empresaId: 'emp-1', professorId: 'prof-1' }),
        })
      );
    });

    it('turma de outro professor (mesma empresa) → 404 — ownership', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .get('/api/professor/turmas/1')
        .set('Authorization', `Bearer ${tokenDe('professor', { sub: 'outro-prof' })}`);

      expect(res.status).toBe(404);
      expect(res.body.codigo).toBe('NOT_FOUND');
      expect(prisma.turma.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 1, professorId: 'outro-prof', empresaId: 'emp-1' }),
        })
      );
    });

    it('turma de outra empresa → 404 — cross-company bloqueado', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .get('/api/professor/turmas/1')
        .set('Authorization', `Bearer ${tokenDe('professor', { empresaId: 'emp-2' })}`);

      expect(res.status).toBe(404);
      expect(res.body.codigo).toBe('NOT_FOUND');
      expect(prisma.turma.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ empresaId: 'emp-2' }),
        })
      );
    });
  });

  describe('Atualização em lote (atômica)', () => {
    it('PUT /turmas/:id/aulas/batch atualiza todas as entradas dentro de uma transação', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, concluida: false, dataRealizacao: null, empresaId: 'emp-1' },
        { id: 12, turmaId: 1, aulaId: 2, concluida: false, dataRealizacao: null, empresaId: 'emp-1' },
      ]);
      (prisma.turmaAula.update as jest.Mock).mockResolvedValue({ id: 11, concluida: true, marcadaPor: 'prof-1' });

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({
          aulas: [
            { id: 11, concluida: true, dataRealizacao: '2026-08-20T12:00:00Z' },
            { id: 12, concluida: false },
          ],
        });

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
      // atômico: TODOS os updates acontecem dentro do $transaction
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.turmaAula.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 11 },
          data: expect.objectContaining({
            concluida: true,
            marcadaPor: 'prof-1',
            dataRealizacao: new Date('2026-08-20T12:00:00Z'),
          }),
        })
      );
      expect(prisma.turmaAula.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 12 },
          data: expect.objectContaining({ concluida: false, desmarcadaPor: 'prof-1' }),
        })
      );
    });

    it('lote com entrada inválida (aula não pertence à turma) → 422 e NENHUM update persiste', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      // findMany devolve só 1 das 2 aulas pedidas → entrada inválida
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, empresaId: 'emp-1' },
      ]);

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({
          aulas: [
            { id: 11, concluida: true },
            { id: 99, concluida: true },
          ],
        });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
    });

    it('lote com ids duplicados → 422 e nenhuma escrita', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, empresaId: 'emp-1' },
      ]);

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ aulas: [{ id: 11, concluida: true }, { id: 11, concluida: false }] });

      expect(res.status).toBe(422);
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
    });

    it('lote vazio → 422', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ aulas: [] });

      expect(res.status).toBe(422);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('professor inabilitado tentando ESCREVER → 403 (D5: escrita fechada)', async () => {
      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor', { inhabilitado: true })}`)
        .send({ aulas: [{ id: 11, concluida: true }] });

      expect(res.status).toBe(403);
      expect(res.body.codigo).toBe('FORBIDDEN');
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
    });

    it('lote numa turma de outra empresa → 404 (turma não encontrada no escopo)', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .put('/api/professor/turmas/99/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ aulas: [{ id: 11, concluida: true }] });

      expect(res.status).toBe(404);
      expect(prisma.turma.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 99, empresaId: 'emp-1', professorId: 'prof-1' }),
        })
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    // ── WU4B remediation: item-level validation BEFORE any write ──────────
    it('lote com item sem campos atualizáveis (só id) → 422 antes de qualquer consulta/escrita', async () => {
      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ aulas: [{ id: 11 }] });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turma.findFirst).not.toHaveBeenCalled();
      expect(prisma.turmaAula.findMany).not.toHaveBeenCalled();
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('lote com dataRealizacao não-ISO (texto arbitrário) → 422 e nenhuma escrita', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, empresaId: 'emp-1' },
      ]);

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ aulas: [{ id: 11, concluida: true, dataRealizacao: 'qualquer-coisa' }] });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('lote com dataRealizacao de calendário impossível (2026-02-30) → 422 e nenhuma escrita', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, empresaId: 'emp-1' },
      ]);

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ aulas: [{ id: 11, dataRealizacao: '2026-02-30' }] });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('lote misto (1 válida + 1 sem campos) → 422 e ZERO escritas (atomicidade)', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, empresaId: 'emp-1' },
        { id: 12, turmaId: 1, aulaId: 2, empresaId: 'emp-1' },
      ]);

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({
          aulas: [
            { id: 11, concluida: true, dataRealizacao: '2026-08-20T12:00:00Z' },
            { id: 12 },
          ],
        });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('lote misto (1 válida + 1 data inválida) → 422 e ZERO escritas (atomicidade)', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, empresaId: 'emp-1' },
        { id: 12, turmaId: 1, aulaId: 2, empresaId: 'emp-1' },
      ]);

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({
          aulas: [
            { id: 11, concluida: true },
            { id: 12, dataRealizacao: 'não-é-data' },
          ],
        });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('lote em turma fechada → 422 e nenhuma escrita', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({ ...turmaBase, status: 'fechada' });
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, empresaId: 'emp-1' },
      ]);

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ aulas: [{ id: 11, concluida: true }] });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('lote com dataRealizacao apenas em formato data ISO (2026-08-20) → 200 e Date preservado', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, empresaId: 'emp-1' },
      ]);
      (prisma.turmaAula.update as jest.Mock).mockResolvedValue({ id: 11, dataRealizacao: new Date('2026-08-20') });

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ aulas: [{ id: 11, dataRealizacao: '2026-08-20' }] });

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
      expect(prisma.turmaAula.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 11 },
          data: expect.objectContaining({ dataRealizacao: new Date('2026-08-20') }),
        })
      );
    });

    it('lote com dataRealizacao null (limpar data) → 200 e data limpa no update', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { id: 11, turmaId: 1, aulaId: 1, empresaId: 'emp-1' },
      ]);
      (prisma.turmaAula.update as jest.Mock).mockResolvedValue({ id: 11, dataRealizacao: null });

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/batch')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ aulas: [{ id: 11, dataRealizacao: null }] });

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
      expect(prisma.turmaAula.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 11 },
          data: expect.objectContaining({ dataRealizacao: null }),
        })
      );
    });
  });

  describe('Atualização de aula individual', () => {
    it('PUT /turmas/:id/aulas/:aulaId marca concluída e registra quem marcou', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findFirst as jest.Mock).mockResolvedValue({
        id: 11,
        turmaId: 1,
        aulaId: 1,
        concluida: false,
        dataRealizacao: null,
        empresaId: 'emp-1',
      });
      (prisma.turmaAula.update as jest.Mock).mockResolvedValue({
        id: 11,
        concluida: true,
        marcadaPor: 'prof-1',
        dataRealizacao: new Date('2026-08-20T12:00:00Z'),
      });

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/11')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ concluida: true, dataRealizacao: '2026-08-20T12:00:00Z' });

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
      expect(res.body.dados.concluida).toBe(true);
      expect(prisma.turmaAula.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 11 },
          data: expect.objectContaining({
            concluida: true,
            marcadaPor: 'prof-1',
            dataRealizacao: new Date('2026-08-20T12:00:00Z'),
          }),
        })
      );
    });

    it('aula que não pertence à turma → 404 e nenhum update', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/999')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ concluida: true });

      expect(res.status).toBe(404);
      expect(res.body.codigo).toBe('NOT_FOUND');
      expect(prisma.turmaAula.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 999, turmaId: 1, empresaId: 'emp-1' }),
        })
      );
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
    });

    it('não-professor tentando atualizar aula → 403', async () => {
      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/11')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({ concluida: true });

      expect(res.status).toBe(403);
      expect(res.body.codigo).toBe('FORBIDDEN');
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
    });

    // ── WU4B remediation: item-level validation BEFORE any write ──────────
    it('aula individual sem campos atualizáveis ({}) → 422 antes de qualquer consulta/escrita', async () => {
      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/11')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({});

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turma.findFirst).not.toHaveBeenCalled();
      expect(prisma.turmaAula.findFirst).not.toHaveBeenCalled();
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
    });

    it('aula individual com dataRealizacao inválida → 422 e nenhum update', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.findFirst as jest.Mock).mockResolvedValue({
        id: 11,
        turmaId: 1,
        aulaId: 1,
        empresaId: 'emp-1',
      });

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/11')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ concluida: true, dataRealizacao: '12/34/5678' });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
    });

    it('aula individual em turma fechada → 422 e nenhum update', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({ ...turmaBase, status: 'fechada' });
      (prisma.turmaAula.findFirst as jest.Mock).mockResolvedValue({
        id: 11,
        turmaId: 1,
        aulaId: 1,
        empresaId: 'emp-1',
      });

      const res = await request(app)
        .put('/api/professor/turmas/1/aulas/11')
        .set('Authorization', `Bearer ${tokenDe('professor')}`)
        .send({ concluida: true });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turmaAula.update).not.toHaveBeenCalled();
    });
  });
});

describe('ehDataISOValida — validação de dataRealizacao (ISO 8601)', () => {
  it('aceita datetime ISO com fuso Z', () => {
    expect(ehDataISOValida('2026-08-20T12:00:00Z')).toBe(true);
  });

  it('aceita data ISO sem hora', () => {
    expect(ehDataISOValida('2026-08-20')).toBe(true);
  });

  it('aceita datetime ISO com offset numérico', () => {
    expect(ehDataISOValida('2026-08-20T12:00:00-03:00')).toBe(true);
  });

  it('aceita datetime ISO com fração de segundos', () => {
    expect(ehDataISOValida('2026-08-20T12:00:00.500Z')).toBe(true);
  });

  it('rejeita texto arbitrário', () => {
    expect(ehDataISOValida('qualquer-coisa')).toBe(false);
  });

  it('rejeita data de calendário impossível (2026-02-30)', () => {
    expect(ehDataISOValida('2026-02-30')).toBe(false);
  });

  it('rejeita mês fora do intervalo (2026-13-01)', () => {
    expect(ehDataISOValida('2026-13-01')).toBe(false);
  });

  it('rejeita formato não-ISO (MM/DD/AAAA)', () => {
    expect(ehDataISOValida('08/20/2026')).toBe(false);
  });

  it('rejeita hora fora do intervalo (T25:00:00Z)', () => {
    expect(ehDataISOValida('2026-08-20T25:00:00Z')).toBe(false);
  });

  it('rejeita string vazia', () => {
    expect(ehDataISOValida('')).toBe(false);
  });
});
