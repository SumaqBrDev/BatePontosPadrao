import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
// Carrega a augmentation global de `req.usuario` (declarada em middlewares/auth).
import '../middlewares/auth';
import { ValidationError } from '../utils/errors';
import {
  concederConsentimento,
  revogarConsentimento,
  obterStatusConsentimento,
} from '../services/consent.service';

/**
 * PER-18 (LGPD) — endpoints autenticados de consentimento.
 * Escopo rigoroso: TODAS as consultas usam `req.usuario.sub` (nunca um id do
 * corpo/URL). Nenhuma resposta expõe senha, hash, token, segredo ou dados de
 * outro usuário.
 */

const concederSchema = z.object({
  tipo: z.string().min(1, 'Tipo de documento é obrigatório.'),
  concedido: z.boolean(),
  versao: z.number().int().positive().optional(),
  origem: z.string().optional(), // ignorado: origem é sempre 'settings'/'reconsent' definida pelo servidor
  locale: z.string().min(2).max(10).optional(),
});

/** GET /api/auth/consentimentos — histórico completo do próprio usuário. */
export async function listarMeuHistorico(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;

  const eventos = await prisma.consentimento.findMany({
    where: { usuarioId },
    include: {
      documento: { select: { tipo: true, versao: true, titulo: true, hash: true } },
    },
    orderBy: { criadoEm: 'desc' },
  });

  const dados = eventos.map((e) => ({
    id: e.id,
    tipo: e.documento.tipo,
    versao: e.documento.versao,
    titulo: e.documento.titulo,
    hash: e.documento.hash,
    finalidade: e.finalidade,
    baseLegal: e.baseLegal,
    concedido: e.concedido,
    concedidoEm: e.concedidoEm,
    revogadoEm: e.revogadoEm,
    origem: e.origem,
    locale: e.locale,
    criadoEm: e.criadoEm,
  }));

  return res.json({ sucesso: true, dados });
}

/** GET /api/auth/consentimentos/status — estado atual + obrigatórios pendentes. */
export async function obterStatus(req: Request, res: Response) {
  const status = await obterStatusConsentimento(req.usuario!.sub);
  return res.json({ sucesso: true, dados: status });
}

/** POST /api/auth/consentimentos — concede (ou re-consente) um documento. */
export async function conceder(req: Request, res: Response) {
  const body = concederSchema.parse(req.body);

  if (body.concedido !== true) {
    throw new ValidationError(
      'Para revogar um consentimento, utilize a ação de revogação correspondente.'
    );
  }

  const origem = req.body.origem === 'reconsent' ? 'reconsent' : 'settings';
  const resultado = await concederConsentimento(
    req.usuario!.sub,
    body.tipo,
    body.versao,
    origem,
    body.locale ?? 'pt-BR'
  );

  return res.status(resultado.criado ? 201 : 200).json({
    sucesso: true,
    dados: { evento: resultado.evento, criado: resultado.criado },
  });
}

/** POST /api/auth/consentimentos/:tipo/revogar — revoga SOMENTE finalidade opcional. */
export async function revogar(req: Request, res: Response) {
  const { tipo } = req.params;
  const resultado = await revogarConsentimento(
    req.usuario!.sub,
    tipo,
    'settings',
    req.body?.locale ?? 'pt-BR'
  );

  return res.status(resultado.criado ? 201 : 200).json({
    sucesso: true,
    dados: { evento: resultado.evento, criado: resultado.criado },
  });
}

/** GET /api/auth/consentimentos/export — exportação do próprio titular. */
export async function exportarMeusDados(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;

  const [usuario, registros, historicos, sessoes, consentimentos] = await Promise.all([
    prisma.usuario.findUnique({
      where: { id: usuarioId },
      include: {
        empresa: { select: { id: true, nome: true, slug: true } },
      },
    }),
    prisma.registroPonto.findMany({
      where: { usuarioId },
      orderBy: { dataRegistro: 'asc' },
    }),
    prisma.historicoEdicao.findMany({
      where: { editorId: usuarioId },
      orderBy: { dataEdicao: 'asc' },
    }),
    // Metadados de sessão permitidos pela política — NUNCA o token.
    prisma.sessao.findMany({
      where: { usuarioId },
      select: { id: true, tokenType: true, isActive: true, criadoEm: true, expiraEm: true },
      orderBy: { criadoEm: 'asc' },
    }),
    prisma.consentimento.findMany({
      where: { usuarioId },
      include: {
        documento: { select: { tipo: true, versao: true, titulo: true, hash: true } },
      },
      orderBy: { criadoEm: 'asc' },
    }),
  ]);

  if (!usuario) {
    // Usuário autenticado inexistente não deveria acontecer; falha fechada.
    return res.status(404).json({ sucesso: false, codigo: 'NOT_FOUND', mensagem: 'Usuário não encontrado.' });
  }

  return res.json({
    sucesso: true,
    dados: {
      geradoEm: new Date().toISOString(),
      tipo: 'exportacao-lgpd',
      perfil: {
        id: usuario.id,
        nomeCompleto: usuario.nomeCompleto,
        email: usuario.email,
        cpf: usuario.cpf,
        telefone: usuario.telefone,
        tipo: usuario.tipo,
        criadoEm: usuario.criadoEm,
        // senhaHash e demais segredos NUNCA saem neste export.
      },
      empresa: usuario.empresa
        ? { id: usuario.empresa.id, nome: usuario.empresa.nome, slug: usuario.empresa.slug }
        : null,
      registrosPonto: registros,
      historicoEdicoes: historicos.map((h) => ({
        id: h.id,
        pontoId: h.pontoId,
        justificativa: h.justificativa,
        dataEdicao: h.dataEdicao,
        snapshotAnterior: h.snapshotAnterior,
        snapshotNovo: h.snapshotNovo,
      })),
      sessoes: sessoes.map((s) => ({
        id: s.id,
        tokenType: s.tokenType,
        isActive: s.isActive,
        criadoEm: s.criadoEm,
        expiraEm: s.expiraEm,
      })),
      consentimentos: consentimentos.map((c) => ({
        tipo: c.documento.tipo,
        versao: c.documento.versao,
        titulo: c.documento.titulo,
        hash: c.documento.hash,
        finalidade: c.finalidade,
        baseLegal: c.baseLegal,
        concedido: c.concedido,
        concedidoEm: c.concedidoEm,
        revogadoEm: c.revogadoEm,
        origem: c.origem,
        locale: c.locale,
        criadoEm: c.criadoEm,
      })),
    },
  });
}
