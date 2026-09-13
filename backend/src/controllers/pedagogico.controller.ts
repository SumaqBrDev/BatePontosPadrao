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
import { stripHtml } from '../utils/sanitize';
import { garantirCargosProtegidosDaEmpresa } from '../utils/protected-cargos';
import { z } from 'zod';
import { temCargoProfessor } from '../utils/professor';
import { Prisma } from '@prisma/client';
import { getEmpresaId } from '../utils/tenant';

// ─── Zod Schemas ─────────────────────────────────────────────────────

const createCursoSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.').transform(s => stripHtml(s) ?? ''),
  descricao: z.string().optional().nullable().transform(s => stripHtml(s)),
});

const updateCursoSchema = createCursoSchema.partial().extend({
  ativo: z.boolean().optional(),
});

const createTurmaSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.').transform(s => stripHtml(s) ?? ''),
  cursoId: z.number().int().positive(),
  professorId: z.string().uuid('Professor inválido.'),
  diaSemana: z.number().int().min(0).max(6, 'Dia da semana: 0=Dom a 6=Sáb.'),
  horarioInicio: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:mm.'),
  horarioFim: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:mm.').optional().nullable(),
});

const updateTurmaSchema = createTurmaSchema.partial().extend({
  ativo: z.boolean().optional(),
  status: z.enum(['aberta', 'fechada']).optional(),
});

// WU4 — fechamento exige justificativa; a turma nunca reabre.
const fecharTurmaSchema = z.object({
  justificativa: z.string().min(5, 'Justificativa deve ter ao menos 5 caracteres.').transform(s => stripHtml(s) ?? ''),
});

const createAulaSchema = z.object({
  numero: z.number().int().positive('Número da aula deve ser positivo.'),
  titulo: z.string().min(2, 'Título deve ter ao menos 2 caracteres.').transform(s => stripHtml(s) ?? ''),
  descricao: z.string().optional().nullable().transform(s => stripHtml(s)),
});

const updateAulaSchema = createAulaSchema.partial();

const createCargoSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.').transform(s => stripHtml(s) ?? ''),
  descricao: z.string().optional().nullable().transform(s => stripHtml(s)),
});

const updateCargoSchema = createCargoSchema.partial();

// ─── Helper ──────────────────────────────────────────────────────────

// ─── WU4 — TurmaAula idempotente e concorrente-safe ──────────────────
// Cria (ou garante a existência de) uma linha de progresso TurmaAula para
// cada aula do curso da turma. Dedupe por (empresaId, turmaId, aulaId) dentro da
// MESMA empresa: reruns não geram duplicatas. A unicidade é ENFORÇADA no banco
// (migração turma_aula_unique_constraint: índice único em
// (empresa_id, turma_id, aula_id)) e o createMany usa skipDuplicates, de modo
// que duas requisições concorrentes não podem inserir linhas duplicadas.
// Aceita um client de transação (tx) opcional para rodar dentro de $transaction.
type TurmaAulaTx = Prisma.TransactionClient;

async function garantirTurmaAulas(
  turmaId: number,
  empresaId: string,
  tx: TurmaAulaTx = prisma as unknown as TurmaAulaTx
): Promise<void> {
  const turma = await tx.turma.findFirst({
    where: { id: turmaId, empresaId },
    select: { id: true, cursoId: true },
  });
  if (!turma) throw new NotFoundError('Turma');

  const aulas = await tx.aula.findMany({
    where: { cursoId: turma.cursoId, empresaId },
    select: { id: true },
  });
  if (aulas.length === 0) return;

  const existentes = await tx.turmaAula.findMany({
    where: { turmaId: turma.id, empresaId },
    select: { aulaId: true },
  });
  const existentesSet = new Set(existentes.map(e => e.aulaId));
  const faltantes = aulas.filter(a => !existentesSet.has(a.id));
  if (faltantes.length === 0) return;

  await tx.turmaAula.createMany({
    data: faltantes.map(a => ({
      empresaId,
      turmaId: turma.id,
      aulaId: a.id,
    })),
    // F1: dedupe a nível de banco — concorrência nunca duplica.
    skipDuplicates: true,
  });
}

// ══════════════════════════════════════════════════════════════════════
//  CURSOS
// ══════════════════════════════════════════════════════════════════════

