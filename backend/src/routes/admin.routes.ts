import { Router } from 'express';
import { autenticar, exigirAdmin } from '../middlewares/auth';
import {
  listarRelatorioGeral,
  obterRelatorioDetalhado,
  listarUsuarios,
  criarUsuario,
  atualizarUsuario,
  desativarUsuario,
  preencherDiasFaltantes,
} from '../controllers/admin.controller';
import { exportarExcelAdmin } from '../controllers/excel.controller';
import {
  listarCursos,
  criarCurso,
  obterCurso,
  atualizarCurso,
  desativarCurso,
  listarTurmas,
  criarTurma,
  obterTurma,
  atualizarTurma,
  desativarTurma,
  listarAulas,
  criarAula,
  atualizarAula,
  removerAula,
  listarCargos,
  criarCargo,
  atualizarCargo,
  removerCargo,
  listarProfessores,
  atribuirProfessorCurso,
  removerProfessorCurso,
  listarCargosFuncionario,
  atribuirCargoFuncionario,
  removerCargoFuncionario,
} from '../controllers/pedagogico.controller';

const router = Router();

// Todas as rotas /admin exigem autenticação + role de administrador
router.use(autenticar, exigirAdmin);

// ── Relatórios ────────────────────────────────────────────────────────
router.get('/relatorio/geral',               listarRelatorioGeral);
router.get('/relatorio/detalhado',           obterRelatorioDetalhado);
router.get('/relatorio/exportar-excel',      exportarExcelAdmin);
router.post('/relatorio/preencher-faltantes', preencherDiasFaltantes);

// ── Usuários ──────────────────────────────────────────────────────────
router.get('/usuarios',                      listarUsuarios);
router.post('/usuarios',                     criarUsuario);
router.patch('/usuarios/:id',                atualizarUsuario);
router.delete('/usuarios/:id',               desativarUsuario);

// ── Cursos ────────────────────────────────────────────────────────────
router.get('/cursos',                        listarCursos);
router.post('/cursos',                       criarCurso);
router.get('/cursos/:id',                    obterCurso);
router.patch('/cursos/:id',                  atualizarCurso);
router.delete('/cursos/:id',                 desativarCurso);

// ── Turmas ────────────────────────────────────────────────────────────
router.get('/turmas',                        listarTurmas);
router.post('/turmas',                       criarTurma);
router.get('/turmas/:id',                    obterTurma);
router.patch('/turmas/:id',                  atualizarTurma);
router.delete('/turmas/:id',                 desativarTurma);

// ── Aulas (scoped por curso) ──────────────────────────────────────────
router.get('/cursos/:cursoId/aulas',         listarAulas);
router.post('/cursos/:cursoId/aulas',        criarAula);
router.patch('/aulas/:id',                   atualizarAula);
router.delete('/aulas/:id',                  removerAula);

// ── Cargos ────────────────────────────────────────────────────────────
router.get('/cargos',                        listarCargos);
router.post('/cargos',                       criarCargo);
router.patch('/cargos/:id',                  atualizarCargo);
router.delete('/cargos/:id',                 removerCargo);

// ── Professores ──────────────────────────────────────────────────────
router.get('/professores',                   listarProfessores);
router.post('/professores/:funcionarioId/cursos/:cursoId',     atribuirProfessorCurso);
router.delete('/professores/:funcionarioId/cursos/:cursoId',   removerProfessorCurso);

// ── Cargos de Funcionários ────────────────────────────────────────────
router.get('/funcionarios/:funcionarioId/cargos',           listarCargosFuncionario);
router.post('/funcionarios/:funcionarioId/cargos/:cargoId', atribuirCargoFuncionario);
router.delete('/funcionarios/:funcionarioId/cargos/:cargoId', removerCargoFuncionario);

export default router;
