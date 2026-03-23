"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middlewares/auth");
const admin_controller_1 = require("../controllers/admin.controller");
const excel_controller_1 = require("../controllers/excel.controller");
const router = (0, express_1.Router)();
// Todas as rotas /admin exigem autenticação + role de administrador
router.use(auth_1.autenticar, auth_1.exigirAdmin);
router.get('/relatorio/geral', admin_controller_1.listarRelatorioGeral);
router.get('/relatorio/detalhado', admin_controller_1.obterRelatorioDetalhado);
router.get('/relatorio/exportar-excel', excel_controller_1.exportarExcelAdmin);
router.post('/relatorio/preencher-faltantes', admin_controller_1.preencherDiasFaltantes);
router.get('/usuarios', admin_controller_1.listarUsuarios);
router.post('/usuarios', admin_controller_1.criarUsuario);
router.patch('/usuarios/:id', admin_controller_1.atualizarUsuario);
router.delete('/usuarios/:id', admin_controller_1.desativarUsuario);
exports.default = router;
