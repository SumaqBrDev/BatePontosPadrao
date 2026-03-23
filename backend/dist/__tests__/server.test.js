"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = __importDefault(require("../server"));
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
        const res = await (0, supertest_1.default)(server_1.default).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
        expect(res.body).toHaveProperty('timestamp');
    });
    it('Retorna erro 404 para rota inexistente', async () => {
        const res = await (0, supertest_1.default)(server_1.default).get('/api/rota-inexistente');
        expect(res.status).toBe(404);
        expect(res.body).toEqual({
            sucesso: false,
            codigo: 'NOT_FOUND',
            mensagem: 'Rota não encontrada.',
        });
    });
});
