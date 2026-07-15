"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.autenticar = autenticar;
exports.exigirAdmin = exigirAdmin;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const errors_1 = require("../utils/errors");
function autenticar(req, _res, next) {
    const authorization = req.headers.authorization;
    if (!authorization || !authorization.startsWith('Bearer ')) {
        throw new errors_1.UnauthorizedError('Token de acesso não fornecido.');
    }
    const token = authorization.split(' ')[1];
    try {
        const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_ACCESS_SECRET);
        req.usuario = payload;
        next();
    }
    catch {
        throw new errors_1.UnauthorizedError('Token inválido ou expirado.');
    }
}
function exigirAdmin(req, _res, next) {
    if (!req.usuario || (req.usuario.tipo !== 'administrador' && req.usuario.tipo !== 'super_admin')) {
        throw new errors_1.ForbiddenError('Esta ação exige permissão de Administrador.');
    }
    next();
}
