-- DropForeignKey
ALTER TABLE "tb_aulas" DROP CONSTRAINT IF EXISTS "fk_aulas_empresa";

-- DropForeignKey
ALTER TABLE "tb_aulas" DROP CONSTRAINT IF EXISTS "tb_aulas_curso_id_fkey";

-- DropForeignKey
ALTER TABLE "tb_cargos" DROP CONSTRAINT IF EXISTS "fk_cargos_empresa";

-- DropForeignKey
ALTER TABLE "tb_configuracoes_empresa" DROP CONSTRAINT IF EXISTS "tb_configuracoes_empresa_empresa_id_fkey";

-- DropForeignKey
ALTER TABLE "tb_cursos" DROP CONSTRAINT IF EXISTS "fk_cursos_empresa";

-- DropForeignKey
ALTER TABLE "tb_funcionario_cargos" DROP CONSTRAINT IF EXISTS "fk_funcionario_cargos_empresa";

-- DropForeignKey
ALTER TABLE "tb_funcionario_cargos" DROP CONSTRAINT IF EXISTS "tb_funcionario_cargos_atribuido_por_fkey";

-- DropForeignKey
ALTER TABLE "tb_funcionario_cargos" DROP CONSTRAINT IF EXISTS "tb_funcionario_cargos_removido_por_fkey";

-- DropForeignKey
ALTER TABLE "tb_professor_cursos" DROP CONSTRAINT IF EXISTS "fk_professor_cursos_empresa";

-- DropForeignKey
ALTER TABLE "tb_turma_aulas" DROP CONSTRAINT IF EXISTS "fk_turma_aulas_empresa";

-- DropForeignKey
ALTER TABLE "tb_turma_aulas" DROP CONSTRAINT IF EXISTS "tb_turma_aulas_aula_id_fkey";

-- DropForeignKey
ALTER TABLE "tb_turma_aulas" DROP CONSTRAINT IF EXISTS "tb_turma_aulas_desmarcada_por_fkey";

-- DropForeignKey
ALTER TABLE "tb_turma_aulas" DROP CONSTRAINT IF EXISTS "tb_turma_aulas_marcada_por_fkey";

-- DropForeignKey
ALTER TABLE "tb_turma_aulas" DROP CONSTRAINT IF EXISTS "tb_turma_aulas_turma_id_fkey";

-- DropForeignKey
ALTER TABLE "tb_turmas" DROP CONSTRAINT IF EXISTS "fk_turmas_empresa";

-- DropForeignKey
ALTER TABLE "tb_turmas" DROP CONSTRAINT IF EXISTS "tb_turmas_curso_id_fkey";

-- DropForeignKey
ALTER TABLE "tb_usuarios" DROP CONSTRAINT IF EXISTS "fk_usuarios_empresa";

-- DropIndex
DROP INDEX IF EXISTS "unq_curso_numero";

-- DropIndex
DROP INDEX IF EXISTS "tb_cargos_nome_key";

-- DropIndex
DROP INDEX IF EXISTS "unq_funcionario_cargo";

-- DropIndex
DROP INDEX IF EXISTS "unq_professor_curso";

-- DropIndex
DROP INDEX IF EXISTS "unq_turma_aula";

-- AlterTable
ALTER TABLE "tb_cargos" ALTER COLUMN "atualizado_em" DROP DEFAULT;

-- AlterTable
ALTER TABLE "tb_configuracoes_empresa" ALTER COLUMN "carga_horaria_diaria" SET NOT NULL,
ALTER COLUMN "tempo_almoco_maximo" SET NOT NULL,
ALTER COLUMN "fuso_horario" SET NOT NULL,
ALTER COLUMN "criado_em" SET NOT NULL,
ALTER COLUMN "atualizado_em" SET NOT NULL,
ALTER COLUMN "atualizado_em" DROP DEFAULT;

-- AlterTable
ALTER TABLE "tb_empresas" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "ativo" SET NOT NULL,
ALTER COLUMN "criado_em" SET NOT NULL,
ALTER COLUMN "atualizado_em" SET NOT NULL,
ALTER COLUMN "atualizado_em" DROP DEFAULT;

-- DropTable
DROP TABLE IF EXISTS "tb_configuracoes";

