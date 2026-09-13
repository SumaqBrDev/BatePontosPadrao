-- Run in the SAME open transaction/session as 02_import_jumper_data.sql.
-- Review every result before issuing COMMIT; issue ROLLBACK for anomalies.

SET search_path TO public, jumper_import;

SELECT 'RESUMO' AS section, entity_type, action, COUNT(*) AS total
FROM migration_jumper_batch GROUP BY entity_type, action ORDER BY entity_type, action;

SELECT 'USUARIOS_SKIPPED' AS section, source_id, dest_id, notes
FROM migration_jumper_batch WHERE entity_type = 'usuario' AND action = 'skipped' ORDER BY source_id;

SELECT 'PONTOS_IMPORTADOS' AS section, p.status, COUNT(*) AS total,
  COUNT(*) FILTER (WHERE p.total_trabalhado IS NULL AND p.hora_entrada IS NOT NULL AND p.hora_saida IS NOT NULL) AS without_total
FROM tb_registros_ponto p
JOIN migration_jumper_batch b ON b.dest_id = p.usuario_id
WHERE b.entity_type = 'usuario' AND b.action = 'imported'
GROUP BY p.status ORDER BY p.status;

SELECT 'SABADOS_QUATRO_MARCACOES' AS section, COUNT(*) AS total,
  'Review against sabado_simplificado for jumper-pomerode' AS note
FROM tb_registros_ponto p
JOIN migration_jumper_batch b ON b.dest_id = p.usuario_id
WHERE b.entity_type = 'usuario' AND b.action = 'imported'
  AND EXTRACT(DOW FROM p.data_registro) = 6
  AND p.saida_almoco IS NOT NULL AND p.retorno_almoco IS NOT NULL;

SELECT 'CONSENTIMENTOS' AS section, c.finalidade, c.origem, COUNT(*) AS total
FROM tb_consentimentos c
JOIN migration_jumper_batch b ON b.dest_id = c.usuario_id
WHERE b.entity_type = 'usuario' AND b.action = 'imported'
GROUP BY c.finalidade, c.origem ORDER BY c.finalidade;

SELECT 'CARGOS_ATIVOS' AS section, c.nome, COUNT(*) AS total
FROM tb_funcionario_cargos fc
JOIN tb_cargos c ON c.id = fc.cargo_id
JOIN migration_jumper_batch b ON b.dest_id = fc.funcionario_id
WHERE b.entity_type = 'usuario' AND b.action = 'imported' AND fc.ativo = true
GROUP BY c.nome;

SELECT 'HISTORICO_OMITIDO' AS section, COUNT(*) AS total
FROM jumper_import.tb_historico_edicoes h
WHERE NOT EXISTS (SELECT 1 FROM tb_historico_edicoes d WHERE d.id = h.id);

SELECT 'ACAO_REQUERIDA' AS section,
  'COMMIT only if counts and skipped records are expected; otherwise ROLLBACK.' AS instruction;
