/**
 * Pedagogical Controller — Bate Pontos Jumper
 * ───────────────────────────────────────────
 * CRUD para Cursos, Turmas, Aulas, Cargos e atribuição
 * de Professores. Todas as rotas são scoped por empresa
 * via req.usuario!.empresaId.
 */

import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors';
import { z } from 'zod';

// ─── Zod Schemas ─────────────────────────────────────────────────────

const createCursoSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.'),
  descricao: z.string().optional().nullable(),
});

const updateCursoSchema = createCursoSchema.partial().extend({
  ativo: z.boolean().optional(),
});

const createTurmaSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.'),
  cursoId: z.number().int().positive(),
  professorId: z.string().uuid('Professor inválido.'),
  diaSemana: z.number().int().min(0).max(6, 'Dia da semana: 0=Dom a 6=Sáb.'),
  horarioInicio: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:mm.'),
  horarioFim: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:mm.').optional().nullable(),
});

const updateTurmaSchema = createTurmaSchema.partial().extend({
  ativo: z.boolean().optional(),
});

const createAulaSchema = z.object({
  numero: z.number().int().positive('Número da aula deve ser positivo.'),
  titulo: z.string().min(2, 'Título deve ter ao menos 2 caracteres.'),
  descricao: z.string().optional().nullable(),
});

const updateAulaSchema = createAulaSchema.partial();

const createCargoSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.'),
  descricao: z.string().optional().nullable(),
});

const updateCargoSchema = createCargoSchema.partial();

// ─── Helper ──────────────────────────────────────────────────────────

function getEmpresaId(req: Request): string {
  const empresaId = req.usuario!.empresaId;
  if (!empresaId) throw new ForbiddenError('Super admin não tem empresa associada.');
  return empresaId;
}

// ══════════════════════════════════════════════════════════════════════
//  CURSOS
// ══════════════════════════════════════════════════════════════════════

export async function listarCursos(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const cursos = await prisma.curso.findMany({
    where: { empresaId },
    include: {
      _count: { select: { aulas: true, turmas: true } },
    },
    orderBy: { nome: 'asc' },
  });
  return res.json({ sucesso: true, dados: cursos });
}

export async function criarCurso(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const body = createCursoSchema.parse(req.body);

  const curso = await prisma.curso.create({
    data: {
      empresaId,
      nome: body.nome,
      descricao: body.descricao ?? null,
    },
  });
  return res.status(201).json({ sucesso: true, dados: curso });
}

export async function obterCurso(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;

  const curso = await prisma.curso.findFirst({
    where: { id: parseInt(id), empresaId },
    include: {
      aulas: { orderBy: { numero: 'asc' } },
      turmas: {
        where: { ativo: true },
        include: {
          professor: { select: { id: true, nomeCompleto: true } },
        },
        orderBy: { nome: 'asc' },
      },
      _count: { select: { aulas: true, turmas: true } },
    },
  });
  if (!curso) throw new NotFoundError('Curso');

  return res.json({ sucesso: true, dados: curso });
}

export async function atualizarCurso(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;
  const body = updateCursoSchema.parse(req.body);

  const existente = await prisma.curso.findFirst({
    where: { id: parseInt(id), empresaId },
  });
  if (!existente) throw new NotFoundError('Curso');

  const curso = await prisma.curso.update({
    where: { id: parseInt(id) },
    data: body,
  });
  return res.json({ sucesso: true, dados: curso });
}

export async function desativarCurso(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;

  const existente = await prisma.curso.findFirst({
    where: { id: parseInt(id), empresaId },
  });
  if (!existente) throw new NotFoundError('Curso');

  const curso = await prisma.curso.update({
    where: { id: parseInt(id) },
    data: { ativo: false },
  });
  return res.json({ sucesso: true, dados: curso });
}

// ══════════════════════════════════════════════════════════════════════
//  TURMAS
// ══════════════════════════════════════════════════════════════════════

export async function listarTurmas(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const turmas = await prisma.turma.findMany({
    where: { empresaId },
    include: {
      curso: { select: { id: true, nome: true } },
      professor: { select: { id: true, nomeCompleto: true } },
      _count: { select: { aulas: true } },
    },
    orderBy: { nome: 'asc' },
  });
  return res.json({ sucesso: true, dados: turmas });
}

export async function criarTurma(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const body = createTurmaSchema.parse(req.body);

  // Valida que o curso pertence à empresa
  const curso = await prisma.curso.findFirst({
    where: { id: body.cursoId, empresaId },
  });
  if (!curso) throw new NotFoundError('Curso');

  // Valida que o professor pertence à empresa
  const professor = await prisma.usuario.findFirst({
    where: { id: body.professorId, empresaId, deletedAt: null },
  });
  if (!professor) throw new NotFoundError('Professor');

  const turma = await prisma.turma.create({
    data: {
      empresaId,
      nome: body.nome,
      cursoId: body.cursoId,
      professorId: body.professorId,
      diaSemana: body.diaSemana,
      horarioInicio: body.horarioInicio,
      horarioFim: body.horarioFim ?? null,
    },
    include: {
      curso: { select: { id: true, nome: true } },
      professor: { select: { id: true, nomeCompleto: true } },
    },
  });
  return res.status(201).json({ sucesso: true, dados: turma });
}

