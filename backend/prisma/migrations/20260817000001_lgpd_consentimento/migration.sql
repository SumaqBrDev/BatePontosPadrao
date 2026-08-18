-- CreateTable
CREATE TABLE "tb_documentos_legais" (
    "id" UUID NOT NULL,
    "tipo" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "versao" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "conteudo_md" TEXT NOT NULL,
    "hash" VARCHAR(64) NOT NULL,
    "vigente_desde" TIMESTAMPTZ(6) NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tb_documentos_legais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_consentimentos" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "documento_id" UUID NOT NULL,
    "finalidade" TEXT NOT NULL,
    "base_legal" TEXT NOT NULL,
    "concedido" BOOLEAN NOT NULL,
    "concedido_em" TIMESTAMPTZ(6),
    "revogado_em" TIMESTAMPTZ(6),
    "origem" TEXT NOT NULL DEFAULT 'settings',
    "locale" TEXT NOT NULL DEFAULT 'pt-BR',
    "ip_address" TEXT,
    "user_agent" TEXT,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tb_consentimentos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "unq_documento_tipo_versao" ON "tb_documentos_legais"("tipo", "versao");

-- CreateIndex
CREATE INDEX "tb_documentos_legais_tipo_ativo_idx" ON "tb_documentos_legais"("tipo", "ativo");

-- CreateIndex
CREATE INDEX "tb_consentimentos_usuario_id_idx" ON "tb_consentimentos"("usuario_id");

-- CreateIndex
CREATE INDEX "tb_consentimentos_documento_id_idx" ON "tb_consentimentos"("documento_id");

-- CreateIndex
CREATE INDEX "tb_consentimentos_usuario_id_criado_em_idx" ON "tb_consentimentos"("usuario_id", "criado_em");

-- CreateIndex
CREATE INDEX "tb_consentimentos_usuario_id_documento_id_criado_em_idx" ON "tb_consentimentos"("usuario_id", "documento_id", "criado_em");

-- LGPD (PER-18): no máximo UMA versão ativa por tipo de documento.
-- Índice único parcial — Prisma não o declara no schema (sem suporte a
-- partial index); a aplicação também valida a regra.
CREATE UNIQUE INDEX "unq_documento_tipo_ativo" ON "tb_documentos_legais"("tipo") WHERE "ativo" = true;

-- AddForeignKey
ALTER TABLE "tb_consentimentos" ADD CONSTRAINT "tb_consentimentos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "tb_usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_consentimentos" ADD CONSTRAINT "tb_consentimentos_documento_id_fkey" FOREIGN KEY ("documento_id") REFERENCES "tb_documentos_legais"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
