/**
 * Seed adapter for protected system cargos.
 *
 * The reusable single-company implementation lives under src/utils so it is
 * included in the production backend build. This module keeps the seed's
 * all-companies guarantee and remains importable by seed/tests.
 */
import type { PrismaClient } from '@prisma/client';
import {
  CARGOS_PROTEGIDOS,
  garantirCargosProtegidosDaEmpresa,
} from '../src/utils/protected-cargos';

export { CARGOS_PROTEGIDOS, garantirCargosProtegidosDaEmpresa };

export interface CargosProtegidosResult {
  empresas: number;
  criados: number;
  protegidos: number;
}

export async function garantirCargosProtegidos(prisma: PrismaClient): Promise<CargosProtegidosResult> {
  const empresas = await prisma.empresa.findMany({ select: { id: true } });
  let criados = 0;
  let protegidos = 0;

  for (const emp of empresas) {
    const resultado = await garantirCargosProtegidosDaEmpresa(prisma, emp.id);
    criados += resultado.criados;
    protegidos += resultado.protegidos;
  }

  return { empresas: empresas.length, criados, protegidos };
}
