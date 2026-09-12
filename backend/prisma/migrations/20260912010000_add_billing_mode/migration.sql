-- Add superadmin-controlled billing modes for tenant access.
-- Existing tenants remain on Stripe billing by default.

ALTER TABLE "tb_empresas"
  ADD COLUMN IF NOT EXISTS "billing_mode" VARCHAR(20) NOT NULL DEFAULT 'stripe',
  ADD COLUMN IF NOT EXISTS "grace_period_ends_at" TIMESTAMPTZ(6);

ALTER TABLE "tb_empresas"
  ADD CONSTRAINT "chk_tb_empresas_billing_mode"
  CHECK ("billing_mode" IN ('stripe', 'free_forever'));
