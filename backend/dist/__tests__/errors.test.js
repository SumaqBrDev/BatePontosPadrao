"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const errors_1 = require("../../src/utils/errors");
describe('AppError Variants', () => {
    it('NotFoundError tem código correto e status 404', () => {
        const err = new errors_1.NotFoundError('Usuário');
        expect(err.statusCode).toBe(404);
        expect(err.code).toBe('NOT_FOUND');
        expect(err.message).toBe('Usuário não encontrado.');
    });
    it('UnauthorizedError tem código correto e status 401', () => {
        const err = new errors_1.UnauthorizedError();
        expect(err.statusCode).toBe(401);
        expect(err.code).toBe('UNAUTHORIZED');
    });
    it('ForbiddenError tem código correto e status 403', () => {
        const err = new errors_1.ForbiddenError();
        expect(err.statusCode).toBe(403);
        expect(err.code).toBe('FORBIDDEN');
    });
    it('ConflictError tem código correto e status 409', () => {
        const err = new errors_1.ConflictError('Conflito detectado');
        expect(err.statusCode).toBe(409);
        expect(err.code).toBe('CONFLICT');
    });
    it('ValidationError tem código correto e status 422', () => {
        const err = new errors_1.ValidationError('Erro de validação');
        expect(err.statusCode).toBe(422);
        expect(err.code).toBe('VALIDATION_ERROR');
    });
});
