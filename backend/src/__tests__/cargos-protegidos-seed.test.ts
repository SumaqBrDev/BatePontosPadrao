import { CARGOS_PROTEGIDOS, garantirCargosProtegidos } from '../../prisma/seedCargos';

/**
 * Cargos protegidos — garantia de seed para TODAS as empresas.
 * Professor e Coordenador são cargos SISTEMA (isProtegido = true): a UI de
 * cargos não permite editar/remover. O seed deve criá-los onde faltarem e
 * subir a proteção onde existirem sem ela — sem apagar nem degradar nada.
 */

type CargoExistente = { empresaId: string; nome: string; isProtegido: boolean };

function criarClienteFake(existentes: CargoExistente[] = []) {
  const criados: Array<{ data: Record<string, unknown> }> = [];
  const atualizados: Array<{ where: { id: number }; data: Record<string, unknown> }> = [];

  const findFirst = jest.fn(async ({ where }: { where: { empresaId: string; nome: string } }) => {
    const encontrado = existentes.find(
      (e) => e.empresaId === where.empresaId && e.nome === where.nome
    );
    if (!encontrado) return null;
    return { id: existentes.indexOf(encontrado) + 1, isProtegido: encontrado.isProtegido };
  });

  const create = jest.fn(async (args: { data: Record<string, unknown> }) => {
    criados.push(args);
    return args.data;
  });

  const update = jest.fn(async (args: { where: { id: number }; data: Record<string, unknown> }) => {
    atualizados.push(args);
    return args.data;
  });

  const prisma = {
    empresa: { findMany: jest.fn(async () => [{ id: 'e1' }, { id: 'e2' }]) },
    cargo: { findFirst, create, update },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;

  return { prisma, findFirst, create, update, criados, atualizados };
}

describe('CARGOS_PROTEGIDOS', () => {
  it('define Professor e Coordenador como cargos de sistema', () => {
    const nomes = CARGOS_PROTEGIDOS.map((c) => c.nome).sort();
    expect(nomes).toEqual(['Coordenador', 'Professor']);
  });
});

describe('garantirCargosProtegidos', () => {
  it('primeira execução cria os dois cargos protegidos em TODAS as empresas', async () => {
    const { prisma, create, criados } = criarClienteFake();

    const resultado = await garantirCargosProtegidos(prisma);

    expect(resultado).toEqual({ empresas: 2, criados: 4, protegidos: 0 });
    expect(create).toHaveBeenCalledTimes(4);
    for (const args of criados) {
      expect(args.data.isProtegido).toBe(true);
      expect(['Professor', 'Coordenador']).toContain(args.data.nome);
    }
  });

  it('re-execução é idempotente: nada criado nem alterado quando já protegido', async () => {
    const existentes: CargoExistente[] = [];
    for (const emp of ['e1', 'e2']) {
      for (const c of CARGOS_PROTEGIDOS) {
        existentes.push({ empresaId: emp, nome: c.nome, isProtegido: true });
      }
    }
    const { prisma, create, update } = criarClienteFake(existentes);

    const resultado = await garantirCargosProtegidos(prisma);

    expect(resultado).toEqual({ empresas: 2, criados: 0, protegidos: 0 });
    expect(create).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it('sobe isProtegido para true quando o cargo existe sem proteção (sem apagar nada)', async () => {
    const existentes: CargoExistente[] = [
      { empresaId: 'e1', nome: 'Professor', isProtegido: false }, // precisa de upgrade
      { empresaId: 'e1', nome: 'Coordenador', isProtegido: true },
    ];
    const { prisma, create, update, atualizados } = criarClienteFake(existentes);

    const resultado = await garantirCargosProtegidos(prisma);

    // e1: Professor atualizado; Coordenador intacto. e2: ambos criados.
    expect(resultado).toEqual({ empresas: 2, criados: 2, protegidos: 1 });
    expect(create).toHaveBeenCalledTimes(2);
    expect(atualizados).toHaveLength(1);
    expect(atualizados[0].data).toEqual({ isProtegido: true }); // só a proteção muda
  });

  it('não cria nem remove outros cargos (ex.: Secretaria) e nunca usa delete', async () => {
    const { prisma, create, criados } = criarClienteFake();

    await garantirCargosProtegidos(prisma);

    const nomesCriados = criados.map((c) => c.data.nome);
    expect(nomesCriados).not.toContain('Secretaria');
    expect((prisma.cargo as { delete?: jest.Mock }).delete).toBeUndefined();
  });
});
