-- Migration: add per-company attendance tolerance
-- Default 10 minutes preserves the current operational margin.

ALTER TABLE "tb_configuracoes_empresa"
  ADD COLUMN IF NOT EXISTS "tolerancia_minutos" INTEGER NOT NULL DEFAULT 10;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_tolerancia_minutos_range'
  ) THEN
    ALTER TABLE "tb_configuracoes_empresa"
      ADD CONSTRAINT "chk_tolerancia_minutos_range"
      CHECK ("tolerancia_minutos" >= 0 AND "tolerancia_minutos" <= 60);
  END IF;
END $$;
