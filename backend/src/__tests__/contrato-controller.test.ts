import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ConflictError, NotFoundError } from '../utils/errors';
import { atualizarContrato, criarContrato, excluirContrato, listarContratos } from '../controllers/contrato.controller';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    tipoContrato: { findMany: jest.fn(), findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
    usuario: { findMany: jest.fn() },
  },
}));

const request = (body: Record<string, unknown> = {}, params: Record<string, string> = {}): Request =>
  ({ body, params, usuario: { sub: 'admin', empresaId: 'emp-1', tipo: 'administrador' } }) as unknown as Request;
const response = () => {
  const res = { json: jest.fn(), status: jest.fn(), sendStatus: jest.fn() } as unknown as Response;
  (res.status as jest.Mock).mockReturnValue(res);
  return res;
};

beforeEach(() => jest.clearAllMocks());

describe('contrato controller', () => {
  it('creates a tenant-scoped fulltime contract using canonical monthly hours', async () => {
    (prisma.tipoContrato.create as jest.Mock).mockResolvedValue({ id: 1, horasMensuais: 176 });
    const res = response();
    await criarContrato(request({ nome: 'Operações', tipoBase: 'fulltime', diasConfig: { '1': 8, '2': 8, '3': 8, '4': 8, '5': 8, '6': 4 } }), res);
    expect(prisma.tipoContrato.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ empresaId: 'emp-1', horasMensuais: 176 }) }));
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('creates a meio_periodo contract using canonical monthly hours', async () => {
    (prisma.tipoContrato.create as jest.Mock).mockResolvedValue({ id: 2, horasMensuais: 88 });
    const res = response();
    await criarContrato(request({ nome: 'Atendimento', tipoBase: 'meio_periodo', diasConfig: { '1': 4, '2': 4, '3': 4, '4': 4, '5': 4, '6': 2 } }), res);
    expect(prisma.tipoContrato.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ empresaId: 'emp-1', horasMensuais: 88 }) }));
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('updates a por_horas contract monthly ceiling without requiring a schedule update', async () => {
    (prisma.tipoContrato.findFirst as jest.Mock).mockResolvedValue({
      id: 9,
      empresaId: 'emp-1',
      tipoBase: 'por_horas',
      horasMensuais: 0,
      diasConfig: {},
    });
    (prisma.tipoContrato.update as jest.Mock).mockResolvedValue({ id: 9, horasMensais: 160 });
    const res = response();

    await atualizarContrato(request({ horasMensuais: 160 }, { id: '9' }), res);

    expect(prisma.tipoContrato.update).toHaveBeenCalledWith({ where: { id: 9 }, data: { horasMensuais: 160 } });
    expect(res.json).toHaveBeenCalledWith({ sucesso: true, dados: { id: 9, horasMensais: 160 } });
  });

  it('never leaks contracts across tenants when listing or locating a contract', async () => {
    (prisma.tipoContrato.findMany as jest.Mock).mockResolvedValue([]);
    await listarContratos(request(), response());
    expect(prisma.tipoContrato.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { empresaId: 'emp-1' } }));
    (prisma.tipoContrato.findFirst as jest.Mock).mockResolvedValue(null);
    await expect(excluirContrato(request({}, { id: '9' }), response())).rejects.toThrow(NotFoundError);
    expect(prisma.tipoContrato.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 9, empresaId: 'emp-1' } }));
  });

  it('blocks deactivation when active employees remain assigned', async () => {
    (prisma.tipoContrato.findFirst as jest.Mock).mockResolvedValue({ id: 9 });
    (prisma.usuario.findMany as jest.Mock).mockResolvedValue([{ nomeCompleto: 'Maria Silva' }]);
    await expect(excluirContrato(request({}, { id: '9' }), response())).rejects.toThrow(ConflictError);
  });
});
