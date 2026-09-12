import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    assinatura: { findUnique: jest.fn() },
    empresa: { findUnique: jest.fn() },
    usuario: { findUnique: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    configuracaoEmpresa: { findUnique: jest.fn() },
    registroPonto: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      findMany: jest.fn(),
    },
    historicoEdicao: { create: jest.fn() },
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'attendance-write-integrity-secret';

function tokenDe(
  tipo: string,
  opts: { empresaId?: string | null; inhabilitado?: boolean; sub?: string } = {}
): string {
  return jwt.sign(
    {
      sub: opts.sub ?? 'u-1',
      tipo,
      nome: 'Usuário Teste',
      empresaId: opts.empresaId ?? 'emp-1',
      inhabilitado: opts.inhabilitado ?? false,
      loginAt: Date.now(),
    },
    ACCESS_SECRET,
    { expiresIn: '10m' }
  );
}

const assinaturaAtiva = {
  status: 'active',
  trialEndsAt: null,
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
  stripeCustomerId: 'cus_123',
  stripeSubscriptionId: 'sub_123',
};

const pontoBase = {
  id: 'p-1',
  usuarioId: 'u-1',
  dataRegistro: new Date('2026-08-19T12:00:00Z'),
  totalTrabalhado: null,
  tempoAlmoco: null,
  status: 'incompleto',
  editado: false,
  horaEntrada: new Date('2026-08-19T08:00:00-03:00'),
  saidaAlmoco: null,
  retornoAlmoco: null,
  horaSaida: null,
  faltou: false,
  feriado: false,
  usuario: { empresaId: 'emp-1' },
};

describe('WU-3 attendance write integrity', () => {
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
    jest.useFakeTimers().setSystemTime(new Date('2026-08-19T13:00:00Z'));
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue({
      empresaId: 'emp-1',
      fusoHorario: 'America/Sao_Paulo',
    });
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue(assinaturaAtiva);
  });

  afterEach(() => jest.useRealTimers());

  describe('Race-safe punch registration', () => {
    it('keeps a normal first create successful for a new day record', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.registroPonto.create as jest.Mock).mockResolvedValue({
        ...pontoBase,
        id: 'p-new',
        horaEntrada: new Date('2026-08-19T10:00:00-03:00'),
      });
      (prisma.registroPonto.update as jest.Mock).mockResolvedValue({
        ...pontoBase,
        id: 'p-new',
        horaEntrada: new Date('2026-08-19T10:00:00-03:00'),
        status: 'vermelho',
      });

      const res = await request(app)
        .post('/api/ponto/marcar')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({});

      expect(res.status).toBe(201);
      expect(res.body.sucesso).toBe(true);
      expect(prisma.registroPonto.create).toHaveBeenCalledTimes(1);
    });

    it('returns 422 instead of silently succeeding when a concurrent create loses the unique race', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.registroPonto.create as jest.Mock).mockRejectedValue({ code: 'P2002' });

      const res = await request(app)
        .post('/api/ponto/marcar')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({});

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(res.body.mensagem).toMatch(/concorr|registrad/iu);
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
    });

    it('keeps a normal next-slot update successful when the slot is still empty', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(pontoBase);
      (prisma.registroPonto.updateMany as jest.Mock).mockResolvedValue({ count: 1 });
      (prisma.registroPonto.update as jest.Mock).mockResolvedValueOnce({
        ...pontoBase,
        saidaAlmoco: new Date('2026-08-19T12:00:00-03:00'),
      }).mockResolvedValueOnce({
        ...pontoBase,
        saidaAlmoco: new Date('2026-08-19T12:00:00-03:00'),
        status: 'vermelho',
      });

      const res = await request(app)
        .post('/api/ponto/marcar')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({});

      expect(res.status).toBe(201);
      expect(res.body.sucesso).toBe(true);
      expect(prisma.registroPonto.updateMany).toHaveBeenCalledTimes(1);
    });

    it('returns 422 and preserves the earlier mark when a concurrent update loses the slot race', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(pontoBase);
      (prisma.registroPonto.updateMany as jest.Mock).mockResolvedValue({ count: 0 });

      const res = await request(app)
        .post('/api/ponto/marcar')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({});

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(res.body.mensagem).toMatch(/outra solicitação|registrad/iu);
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
    });
  });

  describe('Final-state validation for PATCH edits', () => {
    it('accepts a coherent partial edit and preserves omitted stored values', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(pontoBase);
      (prisma.registroPonto.update as jest.Mock)
        .mockResolvedValueOnce({
          ...pontoBase,
          saidaAlmoco: new Date('2026-08-19T12:00:00-03:00'),
          editado: true,
        })
        .mockResolvedValueOnce({
          ...pontoBase,
          saidaAlmoco: new Date('2026-08-19T12:00:00-03:00'),
          editado: true,
          status: 'vermelho',
        });
      (prisma.historicoEdicao.create as jest.Mock).mockResolvedValue({ id: 'h-1' });

      const res = await request(app)
        .patch('/api/ponto/editar/p-1')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({
          saidaAlmoco: '12:00',
          justificativa: 'Ajuste coerente mantendo a entrada registrada corretamente',
        });

      expect(res.status).toBe(200);
      expect(res.body.sucesso).toBe(true);
      expect(prisma.registroPonto.update).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({
          data: expect.objectContaining({
            horaEntrada: pontoBase.horaEntrada,
            saidaAlmoco: expect.any(Date),
            retornoAlmoco: null,
            horaSaida: null,
          }),
        })
      );
      expect(prisma.historicoEdicao.create).toHaveBeenCalledTimes(1);
    });

    it('rejects an incoherent partial edit against stored times and leaves the record untouched', async () => {
      (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue({
        ...pontoBase,
        horaEntrada: new Date('2026-08-19T13:00:00-03:00'),
      });

      const res = await request(app)
        .patch('/api/ponto/editar/p-1')
        .set('Authorization', `Bearer ${tokenDe('colaborador')}`)
        .send({
          saidaAlmoco: '12:00',
          justificativa: 'Tentativa incoerente contra o horário de entrada já salvo',
        });

      expect(res.status).toBe(422);
      expect(res.body.codigo).toBe('VALIDATION_ERROR');
      expect(res.body.mensagem).toMatch(/entrada.*antes.*almoço/iu);
      expect(prisma.registroPonto.update).not.toHaveBeenCalled();
      expect(prisma.historicoEdicao.create).not.toHaveBeenCalled();
    });
  });
});
