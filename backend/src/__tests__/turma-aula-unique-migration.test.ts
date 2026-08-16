import * as fs from 'fs';
import * as path from 'path';

// WU4A remediation — F1: TurmaAula dedupe must be enforced at the DATABASE level
// (tenant-safe unique key), not only in application code. This spec test drives:
//   1. a NEW additive migration AFTER the WU1 chain (never edits WU1),
//   2. safe reconciliation of any pre-existing duplicates before the constraint,
//   3. the unique index on (empresa_id, turma_id, aula_id),
//   4. the matching @@unique declaration in schema.prisma.
const UNIQUE_MIGRATION_NAME = 'turma_aula_unique_constraint';

const migrationsDir = (): string => path.resolve(__dirname, '../../prisma/migrations');

function getMigrationSql(): string {
  const dir = migrationsDir();
  const dirs = fs.readdirSync(dir).filter((d) => d.includes(UNIQUE_MIGRATION_NAME));
  expect(dirs).toHaveLength(1);
  const sql = fs.readFileSync(path.join(dir, dirs[0], 'migration.sql'), 'utf8');
  expect(sql.length).toBeGreaterThan(50);
  return sql;
}

describe('WU4A — TurmaAula tenant-safe unique constraint migration', () => {
  it('is a NEW additive migration created AFTER the WU1 chain (WU1 untouched)', () => {
    const dirs = fs
      .readdirSync(migrationsDir())
      .filter((d) => /^\d{14}_/.test(d))
      .sort();
    const wu1Index = dirs.findIndex((d) => d.includes('jumper_functional_parity'));
    expect(wu1Index).toBeGreaterThanOrEqual(0);
    const uniqueIndex = dirs.findIndex((d) => d.includes(UNIQUE_MIGRATION_NAME));
    expect(uniqueIndex).toBeGreaterThan(wu1Index); // vem DEPOIS do WU1
    const reconciliationIndex = dirs.findIndex((d) => d.includes('schema_reconciliation'));
    expect(reconciliationIndex).toBeGreaterThan(uniqueIndex); // convergência posterior mantém a ordem histórica
  });

  it('reconciles existing duplicates safely BEFORE creating the constraint', () => {
    const sql = getMigrationSql();
    // Mantém a linha de menor id por chave e remove as demais — antes do índice único.
    expect(sql).toMatch(/DELETE FROM "tb_turma_aulas"/i);
    expect(sql).toMatch(/a\."id" > b\.\"id\"/i);
    expect(sql).toMatch(/"empresa_id"/i);
    expect(sql).toMatch(/"turma_id"/i);
    expect(sql).toMatch(/"aula_id"/i);
    // A ordem importa: a limpeza vem antes do índice único.
    const dedupePos = sql.indexOf('DELETE FROM');
    const indexPos = sql.indexOf('CREATE UNIQUE INDEX');
    expect(dedupePos).toBeGreaterThanOrEqual(0);
    expect(indexPos).toBeGreaterThan(dedupePos);
  });

  it('creates a UNIQUE index on the tenant-safe key (empresa_id, turma_id, aula_id)', () => {
    const sql = getMigrationSql();
    expect(sql).toMatch(/CREATE UNIQUE INDEX/i);
    expect(sql).toMatch(/"empresa_id"/);
    expect(sql).toMatch(/"turma_id"/);
    expect(sql).toMatch(/"aula_id"/);
    expect(sql).not.toMatch(/ON "tb_turmas"/i); // não mexe em outras tabelas
  });

  it('is additive: no DROP/TRUNCATE of schema objects (dedupe DELETE é só de linhas duplicadas)', () => {
    const sql = getMigrationSql();
    const destructive = [
      /\bDROP\s+(TABLE|COLUMN|VIEW|INDEX|TRIGGER|FUNCTION|TYPE|SCHEMA|DATABASE)\b/i,
      /\bTRUNCATE\b/i,
      /\bALTER\s+COLUMN\s+["\w]+\s+DROP\b/i,
    ];
    for (const pattern of destructive) {
      expect(sql.match(pattern)).toBeNull();
    }
  });

  it('is idempotent-safe: rerunning the dedupe+index statements does not error', () => {
    const sql = getMigrationSql();
    // O índice usa IF NOT EXISTS (idempotente) e o DELETE de duplicatas é naturalmente
    // idempotente (segunda execução não encontra mais duplicatas).
    expect(sql).toMatch(/IF NOT EXISTS/i);
  });
});

describe('WU4A — TurmaAula unique key in schema.prisma', () => {
  it('declares @@unique([empresaId, turmaId, aulaId]) on TurmaAula', () => {
    const schema = fs.readFileSync(
      path.resolve(__dirname, '../../prisma/schema.prisma'),
      'utf8'
    );
    const turmaAulaBlock = schema.split('model TurmaAula {')[1].split('}\n')[0];
    expect(turmaAulaBlock).toContain('@@unique([empresaId, turmaId, aulaId]');
    expect(turmaAulaBlock).toContain('@@map("tb_turma_aulas")');
  });
});
