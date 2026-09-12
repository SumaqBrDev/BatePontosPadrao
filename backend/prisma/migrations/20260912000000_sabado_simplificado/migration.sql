-- Migration: sabado_simplificado
-- Adds a per-company Saturday two-punch flag.
-- Default TRUE preserves the legacy behavior for existing companies.

ALTER TABLE "tb_configuracoes_empresa"
  ADD COLUMN IF NOT EXISTS "sabado_simplificado" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "tb_configuracoes_empresa"
  ALTER COLUMN "sabado_simplificado" SET DEFAULT true;
