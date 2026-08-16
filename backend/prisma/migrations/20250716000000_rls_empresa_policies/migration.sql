-- Migration: rls_empresa_policies
-- Description: Row Level Security policies to enforce multi-empresa isolation
-- This acts as a safety net at the database level

-- ============================================
-- 1. Helper function: returns empresa_id of current user from JWT/app context
--    Uses a custom session variable set by the application
-- ============================================
CREATE OR REPLACE FUNCTION fn_usuario_empresa_id()
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  empresa_id UUID;
BEGIN
  -- Tenta obter empresa_id da variável de sessão (setada pela app)
  BEGIN
    empresa_id := current_setting('app.empresa_id', true)::UUID;
    RETURN empresa_id;
  EXCEPTION WHEN OTHERS THEN
    RETURN NULL;
  END;
END;
$$;

-- ============================================
-- 2. Helper function: checks if current user is super_admin
-- ============================================
CREATE OR REPLACE FUNCTION fn_usuario_eh_super_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  eh_admin BOOLEAN;
BEGIN
  BEGIN
    eh_admin := current_setting('app.super_admin', true)::BOOLEAN;
    RETURN eh_admin;
  EXCEPTION WHEN OTHERS THEN
    RETURN FALSE;
  END;
END;
$$;

-- ============================================
-- 3. Enable RLS on all multi-empresa tables
-- ============================================
ALTER TABLE tb_empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_configuracoes_empresa ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_cursos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_turmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_aulas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_cargos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_funcionario_cargos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_professor_cursos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_turma_aulas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_sessoes ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 4. RLS Policies for tb_empresas
-- ============================================
-- View: usuários podem ver apenas sua própria empresa
CREATE POLICY rls_empresas_select ON tb_empresas
  FOR SELECT
  USING (
    id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  );

-- Insert/Update/Delete: apenas super_admin
CREATE POLICY rls_empresas_insert ON tb_empresas
  FOR INSERT
  WITH CHECK (fn_usuario_eh_super_admin());

CREATE POLICY rls_empresas_update ON tb_empresas
  FOR UPDATE
  USING (fn_usuario_eh_super_admin())
  WITH CHECK (fn_usuario_eh_super_admin());

CREATE POLICY rls_empresas_delete ON tb_empresas
  FOR DELETE
  USING (fn_usuario_eh_super_admin());

-- ============================================
-- 5. RLS Policies for tb_configuracoes_empresa
-- ============================================
CREATE POLICY rls_config_empresa_select ON tb_configuracoes_empresa
  FOR SELECT
  USING (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  );

CREATE POLICY rls_config_empresa_insert ON tb_configuracoes_empresa
  FOR INSERT
  WITH CHECK (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  );

CREATE POLICY rls_config_empresa_update ON tb_configuracoes_empresa
  FOR UPDATE
  USING (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  )
  WITH CHECK (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  );

CREATE POLICY rls_config_empresa_delete ON tb_configuracoes_empresa
  FOR DELETE
  USING (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  );

-- ============================================
-- 6. RLS Policies for tb_usuarios
-- ============================================
CREATE POLICY rls_usuarios_select ON tb_usuarios
  FOR SELECT
  USING (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  );

CREATE POLICY rls_usuarios_insert ON tb_usuarios
  FOR INSERT
  WITH CHECK (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  );

CREATE POLICY rls_usuarios_update ON tb_usuarios
  FOR UPDATE
  USING (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  )
  WITH CHECK (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  );

CREATE POLICY rls_usuarios_delete ON tb_usuarios
  FOR DELETE
  USING (
    empresa_id = fn_usuario_empresa_id()
    OR fn_usuario_eh_super_admin()
  );

-- ============================================
-- 7. RLS Policies for tb_registros_ponto
--    RegistroPonto doesn't have empresa_id directly, but relates through usuario
-- ============================================
CREATE POLICY rls_registros_ponto_select ON tb_registros_ponto
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

CREATE POLICY rls_registros_ponto_insert ON tb_registros_ponto
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

CREATE POLICY rls_registros_ponto_update ON tb_registros_ponto
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

CREATE POLICY rls_registros_ponto_delete ON tb_registros_ponto
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

-- ============================================
-- 8. RLS Policies for tb_sessoes
-- ============================================
CREATE POLICY rls_sessoes_select ON tb_sessoes
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

