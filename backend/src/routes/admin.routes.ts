import { Router } from 'express';
import path from 'path';
import multer from 'multer';
import { autenticar, exigirAdmin, exigirHabilitado } from '../middlewares/auth';
import { exigirAssinaturaAtiva } from '../middlewares/assinatura';
import { exigirConsentimentoVigente } from '../middlewares/consentimento';
import { ValidationError } from '../utils/errors';
import {
  listarRelatorioGeral,
  listarSalarioMensal,
  obterRelatorioDetalhado,
  listarUsuarios,
  buscarUsuario,
  criarUsuario,
  atualizarUsuario,
  desativarUsuario,
  preencherDiasFaltantes,
  toggleInhabilitado,
  listarConsentimentosUsuario,
  listarTodosFuncionarios,
} from '../controllers/admin.controller';
import { exportarExcelAdmin, exportarExcelEmpresa, importarCursoExcel, importarAulasExcel } from '../controllers/excel.controller';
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
  fecharTurma,
  reiniciarCiclo,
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

const ALLOWED_XLSX_MIME_TYPES = new Set([
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/octet-stream',
]);

function aceitarSomenteXlsx(_req: Express.Request, file: Express.Multer.File, callback: multer.FileFilterCallback) {
  const extension = path.extname(file.originalname || '').toLowerCase();
  const mimetype = (file.mimetype || '').toLowerCase();
  const hasValidExtension = extension === '.xlsx';
  const hasValidMimeType = ALLOWED_XLSX_MIME_TYPES.has(mimetype);

  if (hasValidExtension && hasValidMimeType) {
    return callback(null, true);
  }

  return callback(new ValidationError('Envie um arquivo .xlsx válido.'));
}

// WU4/WU5 — multer memoryStorage: rota só admite `.xlsx` antes do parser e mantém os buffers em memória.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: aceitarSomenteXlsx,
});

// Todas as rotas /admin exigem autenticação + role de administrador
router.use(autenticar, exigirAdmin);
// PER-18 (LGPD) — gate de re-consentimento para ações administrativas.
router.use(exigirConsentimentoVigente);
router.use(exigirAssinaturaAtiva);

// ── Relatórios ────────────────────────────────────────────────────────
router.get('/relatorio/geral',               listarRelatorioGeral);
router.get('/salario-mensal',                 listarSalarioMensal);
router.get('/relatorio/detalhado',           obterRelatorioDetalhado);
router.get('/relatorio/exportar-excel',      exportarExcelAdmin);
router.get('/relatorio/exportar-excel-empresa', exportarExcelEmpresa);
router.post('/relatorio/preencher-faltantes', preencherDiasFaltantes);

// ── Usuários ──────────────────────────────────────────────────────────
router.get('/usuarios',                      listarUsuarios);
router.get('/usuarios/:id',                  buscarUsuario);
router.get('/funcionarios',                  listarTodosFuncionarios);
router.post('/usuarios',                     criarUsuario);
router.patch('/usuarios/:id',                atualizarUsuario);
router.patch('/usuarios/:id/inhabilitado',   toggleInhabilitado);
router.delete('/usuarios/:id',               desativarUsuario);
// PER-18 (LGPD) — histórico de consentimento do usuário (mesma empresa).
router.get('/usuarios/:id/consentimentos',   listarConsentimentosUsuario);

// ── Cursos ────────────────────────────────────────────────────────────
router.get('/cursos',                        listarCursos);
router.post('/cursos',                       criarCurso);
router.get('/cursos/:id',                    obterCurso);
router.patch('/cursos/:id',                  atualizarCurso);
router.delete('/cursos/:id',                 desativarCurso);

// WU5 — Importação atômica de aulas via Excel (multipart, campo `file`).
// Ordem: rota estática antes de qualquer /cursos/:id genérica (POST vs GET
// já separa, mas mantemos a estática à frente por clareza de roteamento).
router.post('/cursos/importar-excel',         exigirHabilitado, upload.single('file'), importarCursoExcel);
router.post('/cursos/:id/importar-excel',     exigirHabilitado, upload.single('file'), importarAulasExcel);

// ── Turmas ────────────────────────────────────────────────────────────
router.get('/turmas',                        listarTurmas);
router.post('/turmas',                       criarTurma);
router.get('/turmas/:id',                    obterTurma);
router.patch('/turmas/:id',                  atualizarTurma);
router.delete('/turmas/:id',                 desativarTurma);

// ── Turmas — ciclo de vida (WU4) ──────────────────────────────────────
router.patch('/turmas/:id/fechar',           exigirHabilitado, fecharTurma);
router.post('/turmas/:id/reiniciar-ciclo',   exigirHabilitado, reiniciarCiclo);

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