export async function obterTurma(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;

  const turma = await prisma.turma.findFirst({
    where: { id: parseInt(id), empresaId },
    include: {
      curso: { select: { id: true, nome: true } },
      professor: { select: { id: true, nomeCompleto: true } },
      aulas: {
        include: { aula: true },
        orderBy: { aula: { numero: 'asc' } },
      },
    },
  });
  if (!turma) throw new NotFoundError('Turma');

  return res.json({ sucesso: true, dados: turma });
}

export async function atualizarTurma(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;
  const body = updateTurmaSchema.parse(req.body);

  const existente = await prisma.turma.findFirst({
    where: { id: parseInt(id), empresaId },
  });
  if (!existente) throw new NotFoundError('Turma');

  // Se mudou professor, valida
  if (body.professorId) {
    const professor = await prisma.usuario.findFirst({
      where: { id: body.professorId, empresaId, deletedAt: null },
    });
    if (!professor) throw new NotFoundError('Professor');
  }

  // Se mudou curso, valida
  if (body.cursoId) {
    const curso = await prisma.curso.findFirst({
      where: { id: body.cursoId, empresaId },
    });
    if (!curso) throw new NotFoundError('Curso');
  }

  const turma = await prisma.turma.update({
    where: { id: parseInt(id) },
    data: body,
  });
  return res.json({ sucesso: true, dados: turma });
}

export async function desativarTurma(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;

  const existente = await prisma.turma.findFirst({
    where: { id: parseInt(id), empresaId },
  });
  if (!existente) throw new NotFoundError('Turma');

  const turma = await prisma.turma.update({
    where: { id: parseInt(id) },
    data: { ativo: false, dataRemocao: new Date() },
  });
  return res.json({ sucesso: true, dados: turma });
}

// ══════════════════════════════════════════════════════════════════════
//  AULAS (scoped por curso)
// ══════════════════════════════════════════════════════════════════════

export async function listarAulas(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { cursoId } = req.params;

  const curso = await prisma.curso.findFirst({
    where: { id: parseInt(cursoId), empresaId },
  });
  if (!curso) throw new NotFoundError('Curso');

  const aulas = await prisma.aula.findMany({
    where: { cursoId: parseInt(cursoId), empresaId },
    orderBy: { numero: 'asc' },
  });
  return res.json({ sucesso: true, dados: aulas });
}

export async function criarAula(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { cursoId } = req.params;
  const body = createAulaSchema.parse(req.body);

  const curso = await prisma.curso.findFirst({
    where: { id: parseInt(cursoId), empresaId },
  });
  if (!curso) throw new NotFoundError('Curso');

  const aula = await prisma.aula.create({
    data: {
      empresaId,
      cursoId: parseInt(cursoId),
      numero: body.numero,
      titulo: body.titulo,
      descricao: body.descricao ?? null,
    },
  });
  return res.status(201).json({ sucesso: true, dados: aula });
}

export async function atualizarAula(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;
  const body = updateAulaSchema.parse(req.body);

  const existente = await prisma.aula.findFirst({
    where: { id: parseInt(id), empresaId },
  });
  if (!existente) throw new NotFoundError('Aula');

  const aula = await prisma.aula.update({
    where: { id: parseInt(id) },
    data: body,
  });
  return res.json({ sucesso: true, dados: aula });
}

export async function removerAula(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;

  const existente = await prisma.aula.findFirst({
    where: { id: parseInt(id), empresaId },
  });
  if (!existente) throw new NotFoundError('Aula');

  await prisma.aula.delete({ where: { id: parseInt(id) } });
  return res.json({ sucesso: true, mensagem: 'Aula removida com sucesso.' });
}

// ══════════════════════════════════════════════════════════════════════
//  CARGOS
// ══════════════════════════════════════════════════════════════════════

export async function listarCargos(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const cargos = await prisma.cargo.findMany({
    where: { empresaId },
    include: {
      _count: {
        select: {
          funcionarios: { where: { ativo: true } },
        },
      },
    },
    orderBy: { nome: 'asc' },
  });
  return res.json({ sucesso: true, dados: cargos });
}

export async function criarCargo(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const body = createCargoSchema.parse(req.body);

  const cargo = await prisma.cargo.create({
    data: {
      empresaId,
      nome: body.nome,
      descricao: body.descricao ?? null,
    },
  });
  return res.status(201).json({ sucesso: true, dados: cargo });
}

export async function atualizarCargo(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;
  const body = updateCargoSchema.parse(req.body);

  const existente = await prisma.cargo.findFirst({
    where: { id: parseInt(id), empresaId },
  });
  if (!existente) throw new NotFoundError('Cargo');
  if (existente.isProtegido) {
    throw new ForbiddenError('Cargos protegidos (Professor, Coordenador) não podem ser editados.');
  }

  const cargo = await prisma.cargo.update({
    where: { id: parseInt(id) },
    data: body,
  });
  return res.json({ sucesso: true, dados: cargo });
}

