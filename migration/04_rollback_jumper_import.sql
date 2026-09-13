-- Emergency rollback AFTER a committed import.
-- Prefer ROLLBACK while 02 is still open. For a committed import, paste ONLY
-- IDs confirmed as imported in the saved 03 review output; never guess IDs.

BEGIN;

CREATE TEMP TABLE rollback_ids (usuario_id UUID PRIMARY KEY) ON COMMIT DROP;
-- INSERT INTO rollback_ids (usuario_id) VALUES
--   ('00000000-0000-0000-0000-000000000000');

DELETE FROM tb_consentimentos
WHERE usuario_id IN (SELECT usuario_id FROM rollback_ids)
  AND origem = 'admin_import';

DELETE FROM tb_funcionario_cargos
WHERE funcionario_id IN (SELECT usuario_id FROM rollback_ids);

DELETE FROM tb_historico_edicoes
WHERE ponto_id IN (
  SELECT id FROM tb_registros_ponto WHERE usuario_id IN (SELECT usuario_id FROM rollback_ids)
);

DELETE FROM tb_registros_ponto
WHERE usuario_id IN (SELECT usuario_id FROM rollback_ids);

DELETE FROM tb_usuarios
WHERE id IN (SELECT usuario_id FROM rollback_ids)
  AND empresa_id = (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode');

SELECT COUNT(*) AS usuarios_restantes
FROM tb_usuarios WHERE id IN (SELECT usuario_id FROM rollback_ids);

-- Verify usuarios_restantes = 0 before committing.
COMMIT;
