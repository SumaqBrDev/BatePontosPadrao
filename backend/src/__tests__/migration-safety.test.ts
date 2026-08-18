import * as fs from 'fs';
import * as path from 'path';

const MIGRATION_NAME = 'jumper_functional_parity';
const LGPD_MIGRATION_NAME = 'lgpd_consentimento';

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

describe('LGPD consent migration (lgpd_consentimento)', () => {
  function getLgpdSql(): string {
    const dir = migrationsDir();
    const dirs = fs.readdirSync(dir).filter((d) => d.includes(LGPD_MIGRATION_NAME));
    expect(dirs).toHaveLength(1);
    const sql = fs.readFileSync(path.join(dir, dirs[0], 'migration.sql'), 'utf8');
    expect(sql.length).toBeGreaterThan(100);
    return sql;
  }

  it('is additive: contains no destructive statements', () => {
    const sql = getLgpdSql();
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

  it('creates tb_documentos_legais with version/hash/effective-date columns', () => {
    const sql = getLgpdSql();
    expect(sql).toContain('CREATE TABLE "tb_documentos_legais"');
    expect(sql).toContain('"tipo" TEXT NOT NULL');
    expect(sql).toContain('"versao" INTEGER NOT NULL');
    expect(sql).toContain('"conteudo_md" TEXT NOT NULL');
    expect(sql).toContain('"hash" VARCHAR(64) NOT NULL');
    expect(sql).toContain('"vigente_desde" TIMESTAMPTZ(6) NOT NULL');
    expect(sql).toContain('CONSTRAINT "tb_documentos_legais_pkey" PRIMARY KEY ("id")');
  });

  it('creates tb_consentimentos append-only event columns with nullable IP/UA', () => {
    const sql = getLgpdSql();
    expect(sql).toContain('CREATE TABLE "tb_consentimentos"');
    expect(sql).toContain('"usuario_id" UUID NOT NULL');
    expect(sql).toContain('"documento_id" UUID NOT NULL');
    expect(sql).toContain('"finalidade" TEXT NOT NULL');
    expect(sql).toContain('"concedido" BOOLEAN NOT NULL');
    expect(sql).toContain('"concedido_em" TIMESTAMPTZ(6)');
    expect(sql).toContain('"revogado_em" TIMESTAMPTZ(6)');
    expect(sql).toContain('"ip_address" TEXT');
    expect(sql).toContain('"user_agent" TEXT');
    expect(sql).toContain('CONSTRAINT "tb_consentimentos_pkey" PRIMARY KEY ("id")');
  });

  it('enforces unique (tipo, versao) and one active version per tipo', () => {
    const sql = getLgpdSql();
    expect(sql).toContain('CREATE UNIQUE INDEX "unq_documento_tipo_versao" ON "tb_documentos_legais"("tipo", "versao")');
    expect(sql).toContain('CREATE UNIQUE INDEX "unq_documento_tipo_ativo" ON "tb_documentos_legais"("tipo") WHERE "ativo" = true');
  });

  it('adds foreign keys to tb_usuarios and tb_documentos_legais', () => {
    const sql = getLgpdSql();
    expect(sql).toContain(
      'ALTER TABLE "tb_consentimentos" ADD CONSTRAINT "tb_consentimentos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "tb_usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE'
    );
    expect(sql).toContain(
      'ALTER TABLE "tb_consentimentos" ADD CONSTRAINT "tb_consentimentos_documento_id_fkey" FOREIGN KEY ("documento_id") REFERENCES "tb_documentos_legais"("id") ON DELETE RESTRICT ON UPDATE CASCADE'
    );
  });

  it('does not alter any pre-existing table', () => {
    const sql = getLgpdSql();
    const alteredTables = [...sql.matchAll(/ALTER TABLE "([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(alteredTables)).toEqual(new Set(['tb_consentimentos']));
  });
});

describe('LGPD models in schema.prisma', () => {
  it('declares DocumentoLegal with unique (tipo, versao)', () => {
    const schema = fs.readFileSync(
      path.resolve(__dirname, '../../prisma/schema.prisma'),
      'utf8'
    );
    const block = schema.split('model DocumentoLegal {')[1].split('}\n')[0];
    expect(block).toContain('tipo');
    expect(block).toContain('versao');
    expect(block).toContain('hash');
    expect(block).toContain('conteudoMd');
    expect(block).toContain('@@unique([tipo, versao]');
    expect(block).toContain('@@map("tb_documentos_legais")');
  });

  it('declares Consentimento append-only event model with Usuario/DocumentoLegal relations', () => {
    const schema = fs.readFileSync(
      path.resolve(__dirname, '../../prisma/schema.prisma'),
      'utf8'
    );
    const block = schema.split('model Consentimento {')[1].split('}\n')[0];
    expect(block).toContain('usuarioId');
    expect(block).toContain('documentoId');
    expect(block).toContain('finalidade');
    expect(block).toContain('concedido');
    expect(block).toContain('concedidoEm');
    expect(block).toContain('revogadoEm');
    expect(block).toContain('origem');
    expect(block).toContain('ipAddress');
    expect(block).toContain('userAgent');
    expect(block).toContain('@@map("tb_consentimentos")');
  });
});
