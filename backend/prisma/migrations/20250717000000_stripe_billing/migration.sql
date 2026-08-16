-- CreateEnum
CREATE TYPE "tp_status_assinatura" AS ENUM ('trialing', 'active', 'past_due', 'canceled', 'incomplete', 'incomplete_expired', 'unpaid');

-- AlterTable
ALTER TABLE "tb_empresas" ADD COLUMN     "stripe_customer_id" TEXT,
ADD COLUMN     "trial_ends_at" TIMESTAMPTZ(6);

-- AlterTable
ALTER TABLE "tb_usuarios" ALTER COLUMN "empresa_id" DROP NOT NULL;

-- CreateTable
CREATE TABLE "tb_assinaturas" (
    "id" UUID NOT NULL,
    "empresa_id" UUID NOT NULL,
    "stripe_customer_id" TEXT NOT NULL,
    "stripe_subscription_id" TEXT,
    "tp_status_assinatura" "tp_status_assinatura" NOT NULL DEFAULT 'trialing',
    "trial_ends_at" TIMESTAMPTZ(6),
    "current_period_start" TIMESTAMPTZ(6),
    "current_period_end" TIMESTAMPTZ(6),
    "cancel_at_period_end" BOOLEAN NOT NULL DEFAULT false,
    "canceled_at" TIMESTAMPTZ(6),
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "tb_assinaturas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_stripe_events" (
    "id" UUID NOT NULL,
    "stripe_event_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "processado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "payload" JSONB NOT NULL,

    CONSTRAINT "tb_stripe_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tb_assinaturas_empresa_id_key" ON "tb_assinaturas"("empresa_id");

-- CreateIndex
CREATE UNIQUE INDEX "tb_assinaturas_stripe_subscription_id_key" ON "tb_assinaturas"("stripe_subscription_id");

-- CreateIndex
CREATE INDEX "tb_assinaturas_stripe_customer_id_idx" ON "tb_assinaturas"("stripe_customer_id");

-- CreateIndex
CREATE INDEX "tb_assinaturas_stripe_subscription_id_idx" ON "tb_assinaturas"("stripe_subscription_id");

-- CreateIndex
CREATE UNIQUE INDEX "tb_stripe_events_stripe_event_id_key" ON "tb_stripe_events"("stripe_event_id");

-- CreateIndex
CREATE UNIQUE INDEX "tb_empresas_stripe_customer_id_key" ON "tb_empresas"("stripe_customer_id");

-- CreateIndex
CREATE INDEX "tb_empresas_stripe_customer_id_idx" ON "tb_empresas"("stripe_customer_id");

-- AddForeignKey
ALTER TABLE "tb_assinaturas" ADD CONSTRAINT "tb_assinaturas_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
