import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';

// WU4A remediation — Turma lifecycle integrity (independent review findings).
// Runtime harness: real Express app over mocked Prisma, exercising the mounted
// /api/admin/turmas routes end-to-end. Covers review findings:
//   F1. TurmaAula dedupe must be concurrency-safe (skipDuplicates + tenant-safe unique key)
//   F2. reiniciarCiclo must NOT create missing rows before validating reset eligibility;
//       rejected resets produce ZERO writes.
//   F3. criarTurma/atualizarTurma must validate an ACTIVE empresa-scoped Professor
//       cargo (temCargoProfessor), not merely company membership.
//   F4. close/reset transitions must be race-safe with conditional state checks
//       (never reopen a closed Turma).
//   F5. tenant boundaries preserved.
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    // PER-18 gate (middlewares/consentimento) consulta estes modelos; [] = sem pendências.
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    curso: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() },
    turma: {
      findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(),
      update: jest.fn(), updateMany: jest.fn(), count: jest.fn(),
    },
    aula: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    turmaAula: {
      findFirst: jest.fn(), findMany: jest.fn(), createMany: jest.fn(),
      update: jest.fn(), updateMany: jest.fn(), count: jest.fn(),
    },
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

const ACCESS_SECRET = 'wu4a-integrity-access-secret';

// UUID válido exigido pelo createTurmaSchema (professorId: z.string().uuid()).
const PROFESSOR_UUID = '11111111-1111-1111-1111-111111111111';
const OTHER_EMPRESA_PROFESSOR_UUID = '22222222-2222-2222-2222-222222222222';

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