export async function removerCargo(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;

  const existente = await prisma.cargo.findFirst({
    where: { id: parseInt(id), empresaId },
  });
  if (!existente) throw new NotFoundError('Cargo');
  if (existente.isProtegido) {
    throw new ForbiddenError('Cargos protegidos não podem ser removidos.');
  }

  await prisma.cargo.delete({ where: { id: parseInt(id) } });
  return res.json({ sucesso: true, mensagem: 'Cargo removido com sucesso.' });
}

// ══════════════════════════════════════════════════════════════════════
//  PROFESSORES — atribuição curso-professor
// ══════════════════════════════════════════════════════════════════════

export async function listarProfessores(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);

  const professores = await prisma.usuario.findMany({
    where: {
      empresaId,
      deletedAt: null,
      OR: [
        { tipo: 'colaborador' },
        { tipo: 'administrador' },
      ],
    },
    select: {
      id: true,
      nomeCompleto: true,
      email: true,
      tipo: true,
    },
    orderBy: { nomeCompleto: 'asc' },
  });
  return res.json({ sucesso: true, dados: professores });
}

export async function atribuirProfessorCurso(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { funcionarioId, cursoId } = req.params;

  // Verifica funcionário
  const funcionario = await prisma.usuario.findFirst({
    where: { id: funcionarioId, empresaId, deletedAt: null },
  });
  if (!funcionario) throw new NotFoundError('Funcionário');

  // Verifica curso
  const curso = await prisma.curso.findFirst({
    where: { id: parseInt(cursoId), empresaId },
  });
  if (!curso) throw new NotFoundError('Curso');

  // Verifica se já existe
  const existente = await prisma.professorCurso.findFirst({
    where: { empresaId, funcionarioId, cursoId: parseInt(cursoId) },
  });
  if (existente) {
    // Reativa se estava inativo
    if (!existente.ativo) {
      await prisma.professorCurso.update({
        where: { id: existente.id },
        data: { ativo: true },
      });
      return res.json({ sucesso: true, mensagem: 'Professor reativado no curso.' });
    }
    throw new ValidationError('Professor já atribuído a este curso.');
  }

  await prisma.professorCurso.create({
    data: {
      empresaId,
      funcionarioId,
      cursoId: parseInt(cursoId),
    },
  });
  return res.status(201).json({ sucesso: true, mensagem: 'Professor atribuído ao curso.' });
}

export async function removerProfessorCurso(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { funcionarioId, cursoId } = req.params;

  const existente = await prisma.professorCurso.findFirst({
    where: { empresaId, funcionarioId, cursoId: parseInt(cursoId), ativo: true },
  });
  if (!existente) throw new NotFoundError('Atribuição professor-curso');

  await prisma.professorCurso.update({
    where: { id: existente.id },
    data: { ativo: false },
  });
  return res.json({ sucesso: true, mensagem: 'Professor removido do curso.' });
}

// ══════════════════════════════════════════════════════════════════════
//  FUNCIONÁRIO-CARGO (atribuição de cargos a funcionários)
// ══════════════════════════════════════════════════════════════════════

export async function listarCargosFuncionario(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { funcionarioId } = req.params;

  const atribuicoes = await prisma.funcionarioCargo.findMany({
    where: {
      empresaId,
      funcionarioId,
      ativo: true,
    },
    include: {
      cargo: { select: { id: true, nome: true, isProtegido: true } },
    },
    orderBy: { cargo: { nome: 'asc' } },
  });
  return res.json({ sucesso: true, dados: atribuicoes });
}

export async function atribuirCargoFuncionario(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { funcionarioId, cargoId } = req.params;
  const adminId = req.usuario!.sub;

  const funcionario = await prisma.usuario.findFirst({
    where: { id: funcionarioId, empresaId, deletedAt: null },
  });
  if (!funcionario) throw new NotFoundError('Funcionário');

  const cargo = await prisma.cargo.findFirst({
    where: { id: parseInt(cargoId), empresaId },
  });
  if (!cargo) throw new NotFoundError('Cargo');

  const existente = await prisma.funcionarioCargo.findFirst({
    where: { empresaId, funcionarioId, cargoId: parseInt(cargoId), ativo: true },
  });
  if (existente) throw new ValidationError('Funcionário já possui este cargo.');

  await prisma.funcionarioCargo.create({
    data: {
      empresaId,
      funcionarioId,
      cargoId: parseInt(cargoId),
      atribuidoPor: adminId,
    },
  });
  return res.status(201).json({ sucesso: true, mensagem: 'Cargo atribuído ao funcionário.' });
}

export async function removerCargoFuncionario(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { funcionarioId, cargoId } = req.params;

  const existente = await prisma.funcionarioCargo.findFirst({
    where: { empresaId, funcionarioId, cargoId: parseInt(cargoId), ativo: true },
  });
  if (!existente) throw new NotFoundError('Atribuição');

  await prisma.funcionarioCargo.update({
    where: { id: existente.id },
    data: { ativo: false, dataRemocao: new Date(), removidoPor: req.usuario!.sub },
  });
  return res.json({ sucesso: true, mensagem: 'Cargo removido do funcionário.' });
}
