BEGIN;

DO $$ BEGIN
  CREATE TYPE "tp_tipo_contrato_base" AS ENUM ('fulltime', 'meio_periodo', 'por_horas');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "tb_tipos_contrato" (
  "id" SERIAL PRIMARY KEY,
  "empresa_id" UUID NOT NULL REFERENCES "tb_empresas"("id") ON DELETE CASCADE,
  "nome" TEXT NOT NULL,
  "tipo_base" "tp_tipo_contrato_base" NOT NULL,
  "horas_mensais" INTEGER NOT NULL DEFAULT 0,
  "dias_config" JSONB NOT NULL,
  "ativo" BOOLEAN NOT NULL DEFAULT true,
  "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "tb_tipos_contrato_empresa_id_nome_key" UNIQUE ("empresa_id", "nome")
);

CREATE INDEX IF NOT EXISTS "tb_tipos_contrato_empresa_id_ativo_idx"
  ON "tb_tipos_contrato" ("empresa_id", "ativo");

ALTER TABLE "tb_usuarios"
  ADD COLUMN IF NOT EXISTS "tipo_contrato_id" INTEGER;

DO $$ BEGIN
  ALTER TABLE "tb_usuarios"
    ADD CONSTRAINT "tb_usuarios_tipo_contrato_id_fkey"
    FOREIGN KEY ("tipo_contrato_id") REFERENCES "tb_tipos_contrato"("id") ON DELETE SET NULL;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS "tb_usuarios_tipo_contrato_id_idx"
  ON "tb_usuarios" ("tipo_contrato_id");

COMMIT;