describe('WU4A remediation — Turma lifecycle integrity (review findings)', () => {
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

  describe('F1 — Dedupe de TurmaAula concorrente-safe', () => {
    it('criarTurma envia skipDuplicates:true no createMany (dedupe a nível de banco)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, empresaId: 'emp-1', nome: 'Curso X' });
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: PROFESSOR_UUID, empresaId: 'emp-1', ativo: true });
      (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue({ id: 5 });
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
      expect(call.skipDuplicates).toBe(true);
    });

    it('reiniciarCiclo garante linhas faltantes com skipDuplicates:true dentro da transação', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.count as jest.Mock).mockResolvedValue(0);
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.turmaAula.createMany as jest.Mock).mockResolvedValue({ count: 2 });
      (prisma.turmaAula.updateMany as jest.Mock).mockResolvedValue({ count: 2 });
      (prisma.turma.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

      const res = await request(app)
        .post('/api/admin/turmas/1/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(200);
      expect(prisma.turmaAula.createMany).toHaveBeenCalledTimes(1);
      const call = (prisma.turmaAula.createMany as jest.Mock).mock.calls[0][0];
      expect(call.skipDuplicates).toBe(true);
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    });
  });

  describe('F2 — reiniciarCiclo rejeitado não produz NENHUMA escrita', () => {
    it('aulas pendentes → 422 e NENHUM TurmaAula é criado (validação antes de garantir linhas)', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.count as jest.Mock).mockResolvedValue(1); // pendente
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([]); // nada existe ainda

      const res = await request(app)
        .post('/api/admin/turmas/1/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turmaAula.createMany).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.turmaAula.updateMany).not.toHaveBeenCalled();
      expect(prisma.turma.updateMany).not.toHaveBeenCalled();
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });

    it('turma fechada → 422 e NENHUM TurmaAula é criado', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({ ...turmaBase, status: 'fechada' });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([]);

      const res = await request(app)
        .post('/api/admin/turmas/1/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(422);
      expect(prisma.turmaAula.createMany).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('F3 — criarTurma/atualizarTurma exigem cargo de Professor ATIVO empresa-scoped', () => {
    it('usuário da empresa SEM cargo de professor → 422 e turma não é criada', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, empresaId: 'emp-1', nome: 'Curso X' });
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: PROFESSOR_UUID, empresaId: 'emp-1', ativo: true });
      (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post('/api/admin/turmas')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({
          nome: 'Turma Sem Professor',
          cursoId: 10,
          professorId: PROFESSOR_UUID,
          diaSemana: 3,
          horarioInicio: '10:00',
        });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turma.create).not.toHaveBeenCalled();
      expect(prisma.turmaAula.createMany).not.toHaveBeenCalled();
    });

    it('cargo de professor INATIVO (ativo:false) → 422; consulta filtra ativo:true', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, empresaId: 'emp-1', nome: 'Curso X' });
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: PROFESSOR_UUID, empresaId: 'emp-1', ativo: true });
      (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null); // inativo não casa

      const res = await request(app)
        .post('/api/admin/turmas')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({
          nome: 'Turma Prof Inativo',
          cursoId: 10,
          professorId: PROFESSOR_UUID,
          diaSemana: 4,
          horarioInicio: '14:00',
        });

      expect(res.status).toBe(422);
      expect(prisma.funcionarioCargo.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ empresaId: 'emp-1', ativo: true }),
        })
      );
      expect(prisma.turma.create).not.toHaveBeenCalled();
    });

    it('cargo de professor em OUTRA empresa → 422 (consulta escopada pela empresa do JWT)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, empresaId: 'emp-1', nome: 'Curso X' });
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: PROFESSOR_UUID, empresaId: 'emp-1', ativo: true });
      (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null); // emp-1 não enxerga cargo de emp-2

      const res = await request(app)
        .post('/api/admin/turmas')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({
          nome: 'Turma Cross',
          cursoId: 10,
          professorId: PROFESSOR_UUID,
          diaSemana: 5,
          horarioInicio: '16:00',
        });

      expect(res.status).toBe(422);
      expect(prisma.funcionarioCargo.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ empresaId: 'emp-1' }),
        })
      );
      expect(prisma.turma.create).not.toHaveBeenCalled();
    });

    it('professor com cargo ATIVO na mesma empresa → 201 (triangulação positiva)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, empresaId: 'emp-1', nome: 'Curso X' });
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: PROFESSOR_UUID, empresaId: 'emp-1', ativo: true });
      (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue({ id: 5 });
      (prisma.turma.create as jest.Mock).mockResolvedValue({ ...turmaBase, id: 7 });
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue({ ...turmaBase, id: 7 });
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([]);

      const res = await request(app)
        .post('/api/admin/turmas')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({
          nome: 'Turma Ok',
          cursoId: 10,
          professorId: PROFESSOR_UUID,
          diaSemana: 2,
          horarioInicio: '08:00',
        });

      expect(res.status).toBe(201);
      expect(prisma.turma.create).toHaveBeenCalledTimes(1);
    });

    it('atualizarTurma trocando professor sem cargo ativo → 422 e sem update', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: OTHER_EMPRESA_PROFESSOR_UUID, empresaId: 'emp-1', ativo: true });
      (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .patch('/api/admin/turmas/1')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ professorId: OTHER_EMPRESA_PROFESSOR_UUID });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });
  });

  describe('F4 — Transições race-safe com checagem condicional de estado', () => {
    it('fecharTurma usa updateMany condicional (where status != fechada) para nunca refechar', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turma.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

      const res = await request(app)
        .patch('/api/admin/turmas/1/fechar')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ justificativa: 'Fim do semestre letivo' });

      expect(res.status).toBe(200);
      expect(prisma.turma.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 1, status: { not: 'fechada' } }),
          data: expect.objectContaining({ status: 'fechada' }),
        })
      );
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });

    it('fechar com corrida (updateMany count 0 → já fechada) → 422 sem dados de sucesso', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase); // aberta na leitura
      (prisma.turma.updateMany as jest.Mock).mockResolvedValue({ count: 0 }); // fechada na escrita

      const res = await request(app)
        .patch('/api/admin/turmas/1/fechar')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ justificativa: 'Fim do semestre letivo' });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.turma.update).not.toHaveBeenCalled();
    });

    it('reiniciarCiclo reabre via updateMany condicional (status != fechada) dentro de UMA transação', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.count as jest.Mock).mockResolvedValue(0);
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([{ aulaId: 1 }, { aulaId: 2 }, { aulaId: 3 }]);
      (prisma.turmaAula.updateMany as jest.Mock).mockResolvedValue({ count: 3 });
      (prisma.turma.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

      const res = await request(app)
        .post('/api/admin/turmas/1/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(200);
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.turma.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 1, status: { not: 'fechada' } }),
          data: expect.objectContaining({ status: 'aberta' }),
        })
      );
      // progresso e status na MESMA transação
      expect(prisma.turmaAula.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ turmaId: 1, empresaId: 'emp-1' }),
          data: expect.objectContaining({ concluida: false }),
        })
      );
    });

    it('reiniciar com corrida (turma fechada na escrita → count 0) → 422 e progresso NÃO é apagado', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(turmaBase);
      (prisma.turmaAula.count as jest.Mock).mockResolvedValue(0);
      (prisma.aula.findMany as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
      (prisma.turmaAula.findMany as jest.Mock).mockResolvedValue([{ aulaId: 1 }, { aulaId: 2 }, { aulaId: 3 }]);
      (prisma.turma.updateMany as jest.Mock).mockResolvedValue({ count: 0 }); // fechada no meio

      const res = await request(app)
        .post('/api/admin/turmas/1/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(422);
      expect(prisma.turmaAula.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('F5 — Tenant boundaries', () => {
    it('criarTurma com professor de outra empresa → 404 (usuário escopado pela empresa)', async () => {
      (prisma.curso.findFirst as jest.Mock).mockResolvedValue({ id: 10, empresaId: 'emp-1', nome: 'Curso X' });
      (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null); // emp-1 não acha usuário de emp-2

      const res = await request(app)
        .post('/api/admin/turmas')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({
          nome: 'Turma Leak',
          cursoId: 10,
          professorId: OTHER_EMPRESA_PROFESSOR_UUID,
          diaSemana: 2,
          horarioInicio: '08:00',
        });

      expect(res.status).toBe(404);
      expect(res.body.codigo).toBe('NOT_FOUND');
      expect(prisma.usuario.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: OTHER_EMPRESA_PROFESSOR_UUID, empresaId: 'emp-1' }),
        })
      );
      expect(prisma.turma.create).not.toHaveBeenCalled();
    });

    it('reiniciarCiclo de turma de outra empresa → 404 e nenhuma escrita', async () => {
      (prisma.turma.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post('/api/admin/turmas/99/reiniciar-ciclo')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`);

      expect(res.status).toBe(404);
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.turmaAula.createMany).not.toHaveBeenCalled();
    });
  });
});
