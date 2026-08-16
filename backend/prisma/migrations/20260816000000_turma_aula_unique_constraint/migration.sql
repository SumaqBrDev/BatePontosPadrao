-- ============================================
-- MIG-04: turma_aula_unique_constraint (WU4A / PR4)
-- Additive migration enforcing the tenant-safe unique key on TurmaAula:
--   (empresa_id, turma_id, aula_id)
-- Review finding F1: TurmaAula dedupe must be concurrency-safe at the DATABASE
-- level, not only application-level. Two steps:
--   1. Reconcilia duplicatas pré-existentes (mantém a linha de menor id por chave)
--   2. Cria o índice único (idempotente — IF NOT EXISTS)
-- ============================================

-- 1. Reconcile existing duplicates BEFORE the constraint: keep the row with the
--    lowest id per (empresa_id, turma_id, aula_id), remove the newer duplicates.
--    Rerun-safe: a second run finds no duplicates and deletes nothing.
DELETE FROM "tb_turma_aulas" a
USING "tb_turma_aulas" b
WHERE a."id" > b."id"
  AND a."empresa_id" = b."empresa_id"
  AND a."turma_id" = b."turma_id"
  AND a."aula_id" = b."aula_id";

-- 2. Tenant-safe unique key (idempotent). Mirrors schema.prisma
--    @@unique([empresaId, turmaId, aulaId], map: "unq_turma_aula_empresa_turma_aula")
CREATE UNIQUE INDEX IF NOT EXISTS "unq_turma_aula_empresa_turma_aula"
  ON "tb_turma_aulas" ("empresa_id", "turma_id", "aula_id");