export async function listarCursos(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const cursos = await prisma.curso.findMany({
    where: { empresaId, ativo: true },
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
    where: { empresaId, ativo: true },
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

  // F3 — valida que o professor pertence à empresa E possui um cargo de
  // Professor ATIVO (temCargoProfessor), não apenas um usuário qualquer da
  // mesma empresa. Administradores continuam administradores; o cargo de
  // professor deriva do FuncionarioCargo ativo (D4), nunca de claims do corpo.
  const professor = await prisma.usuario.findFirst({
    where: { id: body.professorId, empresaId, deletedAt: null, ativo: true },
  });
  if (!professor) throw new NotFoundError('Professor');
  const ehProfessor = await temCargoProfessor(body.professorId, empresaId);
  if (!ehProfessor) {
    throw new ValidationError('O professor selecionado não possui cargo de Professor ativo nesta empresa.');
  }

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

  // WU4 — ativação da turma: cria uma linha de progresso TurmaAula por aula
  // do curso (idempotente: reruns não duplicam).
  await garantirTurmaAulas(turma.id, empresaId);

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

  // WU4 — ciclo de vida: transições de status só pelos endpoints específicos.
  // Uma turma fechada NUNCA reabre; fechar exige justificativa (fecharTurma).
  if (body.status && body.status !== existente.status) {
    if (existente.status === 'fechada') {
      throw new ValidationError('Turma fechada não pode ser reaberta.');
    }
    throw new ValidationError('Fechamento deve ser feito pelo endpoint específico com justificativa.');
  }

  // Se mudou professor, valida cargo de Professor ATIVO (F3)
  if (body.professorId) {
    const professor = await prisma.usuario.findFirst({
      where: { id: body.professorId, empresaId, deletedAt: null, ativo: true },
    });
    if (!professor) throw new NotFoundError('Professor');
    const ehProfessor = await temCargoProfessor(body.professorId, empresaId);
    if (!ehProfessor) {
      throw new ValidationError('O professor selecionado não possui cargo de Professor ativo nesta empresa.');
    }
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

// ── WU4 — Ciclo de vida da turma ─────────────────────────────────────

// Fecha a turma com justificativa. Uma turma fechada NUNCA reabre (nem por
// este endpoint — já fechada → erro — nem pelo PATCH genérico, ver
// atualizarTurma) e não pode reiniciar ciclo.
export async function fecharTurma(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;
  const body = fecharTurmaSchema.parse(req.body);

  const turma = await prisma.turma.findFirst({
    where: { id: parseInt(id), empresaId },
  });
  if (!turma) throw new NotFoundError('Turma');
  if (turma.status === 'fechada') {
    throw new ValidationError('Turma já está fechada. Uma turma fechada não pode ser reaberta.');
  }

  // F4 — escrita condicional: só fecha se ainda NÃO estiver fechada. Duas
  // requisições concorrentes: só a primeira vence (count 1); a perdedora
  // recebe count 0 → 422. Nenhuma turma fechada é reaberta ou refechada.
  const fechadas = await prisma.turma.updateMany({
    where: { id: turma.id, status: { not: 'fechada' } },
    data: {
      status: 'fechada',
      justificativaFechamento: body.justificativa,
      fechadaEm: new Date(),
    },
  });
  if (fechadas.count === 0) {
    throw new ValidationError('Turma já está fechada. Uma turma fechada não pode ser reaberta.');
  }

  const atualizada = {
    ...turma,
    status: 'fechada',
    justificativaFechamento: body.justificativa,
    fechadaEm: new Date(),
  };
  return res.json({ sucesso: true, dados: atualizada });
}

// Reinicia o ciclo: só com TODAS as aulas concluídas; zera o progresso
// (concluida/dataRealizacao/marcadaPor/desmarcadaPor) e reabre o ciclo.
//
// F2 — a validação de elegibilidade (turma aberta + todas as aulas concluídas)
// acontece ANTES de qualquer escrita: uma requisição rejeitada NÃO cria linhas
// TurmaAula faltantes. F4 — a reabertura é condicional (status != fechada):
// se a turma foi fechada entre a leitura e a transação, count 0 → 422 e a
// transação inteira (linhas garantidas + reset de progresso) é descartada.
export async function reiniciarCiclo(req: Request, res: Response) {
  const empresaId = getEmpresaId(req);
  const { id } = req.params;
  const turmaId = parseInt(id);

  const turma = await prisma.turma.findFirst({
    where: { id: turmaId, empresaId },
  });
  if (!turma) throw new NotFoundError('Turma');
  if (turma.status === 'fechada') {
    throw new ValidationError('Turma fechada não pode reiniciar o ciclo.');
  }

  // Valida a conclusão ANTES de garantir linhas (nenhuma escrita em rejeição).
  const pendentes = await prisma.turmaAula.count({
    where: { turmaId: turma.id, empresaId, concluida: false },
  });
  if (pendentes > 0) {
    throw new ValidationError('Só é possível reiniciar o ciclo com todas as aulas concluídas.');
  }

  // F2+F4 — UMA transação atômica: garante linhas faltantes (skipDuplicates),
  // reabre condicionalmente e zera o progresso. Estado e progresso mudam juntos
  // ou não mudam.
  await prisma.$transaction(async (tx) => {
    await garantirTurmaAulas(turma.id, empresaId, tx as TurmaAulaTx);

    const reabertas = await tx.turma.updateMany({
      where: { id: turma.id, status: { not: 'fechada' } },
      data: { status: 'aberta' },
    });
    if (reabertas.count === 0) {
      throw new ValidationError('Turma fechada não pode reiniciar o ciclo.');
    }

    await tx.turmaAula.updateMany({
      where: { turmaId: turma.id, empresaId },
      data: { concluida: false, dataRealizacao: null, marcadaPor: null, desmarcadaPor: null },
    });
  });

  return res.json({ sucesso: true, mensagem: 'Ciclo reiniciado com sucesso.' });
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
  // Empresas creadas antes de la garantía de cargos también deben recibir
  // Professor y Coordenador al abrir la pantalla, sin depender de un seed
  // manual ni duplicar cargos ya existentes.
  await garantirCargosProtegidosDaEmpresa(prisma, empresaId);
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

  // Verifica se há funcionários com este cargo antes de remover
  const countFuncionarios = await prisma.funcionarioCargo.count({
    where: { cargoId: parseInt(id) },
  });
  if (countFuncionarios > 0) {
    throw new ValidationError(
      `Este cargo possui ${countFuncionarios} funcionário${countFuncionarios > 1 ? 's' : ''} atribuído${countFuncionarios > 1 ? 's' : ''}. ` +
      'Remova as atribuições antes de eliminar o cargo.'
    );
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
      tipo: 'colaborador',
      cargos: {
        some: {
          ativo: true,
          cargo: { empresaId, nome: 'Professor' },
        },
      },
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
  if (funcionario.tipo !== 'colaborador' || !(await temCargoProfessor(funcionarioId, empresaId))) {
    throw new ValidationError('O funcionário selecionado não possui cargo de Professor ativo nesta empresa.');
  }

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
