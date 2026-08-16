import * as fs from 'fs';
import * as path from 'path';

const MIGRATION_NAME = 'jumper_functional_parity';

const migrationsDir = (): string => path.resolve(__dirname, '../../prisma/migrations');

/**
 * Reads the WU1 migration SQL. Throws a descriptive error when the migration
 * does not exist yet so the test fails loudly during the RED phase.
 */
function getMigrationSql(): string {
  const dir = migrationsDir();
  const dirs = fs.readdirSync(dir).filter((d) => d.includes(MIGRATION_NAME));
  expect(dirs).toHaveLength(1);
  const sql = fs.readFileSync(path.join(dir, dirs[0], 'migration.sql'), 'utf8');
  expect(sql.length).toBeGreaterThan(100);
  return sql;
}

/**
 * Contract tests for the additive migration (spec: test-baseline-and-migration-safety,
 * requirements "Additive Migration Safety" and "Idempotent Reconciliation and Backfill").
 *
 * The DB runtime harness (prisma migrate deploy against a fresh database) is a
 * separate, DB-dependent check; these tests statically verify the migration
 * artifact itself: additive-only statements, presence of the lifecycle and
 * drifted columns, and the idempotent NOT EXISTS backfill pattern.
 */
describe('Turma lifecycle migration (jumper_functional_parity)', () => {
  it('exists in the migration chain before later additive migrations', () => {
    const dirs = fs
      .readdirSync(migrationsDir())
      .filter((d) => /^\d{14}_/.test(d))
      .sort();
    const migrationIndex = dirs.findIndex((d) => d.includes(MIGRATION_NAME));
    expect(migrationIndex).toBeGreaterThanOrEqual(0);
    expect(dirs.some((d) => d.includes('turma_aula_unique_constraint'))).toBe(true);
    expect(migrationIndex).toBeLessThan(
      dirs.findIndex((d) => d.includes('turma_aula_unique_constraint'))
    );
  });

  it('is additive: contains no destructive statements', () => {
    const sql = getMigrationSql();
    const destructive = [
      /\bDROP\s+(TABLE|COLUMN|VIEW|INDEX|TRIGGER|FUNCTION|TYPE|SCHEMA|DATABASE)\b/i,
      /\bTRUNCATE\b/i,
      /\bDELETE\s+FROM\b/i,
      /\bALTER\s+COLUMN\s+["\w]+\s+DROP\b/i,
    ];
    for (const pattern of destructive) {
      expect(sql.match(pattern)).toBeNull();
    }
  });

  it('adds the four Turma lifecycle columns additively', () => {
    const sql = getMigrationSql();
    expect(sql).toContain(
      'ALTER TABLE "tb_turmas" ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT \'aberta\';'
    );
    expect(sql).toContain(
      'ALTER TABLE "tb_turmas" ADD COLUMN IF NOT EXISTS "tipo" TEXT NOT NULL DEFAULT \'ciclica\';'
    );
    expect(sql).toContain(
      'ALTER TABLE "tb_turmas" ADD COLUMN IF NOT EXISTS "justificativa_fechamento" TEXT;'
    );
    expect(sql).toContain(
      'ALTER TABLE "tb_turmas" ADD COLUMN IF NOT EXISTS "fechada_em" TIMESTAMPTZ(6);'
    );
  });

  it('reconciles the four drifted columns additively', () => {
    const sql = getMigrationSql();
    expect(sql).toContain(
      'ALTER TABLE "tb_usuarios" ADD COLUMN IF NOT EXISTS "inhabilitado" BOOLEAN NOT NULL DEFAULT false;'
    );
    expect(sql).toContain(
      'ALTER TABLE "tb_usuarios" ADD COLUMN IF NOT EXISTS "telefone" TEXT;'
    );
    expect(sql).toContain(
      'ALTER TABLE "tb_registros_ponto" ADD COLUMN IF NOT EXISTS "feriado" BOOLEAN NOT NULL DEFAULT false;'
    );
    expect(sql).toContain(
      'ALTER TABLE "tb_registros_ponto" ADD COLUMN IF NOT EXISTS "faltou" BOOLEAN NOT NULL DEFAULT false;'
    );
  });

  it('backfills TurmaAula rows idempotently via NOT EXISTS on (turma_id, aula_id)', () => {
    const sql = getMigrationSql();
    expect(sql).toMatch(/INSERT INTO "tb_turma_aulas"/);
    expect(sql).toMatch(/FROM "tb_turmas"/);
    expect(sql).toMatch(/JOIN "tb_aulas"/);
    expect(sql).toMatch(/NOT EXISTS/i);
    expect(sql).toMatch(/ta\."turma_id" = t\."id" AND ta\."aula_id" = a\."id"/);
    // Backfill targets existing active turmas only
    expect(sql).toMatch(/t\."ativo" = TRUE/i);
  });
});

describe('Turma lifecycle fields in schema.prisma', () => {
  it('declares status, tipo, justificativaFechamento and fechadaEm on Turma', () => {
    const schema = fs.readFileSync(
      path.resolve(__dirname, '../../prisma/schema.prisma'),
      'utf8'
    );
    const turmaBlock = schema.split('model Turma {')[1].split('}\n')[0];
    expect(turmaBlock).toContain('status');
    expect(turmaBlock).toContain('tipo');
    expect(turmaBlock).toContain('justificativaFechamento');
    expect(turmaBlock).toContain('@map("justificativa_fechamento")');
    expect(turmaBlock).toContain('fechadaEm');
    expect(turmaBlock).toContain('@map("fechada_em")');
  });
});
