import request from 'supertest';
import app from '../server';
import prisma from '../utils/prisma';

// Mock do prisma para não tocar no banco real durante testes unitários base
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findUnique: jest.fn(), findFirst: jest.fn() },
    registroPonto: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    sessao: { create: jest.fn(), updateMany: jest.fn(), findFirst: jest.fn() },
    $disconnect: jest.fn(),
  },
}));

describe('Server API', () => {
  afterAll(async () => {
    // Para garantir que o processo do jest encerre
  });

  it('Verifica se o servidor está rodando na rota /health', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('timestamp');
    expect(res.headers['x-frame-options']).toBe('DENY');
  });

  it('Rejeita origem CORS não permitida com 403', async () => {
    const res = await request(app)
      .get('/health')
      .set('Origin', 'https://evil.example.com');

    expect(res.status).toBe(403);
    expect(res.body.codigo).toBe('CORS_NOT_ALLOWED');
  });

  it('Retorna erro 404 para rota inexistente', async () => {
    const res = await request(app).get('/api/rota-inexistente');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      sucesso: false,
      codigo: 'NOT_FOUND',
      mensagem: 'Rota não encontrada.',
    });
  });
});
