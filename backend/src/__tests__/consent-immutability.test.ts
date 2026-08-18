import prisma from '../utils/prisma';
import {
  obterStatusConsentimento,
  concederConsentimento,
  revogarConsentimento,
} from '../services/consent.service';

/**
 * PER-18 (LGPD) — Task 013: imutabilidade do ledger de consentimento.
 * Concessão e revogação são eventos separados; o estado atual é derivado do
 * ÚLTIMO evento por finalidade; nova versão legal NUNCA altera linhas antigas.
 */

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    documentoLegal: { findFirst: jest.fn(), findMany: jest.fn() },
    consentimento: { findMany: jest.fn(), create: jest.fn() },
    $transaction: jest.fn(),
    $disconnect: jest.fn(),
  },
}));

const docAtivo = (tipo: string, versao = 1) => ({
  id: `doc-${tipo}-v${versao}`,
  tipo,
  versao,
  titulo: `Doc ${tipo} v${versao}`,
  hash: 'a'.repeat(64),
  ativo: true,
});

function evento(tipo: string, versao: number, concedido: boolean, criadoEm: Date) {
  const finalidade =
    tipo === 'terms' ? 'service' : tipo === 'privacy' ? 'service_privacy' : tipo;
  return {
    id: `ev-${tipo}-v${versao}-${concedido ? 'grant' : 'revoke'}`,
    usuarioId: 'u-1',
    documentoId: `doc-${tipo}-v${versao}`,
    finalidade,
    baseLegal: 'x',
    concedido,
    concedidoEm: concedido ? criadoEm : null,
    revogadoEm: concedido ? null : criadoEm,
    origem: 'signup',
    locale: 'pt-BR',
    criadoEm,
    documento: { tipo, versao, titulo: `Doc ${tipo} v${versao}`, hash: 'a'.repeat(64) },
  };
}

describe('PER-18 — Ledger de consentimento (imutabilidade)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('estado atual = último evento por finalidade (revogação posterior vence)', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      docAtivo('terms'),
      docAtivo('privacy'),
    ]);
    // Mock simula a ordenação do banco (criadoEm desc): o evento MAIS RECENTE
    // por finalidade vem primeiro — aqui a revogação (08-02) precede a concessão (08-01).
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('marketing', 1, false, new Date('2026-08-02T00:00:00Z')),
      evento('marketing', 1, true, new Date('2026-08-01T00:00:00Z')),
      evento('terms', 1, true, new Date('2026-08-01T00:00:00Z')),
      evento('privacy', 1, true, new Date('2026-08-01T00:00:00Z')),
    ]);

    const status = await obterStatusConsentimento('u-1');

    // marketing: último evento é revogação → não concedido
    expect(status.estadoPorFinalidade.marketing?.concedido).toBe(false);
    expect(status.consentimentoObrigatorioPendente).toBe(false);
  });

  it('revogação cria NOVO evento e NUNCA altera a concessão anterior', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('marketing'));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('marketing', 1, true, new Date('2026-08-01T00:00:00Z')),
    ]);
    (prisma.consentimento.create as jest.Mock).mockResolvedValue(
      evento('marketing', 1, false, new Date('2026-08-03T00:00:00Z'))
    );

    const resultado = await revogarConsentimento('u-1', 'marketing', 'settings', 'pt-BR');

    expect(resultado.criado).toBe(true);
    expect(resultado.evento.concedido).toBe(false);
    // Apenas INSERT (create) — nenhum update/delete tocou o grant histórico
    expect(prisma.consentimento.create).toHaveBeenCalledTimes(1);
    expect((prisma.consentimento.create as jest.Mock).mock.calls[0][0].data.concedido).toBe(false);
  });

  it('nova versão legal exige nova concessão; concessão antiga permanece intacta', async () => {
    // v2 vigente; usuário só concedeu v1 → pendente
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      docAtivo('terms', 2),
      docAtivo('privacy', 2),
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('terms', 1, true, new Date('2026-08-01T00:00:00Z')),
      evento('privacy', 1, true, new Date('2026-08-01T00:00:00Z')),
    ]);

    const status = await obterStatusConsentimento('u-1');
    expect(status.consentimentoObrigatorioPendente).toBe(true);

    // Re-consente para v2: NOVO evento é criado; o antigo não é tocado
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('terms', 2));
    (prisma.consentimento.create as jest.Mock).mockResolvedValue(
      evento('terms', 2, true, new Date('2026-08-17T00:00:00Z'))
    );

    const concedido = await concederConsentimento('u-1', 'terms', 2, 'reconsent', 'pt-BR');

    expect(concedido.criado).toBe(true);
    expect(concedido.evento.versao).toBe(2);
    expect((prisma.consentimento.create as jest.Mock).mock.calls[0][0].data.documentoId).toBe('doc-terms-v2');
  });

  it('concessão idempotente da MESMA versão não cria evento duplicado', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('newsletter', 1));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('newsletter', 1, true, new Date('2026-08-01T00:00:00Z')),
    ]);

    const resultado = await concederConsentimento('u-1', 'newsletter', 1, 'settings', 'pt-BR');

    expect(resultado.criado).toBe(false);
    expect(prisma.consentimento.create).not.toHaveBeenCalled();
  });

  it('revogação de finalidade obrigatória é bloqueada (aguarda fluxo legal)', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('privacy'));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('privacy', 1, true, new Date('2026-08-01T00:00:00Z')),
    ]);

    await expect(
      revogarConsentimento('u-1', 'privacy', 'settings', 'pt-BR')
    ).rejects.toMatchObject({ statusCode: 422 });
    expect(prisma.consentimento.create).not.toHaveBeenCalled();
  });
});
