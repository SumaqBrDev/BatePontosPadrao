import prisma from './prisma';

/**
 * D4 — Derivação do papel de professor: existe um FuncionarioCargo ATIVO
 * (ativo=true, dataRemocao=null) ligado a um Cargo cujo nome contenha
 * "professor" (case-insensitive), dentro da MESMA empresa do usuário.
 *
 * Retorna false para super_admin (empresaId null) sem consultar o banco.
 */
export async function temCargoProfessor(
  usuarioId: string,
  empresaId: string | null
): Promise<boolean> {
  if (!empresaId) return false;

  const cargo = await prisma.funcionarioCargo.findFirst({
    where: {
      funcionarioId: usuarioId,
      empresaId,
      ativo: true,
      dataRemocao: null,
      cargo: {
        nome: { contains: 'professor', mode: 'insensitive' },
      },
    },
    select: { id: true },
  });

  return cargo !== null;
}
