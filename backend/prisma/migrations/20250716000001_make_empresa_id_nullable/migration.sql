-- ============================================
-- MIG-01: make_empresa_id_nullable
-- Torna empresa_id nullable em tb_usuarios para
-- que super_admin não tenha vínculo com nenhuma empresa
-- ============================================

-- 1. Remover NOT NULL de empresa_id
ALTER TABLE tb_usuarios ALTER COLUMN empresa_id DROP NOT NULL;

-- 2. Migrar super_admin(es) existente(s) para empresa_id = NULL
UPDATE tb_usuarios
SET empresa_id = NULL
WHERE tipo = 'super_admin'::tp_usuario
  AND empresa_id IS NOT NULL;
