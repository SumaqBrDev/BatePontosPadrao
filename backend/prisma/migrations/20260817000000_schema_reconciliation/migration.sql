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

-- AddForeignKey (idempotent for databases whose constraints were created outside Prisma)
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('tb_configuracoes_empresa','tb_configuracoes_empresa_empresa_id_fkey','empresa_id','tb_empresas'),
    ('tb_usuarios','tb_usuarios_empresa_id_fkey','empresa_id','tb_empresas'),
    ('tb_cursos','tb_cursos_empresa_id_fkey','empresa_id','tb_empresas'),
    ('tb_turmas','tb_turmas_curso_id_fkey','curso_id','tb_cursos'),
    ('tb_turmas','tb_turmas_empresa_id_fkey','empresa_id','tb_empresas'),
    ('tb_aulas','tb_aulas_curso_id_fkey','curso_id','tb_cursos'),
    ('tb_aulas','tb_aulas_empresa_id_fkey','empresa_id','tb_empresas'),
    ('tb_cargos','tb_cargos_empresa_id_fkey','empresa_id','tb_empresas'),
    ('tb_funcionario_cargos','tb_funcionario_cargos_empresa_id_fkey','empresa_id','tb_empresas'),
    ('tb_professor_cursos','tb_professor_cursos_empresa_id_fkey','empresa_id','tb_empresas'),
    ('tb_turma_aulas','tb_turma_aulas_aula_id_fkey','aula_id','tb_aulas'),
    ('tb_turma_aulas','tb_turma_aulas_empresa_id_fkey','empresa_id','tb_empresas'),
    ('tb_turma_aulas','tb_turma_aulas_turma_id_fkey','turma_id','tb_turmas')
  ) AS v(table_name, constraint_name, column_name, referenced_table)
  LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = r.constraint_name) THEN
      EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %I(id) ON DELETE CASCADE ON UPDATE CASCADE', r.table_name, r.constraint_name, r.column_name, r.referenced_table);
    END IF;
  END LOOP;
END $$;

-- RenameIndex (idempotent for databases using either legacy or final names)
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('idx_aulas_curso','tb_aulas_curso_id_idx'),('idx_aulas_empresa','tb_aulas_empresa_id_idx'),
    ('idx_cargos_empresa','tb_cargos_empresa_id_idx'),('idx_cursos_empresa','tb_cursos_empresa_id_idx'),
    ('idx_empresas_slug','tb_empresas_slug_idx'),('idx_funcionario_cargos_cargo','tb_funcionario_cargos_cargo_id_idx'),
    ('idx_funcionario_cargos_empresa','tb_funcionario_cargos_empresa_id_idx'),('idx_funcionario_cargos_funcionario','tb_funcionario_cargos_funcionario_id_idx'),
    ('idx_professor_cursos_curso','tb_professor_cursos_curso_id_idx'),('idx_professor_cursos_empresa','tb_professor_cursos_empresa_id_idx'),
    ('idx_professor_cursos_funcionario','tb_professor_cursos_funcionario_id_idx'),('idx_turma_aulas_aula','tb_turma_aulas_aula_id_idx'),
    ('idx_turma_aulas_data','tb_turma_aulas_data_realizacao_idx'),('idx_turma_aulas_empresa','tb_turma_aulas_empresa_id_idx'),
    ('idx_turma_aulas_turma','tb_turma_aulas_turma_id_idx'),('idx_turmas_curso','tb_turmas_curso_id_idx'),
    ('idx_turmas_empresa','tb_turmas_empresa_id_idx'),('idx_turmas_professor','tb_turmas_professor_id_idx'),
    ('idx_usuarios_empresa','tb_usuarios_empresa_id_idx'),('idx_usuarios_empresa_tipo','tb_usuarios_empresa_id_tipo_idx')
  ) AS v(old_name, new_name)
  LOOP
    IF to_regclass('public.' || r.old_name) IS NOT NULL AND to_regclass('public.' || r.new_name) IS NULL THEN
      EXECUTE format('ALTER INDEX %I RENAME TO %I', r.old_name, r.new_name);
    END IF;
  END LOOP;
END $$;
