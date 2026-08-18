import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { NotFoundError } from '../utils/errors';
import { isTipoDocumento } from '../utils/legalDocs';

/**
 * Campos retornados publicamente para exibição. NUNCA expõe `id` interno,
 * `criadoEm` ou campos de auditoria não necessários à página pública.
 */
const SELECAO_PUBLICA = {
  tipo: true,
  slug: true,
  versao: true,
  titulo: true,
  conteudoMd: true,
  hash: true,
  vigenteDesde: true,
} as const;

/** GET /api/public/legal-docs — todas as versões ativas (sem autenticação). */
export async function listarDocumentosLegais(_req: Request, res: Response) {
  const documentos = await prisma.documentoLegal.findMany({
    where: { ativo: true },
    select: SELECAO_PUBLICA,
    orderBy: [{ tipo: 'asc' }, { versao: 'asc' }],
  });

  return res.json({ sucesso: true, dados: documentos });
}

/** GET /api/public/legal-docs/:tipo — versão ativa de um tipo (sem autenticação). */
export async function obterDocumentoLegal(req: Request, res: Response) {
  const { tipo } = req.params;

  if (!isTipoDocumento(tipo)) {
    throw new NotFoundError('Documento legal');
  }

  const documento = await prisma.documentoLegal.findFirst({
    where: { tipo, ativo: true },
    select: SELECAO_PUBLICA,
    orderBy: { versao: 'desc' },
  });

  if (!documento) {
    throw new NotFoundError('Documento legal');
  }

  return res.json({ sucesso: true, dados: documento });
}
