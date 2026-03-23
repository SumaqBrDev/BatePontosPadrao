"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middlewares/auth");
const ponto_controller_1 = require("../controllers/ponto.controller");
const excel_controller_1 = require("../controllers/excel.controller");
const router = (0, express_1.Router)();
// Todas as rotas de ponto exigem autenticação
router.use(auth_1.autenticar);
router.post('/marcar', ponto_controller_1.marcarPonto);
router.post('/adicionar-dia', ponto_controller_1.adicionarDia);
router.get('/hoje', ponto_controller_1.obterHoje);
router.get('/espelho', ponto_controller_1.obterEspelho);
router.get('/exportar', ponto_controller_1.exportarEspelho);
router.get('/exportar-excel', excel_controller_1.exportarExcelColaborador);
router.patch('/editar/:id', ponto_controller_1.editarPonto);
exports.default = router;
