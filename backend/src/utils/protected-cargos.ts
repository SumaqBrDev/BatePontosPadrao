import type { PrismaClient } from '@prisma/client';

export const CARGOS_PROTEGIDOS = [
  { nome: 'Professor', descricao: 'Professor da grade curricular' },
  { nome: 'Coordenador', descricao: 'Coordenador pedagógico' },
] as const;

export interface CargosProtegidosEmpresaResult {
  criados: number;
  protegidos: number;
}

/**
 * Ensures the system cargos exist for one company without changing unrelated
 * cargos or existing assignments.
 */
export async function garantirCargosProtegidosDaEmpresa(
  prisma: PrismaClient,
  empresaId: string,
): Promise<CargosProtegidosEmpresaResult> {
  let criados = 0;
  let protegidos = 0;

  for (const cargo of CARGOS_PROTEGIDOS) {
    const existente = await prisma.cargo.findFirst({
      where: { empresaId, nome: cargo.nome },
      select: { id: true, isProtegido: true },
    });

    if (existente) {
      if (!existente.isProtegido) {
        await prisma.cargo.update({
          where: { id: existente.id },
          data: { isProtegido: true },
        });
        protegidos++;
      }
    } else {
      await prisma.cargo.create({
        data: {
          empresaId,
          nome: cargo.nome,
          descricao: cargo.descricao,
          isProtegido: true,
        },
      });
      criados++;
    }
  }

  return { criados, protegidos };
}
