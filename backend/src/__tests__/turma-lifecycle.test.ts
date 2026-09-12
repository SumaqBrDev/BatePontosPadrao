import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';

// WU4 / task 4.1 — Turma Lifecycle (spec: turma-lifecycle-professor-diary).
// Runtime harness (tasks.md WU4: "Seeded turma API flow"): real Express app over a
// mocked Prisma, exercising the mounted /api/admin/turmas routes end-to-end.
// Covers: close with justification, no reopen, cyclic reset guards (all lessons
// complete, closed turma), TurmaAula creation on turma creation and idempotent
// dedupe on rerun.
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    // PER-18 gate (middlewares/consentimento) consulta estes modelos; [] = sem pendências.
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    curso: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() },
    turma: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
    aula: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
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

const ACCESS_SECRET = 'wu4-turma-access-secret';

// UUID válido exigido pelo createTurmaSchema (professorId: z.string().uuid()).
const PROFESSOR_UUID = '11111111-1111-1111-1111-111111111111';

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
  professorId: PROFESSOR_UUID,
  diaSemana: 2,
  horarioInicio: '08:00',
  horarioFim: null,
  ativo: true,
  status: 'aberta',
  tipo: 'ciclica',
  justificativaFechamento: null,
  fechadaEm: null,
};

describe('WU4 task 4.1 — Turma lifecycle e TurmaAula (admin)', () => {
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
    // Suporta AMBAS as formas de transação: interativa (fn) e array de operações.
    // Na forma interativa, o tx client é o próprio prisma mockado.
    (prisma.$transaction as jest.Mock).mockImplementation(async (arg: any) => {
      if (typeof arg === 'function') {
        return arg(prisma);
      }
      const results: any[] = [];
      for (const op of arg) results.push(await op);
      return results;
    });
  });

  describe('Fechar turma', () => {
    it('admin fecha turma aberta com justificativa → status fechada + justificativa + fechadaEm', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turma.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

      const res = await request(app)
        .patch('/api/admin/turmas/1/fechar')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ justificativa: 'Fim do semestre letivo' });

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
      expect(res.body.dados.status).toBe('fechada');
      expect(prisma.turma.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1, status: { not: 'fechada' } },
          data: expect.objectContaining({
            status: 'fechada',
            justificativaFechamento: 'Fim do semestre letivo',
            fechadaEm: expect.any(Date),
          }),
        })
      );
    });

    it('fechar sem justificativa → 422 e nada é gravado', async () => {
      const res = await request(app)
        .patch('/api/admin/turmas/1/fechar')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({});

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });

    it('fechar turma já fechada → 422 (nunca reabre, nunca refecha)', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({
        ...turmaBase,
        status: 'fechada',
        justificativaFechamento: 'Fim do semestre letivo',
        fechadaEm: new Date('2026-08-15T12:00:00Z'),
      });

      const res = await request(app)
        .patch('/api/admin/turmas/1/fechar')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ justificativa: 'Fechar de novo' });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });

    it('fechar turma de outra empresa → 404 (empresa-scoped)', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .patch('/api/admin/turmas/99/fechar')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ justificativa: 'Qualquer' });

      expect(res.status).toBe(404);
      expect(res.body.codigo).toBe('NOT_FOUND');
      expect(prisma.turma.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 99, empresaId: 'emp-1' }),
        })
      );
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });
  });

  describe('Reabertura negada', () => {
    it('PATCH genérico com status aberta numa turma fechada → 422, sem update', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({
        ...turmaBase,
        status: 'fechada',
      });

      const res = await request(app)
        .patch('/api/admin/turmas/1')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ status: 'aberta' });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });

    it('PATCH genérico com status fechada numa turma aberta → 422 (fechamento exige endpoint com justificativa)', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);

      const res = await request(app)
        .patch('/api/admin/turmas/1')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ status: 'fechada' });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });
  });

  describe('Reiniciar ciclo', () => {
    it('reinicia ciclo com todas as aulas concluídas → progresso resetado em transação, status aberta', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { aulaId: 1 }, { aulaId: 2 }, { aulaId: 3 },
      ]);
      (prisma.turmaAula.count as jest.Mock).mockResolvedValue(0);
      (prisma.turmaAula.updateMany as jest.Mock).mockResolvedValue({ count: 3 });
      (prisma.turma.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

      const res = await request(app)
        .post('/api/admin/turmas/1/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
      // reset atômico: updateMany (progresso) + reabertura condicional (status)
      // dentro da MESMA transação — estado e progresso mudam juntos
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.turmaAula.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ turmaId: 1, empresaId: 'emp-1' }),
          data: expect.objectContaining({ concluida: false, dataRealizacao: null }),
        })
      );
      expect(prisma.turma.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1, status: { not: 'fechada' } },
          data: expect.objectContaining({ status: 'aberta' }),
        })
      );
    });

    it('ciclo com aulas pendentes (count > 0) → 422 e nenhuma escrita', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { aulaId: 1 }, { aulaId: 2 }, { aulaId: 3 },
      ]);
      (prisma.turmaAula.count as jest.Mock).mockResolvedValue(1);

      const res = await request(app)
        .post('/api/admin/turmas/1/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.turmaAula.updateMany).not.toHaveBeenCalled();
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });

    it('reiniciar ciclo de turma fechada → 422', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({
        ...turmaBase,
        status: 'fechada',
      });

      const res = await request(app)
        .post('/api/admin/turmas/1/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(422);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('reiniciar ciclo de turma de outra empresa → 404', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post('/api/admin/turmas/99/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(404);
      expect(prisma.turma.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 99, empresaId: 'emp-1' }),
        })
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('Criação de TurmaAula', () => {
    it('criar turma cria uma linha de progresso para cada aula do curso (3 aulas → 3 rows)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, empresaId: 'emp-1', nome: 'Curso X' });
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'prof-1', empresaId: 'emp-1' });
      (prisma.turma.create as jest.Mock).mockResolvedValue({ ...turmaBase, id: 1 });
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({ ...turmaBase, id: 1 });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.turmaAula.createMany as jest.Mock).mockResolvedValue({ count: 3 });

      const res = await request(app)
        .post('/api/admin/turmas')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({
          nome: 'Turma Nova',
          cursoId: 10,
          professorId: PROFESSOR_UUID,
          diaSemana: 2,
          horarioInicio: '08:00',
        });

      expect(res.status).toBe(201);
      expect(prisma.turmaAula.createMany).toHaveBeenCalledTimes(1);
      const call = (prisma.turmaAula.createMany as jest.Mock).mock.calls[0][0];
      expect(call.data).toHaveLength(3);
      expect(call.data.map((d: any) => d.aulaId).sort()).toEqual([1, 2, 3]);
      expect(call.data[0]).toMatchObject({ turmaId: 1, empresaId: 'emp-1' });
    });

    it('dedupe: quando algumas linhas já existem, cria apenas as faltantes', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, empresaId: 'emp-1', nome: 'Curso X' });
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'prof-1', empresaId: 'emp-1' });
      (prisma.turma.create as jest.Mock).mockResolvedValue({ ...turmaBase, id: 2 });
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({ ...turmaBase, id: 2 });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([{ aulaId: 2 }]);
      (prisma.turmaAula.createMany as jest.Mock).mockResolvedValue({ count: 2 });

      await request(app)
        .post('/api/admin/turmas')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({
          nome: 'Turma Nova 2',
          cursoId: 10,
          professorId: PROFESSOR_UUID,
          diaSemana: 3,
          horarioInicio: '10:00',
        });

      const call = (prisma.turmaAula.createMany as jest.Mock).mock.calls[0][0];
      expect(call.data.map((d: any) => d.aulaId).sort()).toEqual([1, 3]);
    });

    it('dedupe: rerun com todas as linhas existentes → nenhum createMany (sem duplicatas)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, empresaId: 'emp-1', nome: 'Curso X' });
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'prof-1', empresaId: 'emp-1' });
      (prisma.turma.create as jest.Mock).mockResolvedValue({ ...turmaBase, id: 3 });
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({ ...turmaBase, id: 3 });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([
        { aulaId: 1 }, { aulaId: 2 }, { aulaId: 3 },
      ]);

      const res = await request(app)
        .post('/api/admin/turmas')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({
          nome: 'Turma Nova 3',
          cursoId: 10,
          professorId: PROFESSOR_UUID,
          diaSemana: 4,
          horarioInicio: '14:00',
        });

      expect(res.status).toBe(201);
      expect(prisma.turma.create).toHaveBeenCalledTimes(1);
      expect(prisma.turmaAula.createMany).not.toHaveBeenCalled();
    });
  });
});
