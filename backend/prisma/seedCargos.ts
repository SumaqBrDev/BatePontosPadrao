/**
 * Seed — Cargos protegidos do sistema (Professor, Coordenador)
 * ────────────────────────────────────────────────────────────
 * Professor e Coordenador são cargos de SISTEMA (isProtegido = true): a UI de
 * cargos não permite editá-los nem removê-los (ver pedagogico.controller.ts).
 *
 * Esta garantia é executada pelo seed principal (`prisma/seed.ts`) para TODAS
 * as empresas:
 * - Cria cargos protegidos AUSENTES (idempotente, re-executável);
 * - Se um cargo de mesmo nome já existe SEM proteção, apenas sobe
 *   isProtegido para true — nunca apaga nem degrada dados existentes
 *   (descricao, atribuições FuncionarioCargo etc. permanecem intactas);
 * - NÃO cria nem remove outros cargos (ex.: Secretaria) — esses continuam
 *   sob responsabilidade do seed de dados de teste/empresas.
 */
import type { PrismaClient } from '@prisma/client';

export const CARGOS_PROTEGIDOS = [
  { nome: 'Professor', descricao: 'Professor da grade curricular' },
  { nome: 'Coordenador', descricao: 'Coordenador pedagógico' },
] as const;

export interface CargosProtegidosResult {
  /** Número de empresas verificadas. */
  empresas: number;
  /** Cargos protegidos criados do zero. */
  criados: number;
  /** Cargos existentes cuja proteção foi garantida (upgrade de isProtegido). */
  protegidos: number;
}

/**
 * Garante que TODAS as empresas tenham os cargos protegidos do sistema.
 * Idempotente: re-execuções não duplicam nem degradam nada.
 */
export async function garantirCargosProtegidos(prisma: PrismaClient): Promise<CargosProtegidosResult> {
  const empresas = await prisma.empresa.findMany({ select: { id: true } });

  let criados = 0;
  let protegidos = 0;

  for (const emp of empresas) {
    for (const cargo of CARGOS_PROTEGIDOS) {
      const existente = await prisma.cargo.findFirst({
        where: { empresaId: emp.id, nome: cargo.nome },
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
            empresaId: emp.id,
            nome: cargo.nome,
            descricao: cargo.descricao,
            isProtegido: true,
          },
        });
        criados++;
      }
    }
  }

  return { empresas: empresas.length, criados, protegidos };
}
