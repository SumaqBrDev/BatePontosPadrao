import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';

// WU3 / task 3.1 — Attendance Status Parity (spec: attendance-status-parity)
// + Total Backfill (spec: profile-timezone-total).
// Runtime harness (tasks.md WU3: "Supertest test DB"): real Express app over a
// mocked Prisma, exercising the mounted /api/ponto routes end-to-end.
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    assinatura: { findUnique: jest.fn() },
    empresa: { findUnique: jest.fn() },
    usuario: { findUnique: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
    // PER-18 gate (middlewares/consentimento) consulta estes modelos; [] = sem pendências.
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    registroPonto: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn(), findMany: jest.fn() },
    configuracaoEmpresa: { findUnique: jest.fn() },
    historicoEdicao: { create: jest.fn() },
    sessao: { create: jest.fn(), findFirst: jest.fn(), updateMany: jest.fn() },
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'wu3-access-secret';

function token(payload: Record<string, unknown>): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '10m' });
}

function tokenDe(
  tipo: string,
  opts: { empresaId?: string | null; inhabilitado?: boolean; sub?: string } = {}
): string {
  return token({
    sub: opts.sub ?? 'u-1',
    tipo,
    nome: 'X',
    empresaId: opts.empresaId ?? 'emp-1',
    inhabilitado: opts.inhabilitado ?? false,
    loginAt: Date.now(),
  });
}

const pontoBase = {
  id: 'p-1',
  usuarioId: 'u-1',
  dataRegistro: new Date('2026-08-19T12:00:00Z'),
  totalTrabalhado: null,
  tempoAlmoco: null,
  status: 'incompleto',
  editado: false,
  horaEntrada: null,
  saidaAlmoco: null,
  retornoAlmoco: null,
  horaSaida: null,
  faltou: false,
  feriado: false,
  usuario: { empresaId: 'emp-1' },
};

