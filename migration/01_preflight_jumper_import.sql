-- Read-only preflight for jumper_import -> tenant jumper-pomerode.
-- Load the legacy dump into schema jumper_import before running this file.

SET search_path TO public, jumper_import;

SELECT 'EMPRESA_DESTINO' AS check_name, COUNT(*) AS total,
  CASE WHEN COUNT(*) = 1 THEN 'OK' ELSE 'BLOCKER: expected exactly one tenant' END AS resultado
FROM public.tb_empresas WHERE slug = 'jumper-pomerode';

SELECT 'DOCUMENTOS_LEGAIS' AS check_name, tipo, versao, id, ativo
FROM public.tb_documentos_legais
WHERE tipo IN ('terms', 'privacy') AND ativo = true
ORDER BY tipo, versao DESC;

SELECT 'USUARIOS_ORIGEM' AS check_name, tipo, COUNT(*) AS total,
  COUNT(*) FILTER (WHERE deleted_at IS NOT NULL) AS soft_deleted
FROM jumper_import.tb_usuarios GROUP BY tipo ORDER BY tipo;

SELECT 'EMAIL_CONFLICTOS' AS check_name, j.id AS source_id, j.email,
  d.id AS destination_id, d.nome_completo AS destination_name
FROM jumper_import.tb_usuarios j
JOIN public.tb_usuarios d ON lower(d.email) = lower(j.email)
WHERE j.deleted_at IS NULL;

SELECT 'CPF_CONFLICTOS' AS check_name, j.id AS source_id, j.cpf,
  d.id AS destination_id, d.nome_completo AS destination_name
FROM jumper_import.tb_usuarios j
JOIN public.tb_usuarios d ON d.cpf = j.cpf
WHERE j.deleted_at IS NULL;

SELECT 'UUID_CONFLICTOS_USUARIO' AS check_name, j.id, j.email
FROM jumper_import.tb_usuarios j JOIN public.tb_usuarios d ON d.id = j.id;

SELECT 'PONTO_CONFLICTOS' AS check_name, j.usuario_id, j.data_registro
FROM jumper_import.tb_registros_ponto j
JOIN public.tb_registros_ponto d ON d.usuario_id = j.usuario_id AND d.data_registro = j.data_registro;

SELECT 'HISTORICO_REFERENCIAS_INVALIDAS' AS check_name, COUNT(*) AS total
FROM jumper_import.tb_historico_edicoes h
WHERE NOT EXISTS (SELECT 1 FROM jumper_import.tb_registros_ponto p WHERE p.id = h.ponto_id)
   OR NOT EXISTS (SELECT 1 FROM jumper_import.tb_usuarios u WHERE u.id = h.editor_id);

SELECT 'REGISTROS_DOMINGO' AS check_name, COUNT(*) AS total
FROM jumper_import.tb_registros_ponto WHERE EXTRACT(DOW FROM data_registro) = 0;

SELECT 'SABADOS_COM_QUATRO_MARCACOES' AS check_name, COUNT(*) AS total
FROM jumper_import.tb_registros_ponto
WHERE EXTRACT(DOW FROM data_registro) = 6
  AND hora_entrada IS NOT NULL AND saida_almoco IS NOT NULL
  AND retorno_almoco IS NOT NULL AND hora_saida IS NOT NULL;
