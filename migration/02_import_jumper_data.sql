-- Import jumper_import into the existing jumper-pomerode tenant.
-- Run 01_preflight_jumper_import.sql first. This script intentionally leaves
-- the transaction open: run 03_post_import_review.sql in this SAME psql session,
-- then choose COMMIT or ROLLBACK manually.

-- Ensure destination tables resolve in public and jumper_import tables are
-- accessed with their explicit schema prefix (already done throughout the script).
SET search_path TO public, jumper_import;

BEGIN;

CREATE TEMP TABLE migration_jumper_batch (
  entity_type TEXT NOT NULL,
  source_id UUID NOT NULL,
  dest_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('imported', 'skipped')),
  notes TEXT,
  PRIMARY KEY (entity_type, source_id)
) ON COMMIT DROP;

DO $$
BEGIN
  IF (SELECT COUNT(*) FROM tb_empresas WHERE slug = 'jumper-pomerode') <> 1 THEN
    RAISE EXCEPTION 'ABORT: expected exactly one empresa with slug jumper-pomerode';
  END IF;
  IF (SELECT COUNT(*) FROM tb_documentos_legais WHERE ativo = true AND tipo IN ('terms', 'privacy')) <> 2 THEN
    RAISE EXCEPTION 'ABORT: active terms and privacy documents are required';
  END IF;
END $$;

-- Ensure the tenant default cargo exists without relying on a missing unique constraint.
INSERT INTO tb_cargos (empresa_id, nome, descricao, is_protegido, criado_em, atualizado_em)
SELECT e.id, 'Colaborador', 'Cargo padrão para colaboradores importados do sistema legado', false, NOW(), NOW()
FROM tb_empresas e
WHERE e.slug = 'jumper-pomerode'
  AND NOT EXISTS (
    SELECT 1 FROM tb_cargos c WHERE c.empresa_id = e.id AND c.nome = 'Colaborador'
  );

-- Record source users that cannot be inserted unchanged.
INSERT INTO migration_jumper_batch (entity_type, source_id, dest_id, action, notes)
SELECT 'usuario', j.id, d.id, 'skipped', 'UUID already exists: ' || d.email
FROM jumper_import.tb_usuarios j JOIN tb_usuarios d ON d.id = j.id
WHERE j.deleted_at IS NULL;

INSERT INTO migration_jumper_batch (entity_type, source_id, dest_id, action, notes)
SELECT 'usuario', j.id, d.id, 'skipped', 'Email already exists: ' || j.email
FROM jumper_import.tb_usuarios j JOIN tb_usuarios d ON lower(d.email) = lower(j.email)
WHERE j.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM migration_jumper_batch b WHERE b.entity_type = 'usuario' AND b.source_id = j.id);

INSERT INTO migration_jumper_batch (entity_type, source_id, dest_id, action, notes)
SELECT 'usuario', j.id, d.id, 'skipped', 'CPF already exists: ' || j.cpf
FROM jumper_import.tb_usuarios j JOIN tb_usuarios d ON d.cpf = j.cpf
WHERE j.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM migration_jumper_batch b WHERE b.entity_type = 'usuario' AND b.source_id = j.id);

INSERT INTO tb_usuarios (
  id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
  trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado
)
SELECT j.id, e.id, j.nome_completo, j.cpf, lower(j.email), j.senha_hash,
  CASE WHEN j.tipo = 'administrador' THEN 'administrador'::tp_usuario ELSE 'colaborador'::tp_usuario END,
  j.ativo, j.trocar_senha, j.criado_em, j.atualizado_em, j.deleted_at, NULL, false
FROM jumper_import.tb_usuarios j
CROSS JOIN (SELECT id FROM tb_empresas WHERE slug = 'jumper-pomerode') e
WHERE j.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM migration_jumper_batch b WHERE b.entity_type = 'usuario' AND b.source_id = j.id)
ON CONFLICT DO NOTHING;

INSERT INTO migration_jumper_batch (entity_type, source_id, dest_id, action, notes)
SELECT 'usuario', j.id, j.id, 'imported', j.tipo || ' — ' || j.email
FROM jumper_import.tb_usuarios j
JOIN tb_usuarios u ON u.id = j.id
WHERE j.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM migration_jumper_batch b WHERE b.entity_type = 'usuario' AND b.source_id = j.id);

INSERT INTO tb_funcionario_cargos (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao)
SELECT e.id, b.dest_id, c.id, true, NOW()
FROM migration_jumper_batch b
JOIN tb_usuarios u ON u.id = b.dest_id AND u.tipo = 'colaborador'
JOIN tb_empresas e ON e.slug = 'jumper-pomerode'
JOIN tb_cargos c ON c.empresa_id = e.id AND c.nome = 'Colaborador'
WHERE b.entity_type = 'usuario' AND b.action = 'imported'
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos fc
    WHERE fc.empresa_id = e.id AND fc.funcionario_id = b.dest_id AND fc.cargo_id = c.id AND fc.ativo = true
  );

INSERT INTO tb_registros_ponto (
  id, usuario_id, data_registro, hora_entrada, saida_almoco, retorno_almoco,
  hora_saida, total_trabalhado, tempo_almoco, status, editado, faltou, feriado
)
SELECT p.id, p.usuario_id, p.data_registro, p.hora_entrada, p.saida_almoco, p.retorno_almoco,
  p.hora_saida, p.total_trabalhado, p.tempo_almoco, p.status, p.editado, false, false
FROM jumper_import.tb_registros_ponto p
JOIN migration_jumper_batch b ON b.source_id = p.usuario_id AND b.entity_type = 'usuario' AND b.action = 'imported'
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_historico_edicoes (
  id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao
)
SELECT h.id, h.ponto_id, h.editor_id, h.snapshot_anterior, h.snapshot_novo, h.justificativa, h.data_edicao
FROM jumper_import.tb_historico_edicoes h
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = h.ponto_id)
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = h.editor_id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_consentimentos (
  id, usuario_id, documento_id, finalidade, "baseLegal", concedido,
  concedido_em, origem, locale, criado_em
)
SELECT gen_random_uuid(), b.dest_id, d.id, x.finalidade, x.base_legal, true,
  NOW(), 'admin_import', 'pt-BR', NOW()
FROM migration_jumper_batch b
CROSS JOIN (
  SELECT 'terms'::text AS tipo, 'service'::text AS finalidade, 'execucao_contrato'::text AS base_legal
  UNION ALL SELECT 'privacy', 'service_privacy', 'legitimo_interesse'
) x
JOIN LATERAL (
  SELECT id FROM tb_documentos_legais
  WHERE tipo = x.tipo AND ativo = true ORDER BY versao DESC LIMIT 1
) d ON true
WHERE b.entity_type = 'usuario' AND b.action = 'imported'
  AND NOT EXISTS (
    SELECT 1 FROM tb_consentimentos c
    WHERE c.usuario_id = b.dest_id AND c.finalidade = x.finalidade AND c.concedido = true
  );

-- Do not commit here. Execute 03_post_import_review.sql in this connection.
