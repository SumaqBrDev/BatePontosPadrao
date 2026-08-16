-- Migration: init_multi_empresa
-- Description: Add multi-empresa support to existing schema

-- 1. Create new tables first
CREATE TABLE IF NOT EXISTS tb_empresas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome TEXT NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    ativo BOOLEAN DEFAULT TRUE,
    logo_url TEXT,
    cor_primaria TEXT,
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_empresas_slug ON tb_empresas(slug);

CREATE TABLE IF NOT EXISTS tb_configuracoes_empresa (
    id SERIAL PRIMARY KEY,
    empresa_id UUID NOT NULL REFERENCES tb_empresas(id) ON DELETE CASCADE,
    carga_horaria_diaria INTEGER DEFAULT 480,
    tempo_almoco_maximo INTEGER DEFAULT 60,
    fuso_horario TEXT DEFAULT 'America/Sao_Paulo',
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(empresa_id)
);

-- 2. Insert default empresa
INSERT INTO tb_empresas (nome, slug, ativo, logo_url, cor_primaria)
VALUES ('Jumper Pomerode', 'jumper-pomerode', true, null, '#a6d63d')
ON CONFLICT (slug) DO NOTHING;

-- Get the empresa_id for the default empresa
-- We'll use this in the UPDATE statements below

-- 3. Add empresa_id columns as nullable first
ALTER TABLE tb_usuarios ADD COLUMN IF NOT EXISTS empresa_id UUID;
ALTER TABLE tb_cursos ADD COLUMN IF NOT EXISTS empresa_id UUID;
ALTER TABLE tb_turmas ADD COLUMN IF NOT EXISTS empresa_id UUID;
ALTER TABLE tb_aulas ADD COLUMN IF NOT EXISTS empresa_id UUID;
ALTER TABLE tb_cargos ADD COLUMN IF NOT EXISTS empresa_id UUID;
ALTER TABLE tb_funcionario_cargos ADD COLUMN IF NOT EXISTS empresa_id UUID;
ALTER TABLE tb_professor_cursos ADD COLUMN IF NOT EXISTS empresa_id UUID;
ALTER TABLE tb_turma_aulas ADD COLUMN IF NOT EXISTS empresa_id UUID;

-- 4. Populate empresa_id with default empresa
UPDATE tb_usuarios SET empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1) WHERE empresa_id IS NULL;
UPDATE tb_cursos SET empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1) WHERE empresa_id IS NULL;
UPDATE tb_turmas SET empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1) WHERE empresa_id IS NULL;
UPDATE tb_aulas SET empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1) WHERE empresa_id IS NULL;
UPDATE tb_cargos SET empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1) WHERE empresa_id IS NULL;
UPDATE tb_funcionario_cargos SET empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1) WHERE empresa_id IS NULL;
UPDATE tb_professor_cursos SET empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1) WHERE empresa_id IS NULL;
UPDATE tb_turma_aulas SET empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1) WHERE empresa_id IS NULL;

-- 5. Now make empresa_id NOT NULL and add foreign keys
ALTER TABLE tb_usuarios ALTER COLUMN empresa_id SET NOT NULL;
ALTER TABLE tb_cursos ALTER COLUMN empresa_id SET NOT NULL;
ALTER TABLE tb_turmas ALTER COLUMN empresa_id SET NOT NULL;
ALTER TABLE tb_aulas ALTER COLUMN empresa_id SET NOT NULL;
ALTER TABLE tb_cargos ALTER COLUMN empresa_id SET NOT NULL;
ALTER TABLE tb_funcionario_cargos ALTER COLUMN empresa_id SET NOT NULL;
ALTER TABLE tb_professor_cursos ALTER COLUMN empresa_id SET NOT NULL;
ALTER TABLE tb_turma_aulas ALTER COLUMN empresa_id SET NOT NULL;

-- 6. Add foreign key constraints
ALTER TABLE tb_usuarios ADD CONSTRAINT fk_usuarios_empresa FOREIGN KEY (empresa_id) REFERENCES tb_empresas(id) ON DELETE CASCADE;
ALTER TABLE tb_cursos ADD CONSTRAINT fk_cursos_empresa FOREIGN KEY (empresa_id) REFERENCES tb_empresas(id) ON DELETE CASCADE;
ALTER TABLE tb_turmas ADD CONSTRAINT fk_turmas_empresa FOREIGN KEY (empresa_id) REFERENCES tb_empresas(id) ON DELETE CASCADE;
ALTER TABLE tb_aulas ADD CONSTRAINT fk_aulas_empresa FOREIGN KEY (empresa_id) REFERENCES tb_empresas(id) ON DELETE CASCADE;
ALTER TABLE tb_cargos ADD CONSTRAINT fk_cargos_empresa FOREIGN KEY (empresa_id) REFERENCES tb_empresas(id) ON DELETE CASCADE;
ALTER TABLE tb_funcionario_cargos ADD CONSTRAINT fk_funcionario_cargos_empresa FOREIGN KEY (empresa_id) REFERENCES tb_empresas(id) ON DELETE CASCADE;
ALTER TABLE tb_professor_cursos ADD CONSTRAINT fk_professor_cursos_empresa FOREIGN KEY (empresa_id) REFERENCES tb_empresas(id) ON DELETE CASCADE;
ALTER TABLE tb_turma_aulas ADD CONSTRAINT fk_turma_aulas_empresa FOREIGN KEY (empresa_id) REFERENCES tb_empresas(id) ON DELETE CASCADE;

