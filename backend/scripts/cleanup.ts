/**
 * Cleanup Script — Bate Pontos Jumper
 * ───────────────────────────────────────────────
 * Remove todos os dados de teste do banco, mantendo
 * apenas o Super Admin (permanente).
 *
 * Ordem de deleção respeita as constraints de chave
 * estrangeira do schema Prisma.
 *
 * Uso:
 *   npx ts-node scripts/cleanup.ts
 *   ou (modo seco, só mostra o que seria apagado):
 *   npx ts-node scripts/cleanup.ts --dry-run
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DRY_RUN = process.argv.includes('--dry-run');

function log(msg: string) {
  console.log(`[Cleanup]${DRY_RUN ? ' [DRY-RUN]' : ''} ${msg}`);
}

async function count(table: string): Promise<number> {
  // Usa raw query para contar qualquer tabela sem tipagem
  const result = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
    `SELECT COUNT(*)::bigint AS count FROM ${table}`
  );
  return Number(result[0].count);
}

interface DeleteResult {
  label: string;
  deleted: number;
}

async function deleteAll(model: string, where?: Record<string, unknown>): Promise<number> {
  if (DRY_RUN) {
    // No dry-run, apenas conta
    if (where) {
      const result = await (prisma as any)[model].count({ where });
      return result;
    } else {
      return count(modelToTable(model));
    }
  }

  if (where) {
    const result = await (prisma as any)[model].deleteMany({ where });
    return result.count;
  }
  const result = await (prisma as any)[model].deleteMany();
  return result.count;
}

function modelToTable(model: string): string {
  const map: Record<string, string> = {
    historicoEdicao: 'tb_historico_edicoes',
    sessao: 'tb_sessoes',
    registroPonto: 'tb_registros_ponto',
    funcionarioCargo: 'tb_funcionario_cargos',
    professorCurso: 'tb_professor_cursos',
    turmaAula: 'tb_turma_aulas',
    turma: 'tb_turmas',
    aula: 'tb_aulas',
    curso: 'tb_cursos',
    cargo: 'tb_cargos',
    configuracaoEmpresa: 'tb_configuracoes_empresa',
    usuario: 'tb_usuarios',
    empresa: 'tb_empresas',
  };
  return map[model] || model;
}

async function main() {
  log(`${DRY_RUN ? 'Simulação' : 'Executando'} limpeza dos dados de teste...`);
  log('');

  const results: DeleteResult[] = [];

  // ── Passo 1: Identifica o Super Admin (NÃO será removido) ──────────
  const superAdminCpf = process.env.SEED_ADMIN_CPF || '00000000000';
  const superAdmin = await prisma.usuario.findUnique({ where: { cpf: superAdminCpf } });

  const superAdminId = superAdmin?.id;
  if (!superAdminId) {
    log(`⚠️  Super Admin com CPF ${superAdminCpf} não encontrado. Nada a limpar.`);
    log('   Execute o seed primeiro: npx prisma db seed');
    return;
  }

  log(`🔒 Super Admin mantido: ${superAdmin?.email || superAdminCpf} (${superAdminId})`);
  log('');

  if (DRY_RUN) {
    log('═══ CONTAGEM DE REGISTROS A SEREM REMOVIDOS ═══');
  } else {
    log('═══ REMOVENDO DADOS DE TESTE ═══');
  }

  // ── Passo 2: Deleta na ordem correta de FK ────────────────────────

  // Ordem segura (child → parent):
  // 1. HistoricoEdicao   (FK: pontoId, editorId)
  // 2. Sessao            (FK: usuarioId)
  // 3. RegistroPonto     (FK: usuarioId)
  // 4. TurmaAula         (FK: turmaId, aulaId, empresaId)
  // 5. FuncionarioCargo  (FK: funcionarioId, cargoId, empresaId)
  // 6. ProfessorCurso    (FK: funcionarioId, cursoId, empresaId)
  // 7. Turma             (FK: professorId, cursoId, empresaId, usuarioId)
  // 8. Aula              (FK: cursoId, empresaId)
  // 9. Curso             (FK: empresaId)
  // 10. Cargo            (FK: empresaId)
  // 11. ConfiguracaoEmpresa (FK: empresaId)
  // 12. Usuario (não super_admin) (FK: empresaId)
  // 13. Empresa

  // Histórico de edições
  let count_he = await deleteAll('historicoEdicao');
  results.push({ label: 'Histórico de edições', deleted: count_he });

  // Sessões de teste (excluindo do super admin)
  let count_sess = await deleteAll('sessao');
  results.push({ label: 'Sessões', deleted: count_sess });

  // Registros de ponto
  let count_rp = await deleteAll('registroPonto');
  results.push({ label: 'Registros de ponto', deleted: count_rp });

  // TurmaAula
  let count_ta = await deleteAll('turmaAula');
  results.push({ label: 'Turma-Aulas', deleted: count_ta });

  // FuncionarioCargo
  let count_fc = await deleteAll('funcionarioCargo');
  results.push({ label: 'Funcionário-Cargos', deleted: count_fc });

  // ProfessorCurso
  let count_pc = await deleteAll('professorCurso');
  results.push({ label: 'Professor-Cursos', deleted: count_pc });

  // Turmas
  let count_t = await deleteAll('turma');
  results.push({ label: 'Turmas', deleted: count_t });

  // Aulas
  let count_a = await deleteAll('aula');
  results.push({ label: 'Aulas', deleted: count_a });

  // Cursos
  let count_c = await deleteAll('curso');
  results.push({ label: 'Cursos', deleted: count_c });

  // Cargos
  let count_cargo = await deleteAll('cargo');
  results.push({ label: 'Cargos', deleted: count_cargo });

  // Configurações de empresa
  let count_ce = await deleteAll('configuracaoEmpresa');
  results.push({ label: 'Config. de empresa', deleted: count_ce });

  // Usuários (exceto Super Admin)
  let count_u = await deleteAll('usuario', { NOT: { id: superAdminId } });
  results.push({ label: 'Usuários (exceto Super Admin)', deleted: count_u });

  // Empresas
  let count_e = await deleteAll('empresa');
  results.push({ label: 'Empresas', deleted: count_e });

  // ── Resultados ──────────────────────────────────────────────────────
  log('');
  log('═══════════════════════════════════════════════');
  log(`  🧹  CLEANUP ${DRY_RUN ? '(SIMULAÇÃO)' : 'COMPLETO'}`);
  log('═══════════════════════════════════════════════');
  log('');

  let total = 0;
  for (const r of results) {
    const label = r.label.padEnd(30, ' ');
    log(`  ${label} ${r.deleted}`);
    total += r.deleted;
  }

  log('');
  log(`  Total de registros ${DRY_RUN ? 'a serem' : ''} removidos: ${total}`);
  log(`  Super Admin mantido: ${superAdmin?.email || superAdminCpf}`);
  log('');

  if (!DRY_RUN) {
    log('  ✅ Banco limpo. Pronto para ORD (produção).');
    log('  🔒 Apenas o Super Admin permanece no banco.');
  } else {
    log('  ℹ️  Execute sem --dry-run para efetivar a limpeza.');
  }
  log('═══════════════════════════════════════════════');
}

main()
  .catch((e) => {
    console.error('[Cleanup] ❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