describe('WU3 attendance API flow (Feriado/Faltou/audit/backfill)', () => {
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
      stripeCustomerId: 'cus_123',
      stripeSubscriptionId: 'sub_123',
    });
    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      id: 'emp-1',
      trialEndsAt: null,
      stripeCustomerId: 'cus_123',
    });
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.registroPonto.updateMany as jest.Mock).mockResolvedValue({ count: 1 });
  });

  afterEach(() => jest.useRealTimers());

  describe('Feriado com justificativa', () => {
    it('dono marca feriado com justificativa → status aplicado, horários limpos, auditoria criada', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(pontoBase);
      (prisma.registroPonto.update as jest.Mock).mockResolvedValue({
        ...pontoBase,
        feriado: true,
        editado: true,
      });
      (prisma.historicoEdicao.create as jest.Mock).mockResolvedValue({ id: 'h-1' });

      const res = await request(app)
        .patch('/api/ponto/editar/p-1')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({ feriado: true, justificativa: 'Feriado municipal decretado pela prefeitura local' });

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
      expect(res.body.dados.feriado).toBe(true);
      expect(prisma.registroPonto.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'p-1' },
          data: expect.objectContaining({
            feriado: true,
            horaEntrada: null,
            saidaAlmoco: null,
            retornoAlmoco: null,
            horaSaida: null,
            totalTrabalhado: null,
          }),
        })
      );
      // Audit: actor, target, previous status (snapshot), justificativa.
      expect(prisma.historicoEdicao.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            pontoId: 'p-1',
            editorId: 'u-1',
            justificativa: expect.stringMatching(/feriado/i),
          }),
        })
      );
    });

    it('feriado sem justificativa → 422 e nada é gravado', async () => {
      const res = await request(app)
        .patch('/api/ponto/editar/p-1')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({ feriado: true });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
      expect(prisma.historicoEdicao.create).not.toHaveBeenCalled();
    });

    it('desmarcar feriado restaura a editabilidade (feriado false + horários)', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue({ ...pontoBase, feriado: true });
      (prisma.registroPonto.update as jest.Mock).mockResolvedValue({
        ...pontoBase,
        feriado: false,
        horaEntrada: new Date('2026-08-19T08:00:00-03:00'),
        horaSaida: new Date('2026-08-19T17:00:00-03:00'),
        totalTrabalhado: '09:00',
        editado: true,
      });
      (prisma.historicoEdicao.create as jest.Mock).mockResolvedValue({ id: 'h-2' });

      const res = await request(app)
        .patch('/api/ponto/editar/p-1')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({
          feriado: false,
          horaEntrada: '08:00',
          horaSaida: '17:00',
          justificativa: 'Reativando a edição do dia marcado como feriado',
        });

      expect(res.status).toBe(200);
      expect(res.body.dados.feriado).toBe(false);
      expect(prisma.registroPonto.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ feriado: false }) })
      );
      // Total recalculado após a edição.
      expect(prisma.registroPonto.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ totalTrabalhado: '09:00' }) })
      );
    });
  });

  describe('Faltou admin-only', () => {
    it('administrador marca faltou → horários e total limpos, auditoria criada', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(pontoBase);
      (prisma.registroPonto.update as jest.Mock).mockResolvedValue({
        ...pontoBase,
        faltou: true,
        status: 'incompleto',
      });
      (prisma.historicoEdicao.create as jest.Mock).mockResolvedValue({ id: 'h-3' });

      const res = await request(app)
        .patch('/api/ponto/faltou/p-1')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ faltou: true });

      expect(res.status).toBe(200);
      expect(res.body.dados.faltou).toBe(true);
      expect(prisma.registroPonto.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            faltou: true,
            horaEntrada: null,
            saidaAlmoco: null,
            retornoAlmoco: null,
            horaSaida: null,
            totalTrabalhado: null,
          }),
        })
      );
      expect(prisma.historicoEdicao.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            pontoId: 'p-1',
            editorId: 'u-1',
            justificativa: 'Marcado como faltou',
          }),
        })
      );
    });

    it('super_admin também pode marcar faltou (decisão: admin/super_admin)', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(pontoBase);
      (prisma.registroPonto.update as jest.Mock).mockResolvedValue({ ...pontoBase, faltou: true });
      (prisma.historicoEdicao.create as jest.Mock).mockResolvedValue({ id: 'h-4' });

      const res = await request(app)
        .patch('/api/ponto/faltou/p-1')
        .set('Authorization', `Bearer ${tokenDe('super_admin', { empresaId: null })}`)
        .send({ faltou: true });

      expect(res.status).toBe(200);
      expect(res.body.dados.faltou).toBe(true);
    });

    it('colaborador (não-admin) → 403, sem update e sem auditoria', async () => {
      const res = await request(app)
        .patch('/api/ponto/faltou/p-1')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({ faltou: true });

      expect(res.status).toBe(403);
      expect(res.body.codigo).toBe('FORBIDDEN');
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
      expect(prisma.historicoEdicao.create).not.toHaveBeenCalled();
    });

    it('administrador inabilitado → 403 (read/export-only), sem tocar o banco', async () => {
      const res = await request(app)
        .patch('/api/ponto/faltou/p-1')
        .set('Authorization', `Bearer ${tokenDe('administrador', { inhabilitado: true })}`)
        .send({ faltou: true });

      expect(res.status).toBe(403);
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
    });

    it('desbloquear faltou (faltou false) restaura o dia, com auditoria', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue({ ...pontoBase, faltou: true });
      (prisma.registroPonto.update as jest.Mock).mockResolvedValue({ ...pontoBase, faltou: false });
      (prisma.historicoEdicao.create as jest.Mock).mockResolvedValue({ id: 'h-5' });

      const res = await request(app)
        .patch('/api/ponto/faltou/p-1')
        .set('Authorization', `Bearer ${tokenDe('administrador')}`)
        .send({ faltou: false });

      expect(res.status).toBe(200);
      expect(res.body.mensagem).toBe('Dia desbloqueado.');
      expect(res.body.dados.faltou).toBe(false);
      expect(prisma.historicoEdicao.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ justificativa: 'Dia desbloqueado' }),
        })
      );
    });
  });

  describe('Cross-company denial (D3)', () => {
    it('admin da empresa A tenta marcar faltou em registro da empresa B → 403 sem auditoria', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue({
        ...pontoBase,
        usuario: { empresaId: 'emp-2' },
      });

      const res = await request(app)
        .patch('/api/ponto/faltou/p-1')
        .set('Authorization', `Bearer ${tokenDe('administrador', { empresaId: 'emp-1' })}`)
        .send({ faltou: true });

      expect(res.status).toBe(403);
      expect(res.body.codigo).toBe('FORBIDDEN');
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
      expect(prisma.historicoEdicao.create).not.toHaveBeenCalled();
    });

    it('colaborador não pode editar dia marcado como faltou pelo admin (bloqueio)', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue({ ...pontoBase, faltou: true });

      const res = await request(app)
        .patch('/api/ponto/editar/p-1')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({
          horaEntrada: '08:00',
          justificativa: 'Tentativa de editar um dia bloqueado pelo administrador',
        });

      expect(res.status).toBe(403);
      expect(res.body.mensagem).toMatch(/bloqueado/);
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
    });
  });

  describe('Total backfill idempotente no espelho (D3)', () => {
    const semTotal = {
      id: 'p-2',
      usuarioId: 'u-1',
      dataRegistro: new Date('2026-08-19T12:00:00Z'),
      totalTrabalhado: null,
      tempoAlmoco: null,
      status: 'verde',
      editado: false,
      horaEntrada: new Date('2026-08-19T08:00:00-03:00'),
      saidaAlmoco: new Date('2026-08-19T12:00:00-03:00'),
      retornoAlmoco: new Date('2026-08-19T13:00:00-03:00'),
      horaSaida: new Date('2026-08-19T17:00:00-03:00'),
      faltou: false,
      feriado: false,
    };
    const comTotal = { ...semTotal, id: 'p-1', totalTrabalhado: '08:00' };

    it('preenche totais faltantes na leitura e persiste; rerun não altera nada', async () => {
      (prisma.registroPonto.findMany as jest.Mock).mockResolvedValueOnce([semTotal, comTotal]);
      (prisma.registroPonto.update as jest.Mock).mockResolvedValueOnce({ ...semTotal, totalTrabalhado: '08:00' });

      const res = await request(app)
        .get('/api/ponto/espelho?mes=8&ano=2026')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`);

      expect(res.status).toBe(200);
      // Apenas o registro sem total foi atualizado (idempotência).
      expect(prisma.registroPonto.update).toHaveBeenCalledTimes(1);
      expect(prisma.registroPonto.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'p-2' }, data: { totalTrabalhado: '08:00' } })
      );
      const preenchido = res.body.dados.find((r: any) => r.id === 'p-2');
      expect(preenchido.totalTrabalhado).toBe('08:00');
      // Fuso da empresa consultado na leitura do espelho.
      expect(prisma.configuracaoEmpresa.findUnique).toHaveBeenCalledWith({
        where: { empresaId: 'emp-1' },
      });

      // Rerun: nada faltante → nenhum update persistente.
      (prisma.registroPonto.findMany as jest.Mock).mockResolvedValueOnce([{ ...semTotal, totalTrabalhado: '08:00' }, comTotal]);
      (prisma.registroPonto.update as jest.Mock).mockClear();
      await request(app)
        .get('/api/ponto/espelho?mes=8&ano=2026')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`);

      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
    });
  });

  describe('Company-aware timezone day boundary', () => {
    it('marcarPonto usa o fuso da empresa para a data do registro', async () => {
      jest.useFakeTimers().setSystemTime(new Date('2026-08-19T04:00:00Z'));
      // Lima (UTC-5): 2026-08-18 23:00 → data de registro 18/08.
      (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue({
        empresaId: 'emp-1',
        fusoHorario: 'America/Lima',
      });
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.registroPonto.create as jest.Mock).mockResolvedValue({
        ...pontoBase,
        id: 'p-9',
        dataRegistro: new Date('2026-08-18T12:00:00Z'),
      });
      (prisma.registroPonto.update as jest.Mock).mockResolvedValue({
        ...pontoBase,
        id: 'p-9',
        dataRegistro: new Date('2026-08-18T12:00:00Z'),
        status: 'incompleto',
      });

      const t = token({
        sub: 'u-1',
        tipo: 'colaborador',
        nome: 'X',
        empresaId: 'emp-1',
        inhabilitado: false,
        loginAt: Date.now(), // cunhado no mesmo relógio fake
      });

      const res = await request(app)
        .post('/api/ponto/marcar')
        .set('Authorization', `Bearer ${t}`)
        .send({});

      expect(res.status).toBe(201);
      expect(prisma.registroPonto.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            dataRegistro: new Date('2026-08-18T12:00:00Z'),
          }),
        })
      );
    });
  });

  describe('WU3 remediation — locked days block direct marking (feriado/faltou)', () => {
    it('marcarPonto rejeita marcação quando o dia já está marcado como feriado (422, sem mutação)', async () => {
      jest.useFakeTimers().setSystemTime(new Date('2026-08-19T04:00:00Z'));
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue({ ...pontoBase, feriado: true });

      const res = await request(app)
        .post('/api/ponto/marcar')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({});

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(res.body.mensagem).toMatch(/feriado/i);
      expect(prisma.registroPonto.create).not.toHaveBeenCalled();
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
    });

    it('marcarPonto rejeita marcação quando o dia já está marcado como faltou (422, sem mutação)', async () => {
      jest.useFakeTimers().setSystemTime(new Date('2026-08-19T04:00:00Z'));
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue({ ...pontoBase, faltou: true });

      const res = await request(app)
        .post('/api/ponto/marcar')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({});

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(res.body.mensagem).toMatch(/faltou|falta/i);
      expect(prisma.registroPonto.create).not.toHaveBeenCalled();
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
    });

    it('marcarPonto segue permitindo marcação em registro existente sem feriado/faltou (triangulação)', async () => {
      jest.useFakeTimers().setSystemTime(new Date('2026-08-19T04:00:00Z'));
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(pontoBase);
      (prisma.registroPonto.update as jest.Mock)
        .mockResolvedValueOnce({ ...pontoBase, horaEntrada: new Date('2026-08-19T08:00:00-03:00') })
        .mockResolvedValueOnce({
          ...pontoBase,
          horaEntrada: new Date('2026-08-19T08:00:00-03:00'),
          status: 'vermelho',
        });

      const res = await request(app)
        .post('/api/ponto/marcar')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({});

      expect(res.status).toBe(201);
      expect(prisma.registroPonto.create).not.toHaveBeenCalled();
      expect(prisma.registroPonto.update).toHaveBeenCalled();
    });
  });

  describe('WU3 remediation — adicionar-dia rejects impossible calendar dates', () => {
    it('adicionarDia rejeita data impossível 2026-02-31 (normalizaria para março) → 422, sem create', async () => {
      jest.useFakeTimers().setSystemTime(new Date('2026-03-19T04:00:00Z'));
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post('/api/ponto/adicionar-dia')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({ data: '2026-02-31' });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(prisma.registroPonto.create).not.toHaveBeenCalled();
    });

    it('adicionarDia aceita data válida do mês em curso (triangulação)', async () => {
      jest.useFakeTimers().setSystemTime(new Date('2026-03-19T04:00:00Z'));
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.registroPonto.create as jest.Mock).mockResolvedValue({
        ...pontoBase,
        id: 'p-10',
        dataRegistro: new Date('2026-03-05T12:00:00Z'),
      });

      const res = await request(app)
        .post('/api/ponto/adicionar-dia')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({ data: '2026-03-05' });

      expect(res.status).toBe(201);
      expect(prisma.registroPonto.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            usuarioId: 'u-1',
            dataRegistro: new Date('2026-03-05T12:00:00Z'),
            status: 'incompleto',
          }),
        })
      );
    });
  });
});