CREATE POLICY rls_sessoes_insert ON tb_sessoes
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

CREATE POLICY rls_sessoes_update ON tb_sessoes
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

CREATE POLICY rls_sessoes_delete ON tb_sessoes
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM tb_usuarios u
      WHERE u.id = usuario_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

-- ============================================
-- 9. RLS Policies for tb_cursos, tb_turmas, tb_aulas
-- ============================================
CREATE POLICY rls_cursos_select ON tb_cursos
  FOR SELECT USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_cursos_insert ON tb_cursos
  FOR INSERT WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_cursos_update ON tb_cursos
  FOR UPDATE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
  WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_cursos_delete ON tb_cursos
  FOR DELETE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());

CREATE POLICY rls_turmas_select ON tb_turmas
  FOR SELECT USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_turmas_insert ON tb_turmas
  FOR INSERT WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_turmas_update ON tb_turmas
  FOR UPDATE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
  WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_turmas_delete ON tb_turmas
  FOR DELETE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());

CREATE POLICY rls_aulas_select ON tb_aulas
  FOR SELECT USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_aulas_insert ON tb_aulas
  FOR INSERT WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_aulas_update ON tb_aulas
  FOR UPDATE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
  WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_aulas_delete ON tb_aulas
  FOR DELETE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());

-- ============================================
-- 10. RLS Policies for tb_cargos, tb_funcionario_cargos
-- ============================================
CREATE POLICY rls_cargos_select ON tb_cargos
  FOR SELECT USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_cargos_insert ON tb_cargos
  FOR INSERT WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_cargos_update ON tb_cargos
  FOR UPDATE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
  WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_cargos_delete ON tb_cargos
  FOR DELETE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());

CREATE POLICY rls_funcionario_cargos_select ON tb_funcionario_cargos
  FOR SELECT USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_funcionario_cargos_insert ON tb_funcionario_cargos
  FOR INSERT WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_funcionario_cargos_update ON tb_funcionario_cargos
  FOR UPDATE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
  WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_funcionario_cargos_delete ON tb_funcionario_cargos
  FOR DELETE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());

-- ============================================
-- 11. RLS Policies for tb_professor_cursos, tb_turma_aulas
-- ============================================
CREATE POLICY rls_professor_cursos_select ON tb_professor_cursos
  FOR SELECT USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_professor_cursos_insert ON tb_professor_cursos
  FOR INSERT WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_professor_cursos_update ON tb_professor_cursos
  FOR UPDATE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
  WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_professor_cursos_delete ON tb_professor_cursos
  FOR DELETE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());

CREATE POLICY rls_turma_aulas_select ON tb_turma_aulas
  FOR SELECT USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_turma_aulas_insert ON tb_turma_aulas
  FOR INSERT WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_turma_aulas_update ON tb_turma_aulas
  FOR UPDATE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
  WITH CHECK (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());
CREATE POLICY rls_turma_aulas_delete ON tb_turma_aulas
  FOR DELETE USING (empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin());

-- ============================================
-- 12. RLS Policies for tb_historico_edicoes
--    This table relates to ponto, which relates to usuario -> empresa
-- ============================================
CREATE POLICY rls_historico_edicoes_select ON tb_historico_edicoes
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tb_registros_ponto rp
      JOIN tb_usuarios u ON u.id = rp.usuario_id
      WHERE rp.id = ponto_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

CREATE POLICY rls_historico_edicoes_insert ON tb_historico_edicoes
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tb_registros_ponto rp
      JOIN tb_usuarios u ON u.id = rp.usuario_id
      WHERE rp.id = ponto_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

CREATE POLICY rls_historico_edicoes_update ON tb_historico_edicoes
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM tb_registros_ponto rp
      JOIN tb_usuarios u ON u.id = rp.usuario_id
      WHERE rp.id = ponto_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tb_registros_ponto rp
      JOIN tb_usuarios u ON u.id = rp.usuario_id
      WHERE rp.id = ponto_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );

CREATE POLICY rls_historico_edicoes_delete ON tb_historico_edicoes
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM tb_registros_ponto rp
      JOIN tb_usuarios u ON u.id = rp.usuario_id
      WHERE rp.id = ponto_id
        AND (u.empresa_id = fn_usuario_empresa_id() OR fn_usuario_eh_super_admin())
    )
  );
