-- ============================================
-- MIG-03: jumper_functional_parity (WU1 / PR1)
-- Additive migration:
--   1. Turma lifecycle columns (source parity: status, tipo, justificativa_fechamento, fechada_em)
--   2. Reconciliation of drifted columns (present in schema.prisma but absent from the
--      migration chain): inhabilitado, telefone (tb_usuarios); feriado, faltou (tb_registros_ponto)
--   3. Idempotent TurmaAula backfill for existing active turmas (no duplicates on rerun)
-- ============================================

-- 1. Turma lifecycle columns
ALTER TABLE "tb_turmas" ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'aberta';
ALTER TABLE "tb_turmas" ADD COLUMN IF NOT EXISTS "tipo" TEXT NOT NULL DEFAULT 'ciclica';
ALTER TABLE "tb_turmas" ADD COLUMN IF NOT EXISTS "justificativa_fechamento" TEXT;
ALTER TABLE "tb_turmas" ADD COLUMN IF NOT EXISTS "fechada_em" TIMESTAMPTZ(6);

-- 2. Drifted-column reconciliation (safe no-op when the columns already exist)
ALTER TABLE "tb_usuarios" ADD COLUMN IF NOT EXISTS "inhabilitado" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "tb_usuarios" ADD COLUMN IF NOT EXISTS "telefone" TEXT;
ALTER TABLE "tb_registros_ponto" ADD COLUMN IF NOT EXISTS "feriado" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "tb_registros_ponto" ADD COLUMN IF NOT EXISTS "faltou" BOOLEAN NOT NULL DEFAULT false;

-- 3. Idempotent TurmaAula backfill: one progress row per (turma, aula) for every
--    active, non-removed turma, using NOT EXISTS so a rerun inserts nothing.
INSERT INTO "tb_turma_aulas" ("empresa_id", "turma_id", "aula_id")
SELECT t."empresa_id", t."id", a."id"
FROM "tb_turmas" t
JOIN "tb_aulas" a ON a."curso_id" = t."curso_id"
WHERE t."ativo" = TRUE
  AND t."data_remocao" IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM "tb_turma_aulas" ta
    WHERE ta."turma_id" = t."id" AND ta."aula_id" = a."id"
  );