-- 7. Create indexes for empresa_id columns
CREATE INDEX IF NOT EXISTS idx_usuarios_empresa ON tb_usuarios(empresa_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_empresa_tipo ON tb_usuarios(empresa_id, tipo);
CREATE INDEX IF NOT EXISTS idx_cursos_empresa ON tb_cursos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_turmas_empresa ON tb_turmas(empresa_id);
CREATE INDEX IF NOT EXISTS idx_turmas_curso ON tb_turmas(curso_id);
CREATE INDEX IF NOT EXISTS idx_turmas_professor ON tb_turmas(professor_id);
CREATE INDEX IF NOT EXISTS idx_aulas_empresa ON tb_aulas(empresa_id);
CREATE INDEX IF NOT EXISTS idx_aulas_curso ON tb_aulas(curso_id);
CREATE INDEX IF NOT EXISTS idx_cargos_empresa ON tb_cargos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_funcionario_cargos_empresa ON tb_funcionario_cargos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_funcionario_cargos_funcionario ON tb_funcionario_cargos(funcionario_id);
CREATE INDEX IF NOT EXISTS idx_funcionario_cargos_cargo ON tb_funcionario_cargos(cargo_id);
CREATE INDEX IF NOT EXISTS idx_professor_cursos_empresa ON tb_professor_cursos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_professor_cursos_funcionario ON tb_professor_cursos(funcionario_id);
CREATE INDEX IF NOT EXISTS idx_professor_cursos_curso ON tb_professor_cursos(curso_id);
CREATE INDEX IF NOT EXISTS idx_turma_aulas_empresa ON tb_turma_aulas(empresa_id);
CREATE INDEX IF NOT EXISTS idx_turma_aulas_turma ON tb_turma_aulas(turma_id);
CREATE INDEX IF NOT EXISTS idx_turma_aulas_aula ON tb_turma_aulas(aula_id);
CREATE INDEX IF NOT EXISTS idx_turma_aulas_data ON tb_turma_aulas(data_realizacao);

-- 8. Migrate tb_configuracoes to tb_configuracoes_empresa
INSERT INTO tb_configuracoes_empresa (empresa_id, carga_horaria_diaria, tempo_almoco_maximo, fuso_horario, criado_em, atualizado_em)
SELECT
    (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1),
    carga_horaria_diaria,
    tempo_almoco_maximo,
    fuso_horario,
    criado_em,
    atualizado_em
FROM tb_configuracoes
WHERE NOT EXISTS (
    SELECT 1 FROM tb_configuracoes_empresa WHERE empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode' LIMIT 1)
);

-- 9. Add super_admin to TipoUsuario enum (PostgreSQL requires ALTER TYPE)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'super_admin' AND enumtypid = 'tp_usuario'::regtype) THEN
        ALTER TYPE tp_usuario ADD VALUE 'super_admin';
    END IF;
END $$;

-- 10. Add updated_at triggers for new tables
CREATE OR REPLACE FUNCTION fn_atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_empresas_update ON tb_empresas;
CREATE TRIGGER trg_empresas_update
    BEFORE UPDATE ON tb_empresas
    FOR EACH ROW EXECUTE FUNCTION fn_atualizar_timestamp();

DROP TRIGGER IF EXISTS trg_config_empresa_update ON tb_configuracoes_empresa;
CREATE TRIGGER trg_config_empresa_update
    BEFORE UPDATE ON tb_configuracoes_empresa
    FOR EACH ROW EXECUTE FUNCTION fn_atualizar_timestamp();

-- 11. Add updated_at columns to tables that don't have them
ALTER TABLE tb_cargos ADD COLUMN IF NOT EXISTS atualizado_em TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE tb_cargos ADD COLUMN IF NOT EXISTS criado_em TIMESTAMPTZ DEFAULT NOW();

UPDATE tb_cargos SET criado_em = NOW(), atualizado_em = NOW() WHERE criado_em IS NULL OR atualizado_em IS NULL;

ALTER TABLE tb_cargos ALTER COLUMN criado_em SET DEFAULT NOW();
ALTER TABLE tb_cargos ALTER COLUMN atualizado_em SET DEFAULT NOW();

DROP TRIGGER IF EXISTS trg_cargos_update ON tb_cargos;
CREATE TRIGGER trg_cargos_update
    BEFORE UPDATE ON tb_cargos
    FOR EACH ROW EXECUTE FUNCTION fn_atualizar_timestamp();

-- 12. Table comments
COMMENT ON TABLE tb_empresas IS 'Empresas do sistema multi-tenant';
COMMENT ON TABLE tb_configuracoes_empresa IS 'Configurações por empresa (carga horária, almoço, fuso, tema)';
COMMENT ON COLUMN tb_usuarios.empresa_id IS 'FK para tb_empresas - isolamento multi-empresa';
COMMENT ON COLUMN tb_usuarios.tipo IS 'super_admin, administrador, colaborador';
