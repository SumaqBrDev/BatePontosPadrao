-- CreateEnum
CREATE TYPE "tp_usuario" AS ENUM ('administrador', 'colaborador');

-- CreateEnum
CREATE TYPE "tp_status_ponto" AS ENUM ('verde', 'amarelo', 'vermelho', 'incompleto');

-- CreateTable
CREATE TABLE "tb_configuracoes" (
    "id" SERIAL NOT NULL,
    "carga_horaria_diaria" INTEGER NOT NULL DEFAULT 480,
    "tempo_almoco_maximo" INTEGER NOT NULL DEFAULT 60,
    "fuso_horario" TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "tb_configuracoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_usuarios" (
    "id" UUID NOT NULL,
    "nome_completo" TEXT NOT NULL,
    "cpf" VARCHAR(11) NOT NULL,
    "email" TEXT NOT NULL,
    "senha_hash" TEXT NOT NULL,
    "tipo" "tp_usuario" NOT NULL DEFAULT 'colaborador',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "inhabilitado" BOOLEAN NOT NULL DEFAULT false,
    "trocar_senha" BOOLEAN NOT NULL DEFAULT false,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "telefone" TEXT,

    CONSTRAINT "tb_usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_registros_ponto" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "data_registro" DATE NOT NULL,
    "total_trabalhado" TEXT,
    "tempo_almoco" TEXT,
    "status" "tp_status_ponto" NOT NULL DEFAULT 'incompleto',
    "editado" BOOLEAN NOT NULL DEFAULT false,
    "hora_entrada" TIMETZ(6),
    "saida_almoco" TIMETZ(6),
    "retorno_almoco" TIMETZ(6),
    "hora_saida" TIMETZ(6),
    "feriado" BOOLEAN NOT NULL DEFAULT false,
    "faltou" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "tb_registros_ponto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_historico_edicoes" (
    "id" UUID NOT NULL,
    "ponto_id" UUID NOT NULL,
    "editor_id" UUID NOT NULL,
    "snapshot_anterior" JSONB,
    "snapshot_novo" JSONB,
    "justificativa" TEXT NOT NULL,
    "data_edicao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tb_historico_edicoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_sessoes" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "token" TEXT NOT NULL,
    "token_type" TEXT NOT NULL DEFAULT 'refresh',
    "ip_address" TEXT,
    "user_agent" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expira_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "tb_sessoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_cargos" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "is_protegido" BOOLEAN NOT NULL DEFAULT false,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "tb_cargos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_funcionario_cargos" (
    "id" SERIAL NOT NULL,
    "funcionario_id" UUID NOT NULL,
    "cargo_id" INTEGER NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "data_atribuicao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_remocao" TIMESTAMPTZ(6),
    "atribuido_por" UUID,
    "removido_por" UUID,

    CONSTRAINT "tb_funcionario_cargos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_cursos" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "tb_cursos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_aulas" (
    "id" SERIAL NOT NULL,
    "curso_id" INTEGER NOT NULL,
    "numero" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,

    CONSTRAINT "tb_aulas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_professor_cursos" (
    "id" SERIAL NOT NULL,
    "funcionario_id" UUID NOT NULL,
    "curso_id" INTEGER NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tb_professor_cursos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_turmas" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "curso_id" INTEGER NOT NULL,
    "professor_id" UUID NOT NULL,
    "dia_semana" INTEGER NOT NULL,
    "horario_inicio" TEXT NOT NULL,
    "horario_fim" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,
    "data_remocao" TIMESTAMPTZ(6),

    CONSTRAINT "tb_turmas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tb_turma_aulas" (
    "id" SERIAL NOT NULL,
    "turma_id" INTEGER NOT NULL,
    "aula_id" INTEGER NOT NULL,
    "concluida" BOOLEAN NOT NULL DEFAULT false,
    "data_realizacao" TIMESTAMPTZ(6),
    "marcada_por" UUID,
    "desmarcada_por" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tb_turma_aulas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "unq_usuario_data" ON "tb_registros_ponto"("usuario_id", "data_registro");

-- CreateIndex
CREATE UNIQUE INDEX "tb_sessoes_token_key" ON "tb_sessoes"("token");

-- CreateIndex
CREATE UNIQUE INDEX "tb_cargos_nome_key" ON "tb_cargos"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "unq_funcionario_cargo" ON "tb_funcionario_cargos"("funcionario_id", "cargo_id");

-- CreateIndex
CREATE UNIQUE INDEX "unq_curso_numero" ON "tb_aulas"("curso_id", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "unq_professor_curso" ON "tb_professor_cursos"("funcionario_id", "curso_id");

-- CreateIndex
CREATE UNIQUE INDEX "unq_turma_aula" ON "tb_turma_aulas"("turma_id", "aula_id");

-- AddForeignKey
ALTER TABLE "tb_registros_ponto" ADD CONSTRAINT "tb_registros_ponto_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "tb_usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_historico_edicoes" ADD CONSTRAINT "tb_historico_edicoes_editor_id_fkey" FOREIGN KEY ("editor_id") REFERENCES "tb_usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_historico_edicoes" ADD CONSTRAINT "tb_historico_edicoes_ponto_id_fkey" FOREIGN KEY ("ponto_id") REFERENCES "tb_registros_ponto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_sessoes" ADD CONSTRAINT "tb_sessoes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "tb_usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_funcionario_cargos" ADD CONSTRAINT "tb_funcionario_cargos_funcionario_id_fkey" FOREIGN KEY ("funcionario_id") REFERENCES "tb_usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_funcionario_cargos" ADD CONSTRAINT "tb_funcionario_cargos_cargo_id_fkey" FOREIGN KEY ("cargo_id") REFERENCES "tb_cargos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_funcionario_cargos" ADD CONSTRAINT "tb_funcionario_cargos_atribuido_por_fkey" FOREIGN KEY ("atribuido_por") REFERENCES "tb_usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_funcionario_cargos" ADD CONSTRAINT "tb_funcionario_cargos_removido_por_fkey" FOREIGN KEY ("removido_por") REFERENCES "tb_usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_aulas" ADD CONSTRAINT "tb_aulas_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "tb_cursos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_professor_cursos" ADD CONSTRAINT "tb_professor_cursos_funcionario_id_fkey" FOREIGN KEY ("funcionario_id") REFERENCES "tb_usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_professor_cursos" ADD CONSTRAINT "tb_professor_cursos_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "tb_cursos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turmas" ADD CONSTRAINT "tb_turmas_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "tb_cursos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turmas" ADD CONSTRAINT "tb_turmas_professor_id_fkey" FOREIGN KEY ("professor_id") REFERENCES "tb_usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turma_aulas" ADD CONSTRAINT "tb_turma_aulas_turma_id_fkey" FOREIGN KEY ("turma_id") REFERENCES "tb_turmas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turma_aulas" ADD CONSTRAINT "tb_turma_aulas_aula_id_fkey" FOREIGN KEY ("aula_id") REFERENCES "tb_aulas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turma_aulas" ADD CONSTRAINT "tb_turma_aulas_marcada_por_fkey" FOREIGN KEY ("marcada_por") REFERENCES "tb_usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turma_aulas" ADD CONSTRAINT "tb_turma_aulas_desmarcada_por_fkey" FOREIGN KEY ("desmarcada_por") REFERENCES "tb_usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