-- CreateIndex
CREATE INDEX IF NOT EXISTS "tb_historico_edicoes_ponto_id_idx" ON "tb_historico_edicoes"("ponto_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "tb_historico_edicoes_editor_id_idx" ON "tb_historico_edicoes"("editor_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "tb_registros_ponto_usuario_id_data_registro_idx" ON "tb_registros_ponto"("usuario_id", "data_registro");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "tb_sessoes_usuario_id_idx" ON "tb_sessoes"("usuario_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "tb_sessoes_token_idx" ON "tb_sessoes"("token");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "tb_sessoes_expira_em_idx" ON "tb_sessoes"("expira_em");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "tb_usuarios_cpf_key" ON "tb_usuarios"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "tb_usuarios_email_key" ON "tb_usuarios"("email");

-- AddForeignKey
ALTER TABLE "tb_configuracoes_empresa" ADD CONSTRAINT "tb_configuracoes_empresa_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_usuarios" ADD CONSTRAINT "tb_usuarios_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_cursos" ADD CONSTRAINT "tb_cursos_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turmas" ADD CONSTRAINT "tb_turmas_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "tb_cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turmas" ADD CONSTRAINT "tb_turmas_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_aulas" ADD CONSTRAINT "tb_aulas_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "tb_cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_aulas" ADD CONSTRAINT "tb_aulas_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_cargos" ADD CONSTRAINT "tb_cargos_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_funcionario_cargos" ADD CONSTRAINT "tb_funcionario_cargos_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_professor_cursos" ADD CONSTRAINT "tb_professor_cursos_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turma_aulas" ADD CONSTRAINT "tb_turma_aulas_aula_id_fkey" FOREIGN KEY ("aula_id") REFERENCES "tb_aulas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turma_aulas" ADD CONSTRAINT "tb_turma_aulas_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "tb_empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_turma_aulas" ADD CONSTRAINT "tb_turma_aulas_turma_id_fkey" FOREIGN KEY ("turma_id") REFERENCES "tb_turmas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "idx_aulas_curso" RENAME TO "tb_aulas_curso_id_idx";

-- RenameIndex
ALTER INDEX "idx_aulas_empresa" RENAME TO "tb_aulas_empresa_id_idx";

-- RenameIndex
ALTER INDEX "idx_cargos_empresa" RENAME TO "tb_cargos_empresa_id_idx";

-- RenameIndex
ALTER INDEX "idx_cursos_empresa" RENAME TO "tb_cursos_empresa_id_idx";

-- RenameIndex
ALTER INDEX "idx_empresas_slug" RENAME TO "tb_empresas_slug_idx";

-- RenameIndex
ALTER INDEX "idx_funcionario_cargos_cargo" RENAME TO "tb_funcionario_cargos_cargo_id_idx";

-- RenameIndex
ALTER INDEX "idx_funcionario_cargos_empresa" RENAME TO "tb_funcionario_cargos_empresa_id_idx";

-- RenameIndex
ALTER INDEX "idx_funcionario_cargos_funcionario" RENAME TO "tb_funcionario_cargos_funcionario_id_idx";

-- RenameIndex
ALTER INDEX "idx_professor_cursos_curso" RENAME TO "tb_professor_cursos_curso_id_idx";

-- RenameIndex
ALTER INDEX "idx_professor_cursos_empresa" RENAME TO "tb_professor_cursos_empresa_id_idx";

-- RenameIndex
ALTER INDEX "idx_professor_cursos_funcionario" RENAME TO "tb_professor_cursos_funcionario_id_idx";

-- RenameIndex
ALTER INDEX "idx_turma_aulas_aula" RENAME TO "tb_turma_aulas_aula_id_idx";

-- RenameIndex
ALTER INDEX "idx_turma_aulas_data" RENAME TO "tb_turma_aulas_data_realizacao_idx";

-- RenameIndex
ALTER INDEX "idx_turma_aulas_empresa" RENAME TO "tb_turma_aulas_empresa_id_idx";

-- RenameIndex
ALTER INDEX "idx_turma_aulas_turma" RENAME TO "tb_turma_aulas_turma_id_idx";

-- RenameIndex
ALTER INDEX "idx_turmas_curso" RENAME TO "tb_turmas_curso_id_idx";

-- RenameIndex
ALTER INDEX "idx_turmas_empresa" RENAME TO "tb_turmas_empresa_id_idx";

-- RenameIndex
ALTER INDEX "idx_turmas_professor" RENAME TO "tb_turmas_professor_id_idx";

-- RenameIndex
ALTER INDEX "idx_usuarios_empresa" RENAME TO "tb_usuarios_empresa_id_idx";

-- RenameIndex
ALTER INDEX "idx_usuarios_empresa_tipo" RENAME TO "tb_usuarios_empresa_id_tipo_idx";
