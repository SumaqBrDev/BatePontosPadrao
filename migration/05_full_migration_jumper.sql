-- ============================================================
-- MIGRACAO JUMPER -> BatePontosPadrao  (tenant: jumper-pomerode)
-- Usuarios: 12  Pontos: 159  Historicos: 90
-- Usuarios con conflicto (id/cpf/email) son SKIPPED automaticamente.
-- ============================================================

SET search_path TO public;
BEGIN;

-- 1. Cargo default Colaborador
INSERT INTO tb_cargos (empresa_id, nome, descricao, is_protegido, criado_em, atualizado_em)
SELECT e.id, 'Colaborador', 'Cargo padrao importado', false, NOW(), NOW()
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND NOT EXISTS (
    SELECT 1 FROM tb_cargos c WHERE c.empresa_id = e.id AND c.nome = 'Colaborador'
  );

-- 2. Usuarios (skip automatico por id, cpf ou email duplicado)
INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  '37f5b8e6-4e11-4d1e-9c73-15782ab86193', e.id,
  'Administrador', '00000000000',
  lower('admin@escola.com.br'),
  '$2a$12$sPIhSEpiPOmFAlMeiEybEe47G14p.X.bkuN8Ap2PkFPwRAus58tky',
  'administrador'::tp_usuario,
  TRUE, FALSE,
  '2026-07-01T13:40:35.660000+00:00', '2026-07-01T13:40:35.660000+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = '37f5b8e6-4e11-4d1e-9c73-15782ab86193')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '00000000000')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('admin@escola.com.br'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', e.id,
  'José Antonio Roca Hernandez', '12237082170',
  lower('jumper.pomerode.professor@gmail.com'),
  '$2a$12$jLTFjZ8tvDw.DIpG7LKhv.Cy9ynfKxQdM97wcyBHU0PK1ajsdVNBi',
  'colaborador'::tp_usuario,
  TRUE, TRUE,
  '2026-07-01T14:37:39.766000+00:00', '2026-07-01T14:37:39.766000+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '12237082170')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('jumper.pomerode.professor@gmail.com'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', e.id,
  'Guiselle Katherine Gani Santos ', '01775735621',
  lower('jumper.pomerode.orientacao01@gmail.com'),
  '$2a$12$sx/6iYn9dHRqKV3nb5uKvOPFRSZ2./PI6O1buLUNCfI3Xm72J2uOa',
  'colaborador'::tp_usuario,
  FALSE, TRUE,
  '2026-07-01T14:50:38.009000+00:00', '2026-08-12T05:18:31.631000+00:00',
  '2026-08-12T05:18:31.630000+00:00', NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '01775735621')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('jumper.pomerode.orientacao01@gmail.com'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  '61c06263-9bc6-4639-a5a4-4ad8653860fa', e.id,
  'Joellen La Torre Vargas', '71925814106',
  lower('jumper.pomerode.ingles@gmail.com'),
  '$2a$12$c/1gp5BdpXGSheHVTxCzFert6Ztr4/XcMqI/NMOAZzCbBr8Ov78YC',
  'colaborador'::tp_usuario,
  TRUE, TRUE,
  '2026-07-01T21:09:01.572000+00:00', '2026-07-01T21:09:01.572000+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = '61c06263-9bc6-4639-a5a4-4ad8653860fa')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '71925814106')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('jumper.pomerode.ingles@gmail.com'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  '87433858-d6aa-4bad-b7ea-059908268284', e.id,
  'Teofanes Gaedke', '58437843987',
  lower('teo.gaedke@hotmail.com'),
  '$2a$12$CUQ26b8NF4znPapYbSOoKeyDXWb3tRJax94CKIMVda2IVzjLji98K',
  'colaborador'::tp_usuario,
  FALSE, TRUE,
  '2026-07-01T21:29:02.684000+00:00', '2026-07-01T21:33:23.294000+00:00',
  '2026-07-01T21:33:23.293000+00:00', NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = '87433858-d6aa-4bad-b7ea-059908268284')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '58437843987')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('teo.gaedke@hotmail.com'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  '8df32e22-75c0-402f-bd77-8ebf53bd86fb', e.id,
  'Jeci James Amorim', '89167660959',
  lower('jecijames@gmail.com'),
  '$2a$12$rHxPnP.2RoDnZ3wXkAdcqeffJ1fmDG2KZZx1i8m2/Ti1twpQMjnYu',
  'colaborador'::tp_usuario,
  TRUE, TRUE,
  '2026-07-01T21:31:20.983000+00:00', '2026-08-14T12:26:02.051000+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = '8df32e22-75c0-402f-bd77-8ebf53bd86fb')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '89167660959')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('jecijames@gmail.com'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  '346810d7-d110-46a9-b38b-32efb9121ba0', e.id,
  'Teofanes Gaedke', '58437843987',
  lower('teo.gaedke@hotmail.com'),
  '$2a$12$593MfreN1PcTDnAMe88hSOn6QECYG.JUGyqKGC4QhKlcxv.JXMfua',
  'colaborador'::tp_usuario,
  TRUE, TRUE,
  '2026-07-01T21:33:55.666000+00:00', '2026-07-01T21:33:55.666000+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = '346810d7-d110-46a9-b38b-32efb9121ba0')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '58437843987')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('teo.gaedke@hotmail.com'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  'a0639d4e-e341-4dd8-a406-5d209e17de60', e.id,
  'Maria Luisa Lehmann Marcolino de Sousa', '14450154630',
  lower('marialuisamarcolinosousa@gmail.com'),
  '$2a$12$zJ.mJ6EU2KuE7LOfemrovuUCJOHscX9UttldwAaBPcgUTaO5WqZ8i',
  'colaborador'::tp_usuario,
  TRUE, TRUE,
  '2026-07-29T14:15:49.289000+00:00', '2026-07-30T11:37:57.811000+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '14450154630')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('marialuisamarcolinosousa@gmail.com'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  '6edafd11-9102-4bf8-9426-99fdaf220165', e.id,
  'Enzo Gabriel Heinz Erdmann', '09733347973',
  lower('enzogheinz@gmail.com'),
  '$2a$12$68GwsAnMsr1G3P64wvJ98Ow9thEC5MImfALY831OqzvzaDdSCFHQy',
  'colaborador'::tp_usuario,
  TRUE, TRUE,
  '2026-07-29T14:17:56.791000+00:00', '2026-08-01T19:54:59+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = '6edafd11-9102-4bf8-9426-99fdaf220165')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '09733347973')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('enzogheinz@gmail.com'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  '204fa676-0798-417c-aaed-a04847caf0e4', e.id,
  'Ricardo Moreira de Souza', '70930546768',
  lower('ricmsouza@uenf.br'),
  '$2a$12$Oao.PP5wxPLnhg6HDEiukec6loHtk81ott97afnXeZEhQV.Aqedcy',
  'colaborador'::tp_usuario,
  TRUE, TRUE,
  '2026-08-11T17:47:26.896000+00:00', '2026-08-11T17:47:26.896000+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = '204fa676-0798-417c-aaed-a04847caf0e4')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '70930546768')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('ricmsouza@uenf.br'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  '417c85cb-0c1f-4fe1-9379-8a7c290998e4', e.id,
  'Kethleen Biller do Nascimento', '48034620890',
  lower('kethyb2000@gmail.com'),
  '$2a$12$t87wrhulM4yKJmahnOAQpOQmhLm8QbuBXhnZt8gU549vycBl/FK8.',
  'colaborador'::tp_usuario,
  TRUE, TRUE,
  '2026-08-25T20:01:01.475000+00:00', '2026-08-25T20:01:01.475000+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '48034620890')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('kethyb2000@gmail.com'));

INSERT INTO tb_usuarios
  (id, empresa_id, nome_completo, cpf, email, senha_hash, tipo, ativo,
   trocar_senha, criado_em, atualizado_em, deleted_at, telefone, inhabilitado)
SELECT
  'de756648-661f-4f68-8e48-a084ba4981eb', e.id,
  'Rafael Ferreira', '07557219937',
  lower('rafaelbaderna@gmail.com'),
  '$2a$12$boVDOExDNUo2/XVR8aY17eGAI6AZV83ZC94F/G/8IWkMgipt5CAgy',
  'colaborador'::tp_usuario,
  TRUE, TRUE,
  '2026-08-25T21:37:30.403000+00:00', '2026-08-25T21:37:30.403000+00:00',
  NULL, NULL, FALSE
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  -- skip se id, cpf ou email ja existe em qualquer empresa
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.id    = 'de756648-661f-4f68-8e48-a084ba4981eb')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE x.cpf   = '07557219937')
  AND NOT EXISTS (SELECT 1 FROM tb_usuarios x WHERE lower(x.email) = lower('rafaelbaderna@gmail.com'));

-- 3. Atribuir cargo Colaborador a todos os colaboradores importados
INSERT INTO tb_funcionario_cargos (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao)
SELECT e.id, u.id, c.id, TRUE, NOW()
FROM tb_usuarios u
JOIN tb_empresas e ON e.slug = 'jumper-pomerode' AND u.empresa_id = e.id
JOIN tb_cargos c ON c.empresa_id = e.id AND c.nome = 'Colaborador'
WHERE u.tipo = 'colaborador'
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos fc
    WHERE fc.empresa_id = e.id AND fc.funcionario_id = u.id AND fc.cargo_id = c.id
  );

-- 4. Registros de ponto (solo de usuarios que fueron importados o ya existian)
INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '74c57092-65bb-407c-b438-bacfc4b6c463', '02147346-b089-4ad8-bfee-cd0b0236fc9c', '2026-07-01',
  '12:00:00+00', '15:00:00+00',
  '16:00:00+00', '21:00:00+00',
  '08:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '2eb5afe0-00ad-408b-aef7-12ac387c4de3', '02147346-b089-4ad8-bfee-cd0b0236fc9c', '2026-07-02',
  '11:00:00+00', '15:00:00+00',
  '16:00:00+00', '21:00:00+00',
  '09:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'dcd5713c-0604-4f4a-b322-d2bd6bad4096', '02147346-b089-4ad8-bfee-cd0b0236fc9c', '2026-07-30',
  '11:30:09+00', NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c0b88539-befb-49c8-bbde-b96b36ca2434', '02147346-b089-4ad8-bfee-cd0b0236fc9c', '2026-08-03',
  '11:59:23+00', NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'b0ecc287-ee32-42eb-991b-796cf6113adc', '204fa676-0798-417c-aaed-a04847caf0e4', '2026-08-03',
  '21:00:00+00', NULL,
  NULL, '23:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'a53d73c4-f6ee-4da4-9fa6-6123e8ee25fc', '204fa676-0798-417c-aaed-a04847caf0e4', '2026-08-10',
  '21:00:00+00', NULL,
  NULL, '23:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c7ddd196-2535-438e-b9db-897f229cc546', '204fa676-0798-417c-aaed-a04847caf0e4', '2026-08-11',
  '17:58:07+00', '18:00:16+00',
  '18:00:21+00', '18:00:24+00',
  '00:02:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'db0d4621-6946-49c0-b487-d49994ebd180', '204fa676-0798-417c-aaed-a04847caf0e4', '2026-08-17',
  '21:00:44+00', '23:03:09+00',
  '23:03:15+00', '23:03:26+00',
  '02:03:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '4f792f7c-4633-40be-859f-d2d6c9dd2419', '204fa676-0798-417c-aaed-a04847caf0e4', '2026-08-24',
  '21:03:00+00', NULL,
  NULL, '23:00:00+00',
  '01:57:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e28a57a9-34d1-485c-95f5-0c445e30429d', '204fa676-0798-417c-aaed-a04847caf0e4', '2026-08-31',
  '21:06:27+00', '23:02:22+00',
  '23:02:27+00', '23:02:34+00',
  '01:56:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '9523010b-1644-4cd5-b3c2-bf7fb1566cdc', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-01',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '8ee15d95-fac2-4b77-8b7c-5d6645dd96e6', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-03',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '1ecdec99-1285-475b-84f3-4728abcab1a4', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-04',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '6ebce4a5-a847-42ca-a215-db7b651f61b7', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-05',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'cefe5b2d-58bc-4f48-983d-cba3b3ae1937', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-06',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '81369708-6bf7-402c-9bb0-0ca6a7ff72ea', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-07',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '9adc7cda-6c1e-4d28-8749-c021f43311b7', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-08',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '4cd33413-2952-464d-80b0-bb52b8431999', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-10',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '9d9d9d1c-ebc4-42ec-9034-eccd9ff9134e', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-11',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '52a1a392-1045-4e0c-bbc7-3b47d5b87f1b', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-12',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '9cb8ece8-37ba-4580-8a00-bafb61d27a43', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-13',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '301aa004-214e-4404-bfc6-2b4f08d42195', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-14',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '939edb89-19f4-4aca-bfb7-65b2be809a77', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-15',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'fea424e0-3d00-4100-ac0c-b38711eb3e7e', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-17',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'dfa9f7bb-f6b9-4853-9d91-f77064969093', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-18',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c1f492a3-e238-457f-a636-964330b277ef', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-19',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '0b0e62d4-f4ad-45a2-9577-362245cddbd7', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-20',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c4c68e90-1066-4165-b33c-f504f500520c', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-21',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '6544341f-b3ed-4e44-b26c-09c6f4e4a95f', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-22',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '644b8db0-742c-4aaa-a55c-c327f940414d', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-24',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c1803944-e4c1-4bcd-96a0-c3c14b47127a', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-25',
  '16:00:00+00', NULL,
  NULL, '20:00:00+00',
  '04:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'f33049aa-dc7b-44f4-ab0e-56c51b41a6f0', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-26',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '0030cf3d-225d-426b-8cfe-4f2c5d64a229', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-27',
  '16:00:00+00', NULL,
  NULL, '21:30:00+00',
  '05:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '23c4ffdb-1e11-49f8-9c1d-f1921a75ab6f', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-28',
  '16:00:00+00', NULL,
  NULL, '22:25:00+00',
  '06:25:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '4b23f864-8436-406c-baf7-8f1b0dc7b164', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-29',
  '10:40:00+00', NULL,
  NULL, '15:00:00+00',
  '04:20:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'd8c40363-8e71-4928-8d1a-4c41286b46f9', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-08-31',
  '16:00:00+00', NULL,
  NULL, '23:00:00+00',
  '07:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '70e343eb-2016-4735-8a67-852f719fb1f3', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-09-01',
  '16:00:00+00', NULL,
  NULL, '23:00:00+00',
  '07:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'adc69888-a353-479b-a63b-2e5a373f7a20', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-09-02',
  '16:00:00+00', NULL,
  NULL, '22:30:00+00',
  '06:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'b4d59cea-4943-4198-bd0c-175af3199784', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-09-03',
  '16:00:00+00', NULL,
  NULL, '22:20:00+00',
  '06:20:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '8090ddc6-f088-405e-81e5-edba23d139e9', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-09-04',
  '16:00:00+00', NULL,
  NULL, '22:20:00+00',
  '06:20:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'fed680bf-1298-4178-80df-e41bf13f0dd5', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-09-08',
  '14:35:00+00', NULL,
  NULL, '22:25:00+00',
  '07:50:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '1d6ffe31-ee2b-4204-bb7c-63aaf3c99d1c', '417c85cb-0c1f-4fe1-9379-8a7c290998e4', '2026-09-09',
  '14:26:43+00', NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '10ee276c-5e28-4ff1-ae93-fd02667534ec', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-08',
  '12:00:00+00', NULL,
  NULL, '14:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '82e3a1dc-c153-4143-9334-1c7900e03675', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-09',
  '12:00:00+00', NULL,
  NULL, '14:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '36eaec77-ac62-4354-a295-13ce5ac2cc01', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-10',
  '12:00:00+00', NULL,
  NULL, '14:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'ebcddf62-c75a-4968-b4be-348eed3c4edf', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-13',
  '12:00:00+00', NULL,
  NULL, '14:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '5cd813d7-593d-4dd0-a42a-86c09f2fb526', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-14',
  '12:00:00+00', NULL,
  NULL, '13:00:00+00',
  '01:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'd19351a2-89f0-4a31-a43b-d06a435da145', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-15',
  '12:00:00+00', NULL,
  NULL, '14:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '6934ded7-88d9-40b6-883a-b82a88842165', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-16',
  '12:00:00+00', NULL,
  NULL, '14:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '94ba87de-03d1-4982-98e6-9ca76cdb3e91', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-17',
  '12:00:00+00', NULL,
  NULL, '14:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '86a50483-e2cb-48ae-8c9f-80c328283d2f', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-20',
  '12:00:00+00', NULL,
  NULL, '15:00:00+00',
  '03:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '779b6c32-f133-4ac3-a556-a4520fb6e770', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-21',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e1db34a9-9163-44fa-96fc-945ff9590835', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-22',
  '11:00:00+00', NULL,
  NULL, '15:00:00+00',
  '04:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '3a1a6ddf-e0dd-4051-ade9-04b85d254cba', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-23',
  '11:00:00+00', '15:00:00+00',
  '16:00:00+00', '21:00:00+00',
  '09:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '1a54e93a-6cf3-4bca-976f-5af1cd38c047', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-24',
  '11:00:00+00', '15:00:00+00',
  '16:00:00+00', '21:00:00+00',
  '09:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '5ab3dc73-922f-47f0-b426-eb2362f9f7a0', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-27',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'ef4b8247-b07e-47ce-9fc8-fd0a8528914c', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-28',
  '15:30:00+00', NULL,
  NULL, '21:00:00+00',
  '05:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '2b23a148-29b2-4295-a551-130430ad1852', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-29',
  '11:00:00+00', '16:00:00+00',
  '17:00:00+00', '21:00:00+00',
  '09:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e2d7abdb-b313-4db3-869b-d9a0f9c27741', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-30',
  '11:00:00+00', '16:00:00+00',
  '16:50:00+00', '21:00:00+00',
  '09:10:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '401faeb1-ad4e-4eeb-b600-20960d916e67', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-07-31',
  '10:57:32+00', '15:00:35+00',
  '15:54:47+00', '21:09:02+00',
  '09:18:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'd3d6ce00-49dc-4365-bd10-93ccc15bdda1', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-03',
  '11:45:11+00', '14:11:46+00',
  '14:11:52+00', '14:11:58+00',
  '02:26:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'db857878-c24e-451c-b98a-e936ad79dfc6', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-04',
  '11:48:10+00', '14:10:59+00',
  '14:11:03+00', '14:11:07+00',
  '02:22:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '1d2cfee3-00ac-4800-99f6-8647bd47acf2', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-05',
  '11:47:00+00', NULL,
  NULL, '14:20:00+00',
  '02:33:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '7cd76461-2b4f-4064-9b05-f623386741f4', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-06',
  '12:14:53+00', '14:05:00+00',
  '14:05:05+00', '14:05:07+00',
  '01:51:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '3cf9b215-4459-4512-a10c-0103b6c8c5cb', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-07',
  '12:00:00+00', NULL,
  NULL, '14:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '324c7fd8-6992-4532-9837-22c67fbe8672', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-08',
  '12:09:04+00', NULL,
  NULL, '15:13:26+00',
  '03:04:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '0d2708df-b5fa-4e37-ad03-d2f5e4dce825', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-10',
  '12:01:47+00', '14:17:06+00',
  '14:17:09+00', '14:17:30+00',
  '02:16:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'ad933e00-8e65-4e93-aacc-4c8f84893854', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-11',
  '11:51:58+00', '14:10:29+00',
  '14:10:43+00', '14:10:47+00',
  '02:19:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '0588842a-cc91-463a-8c30-810594957fb3', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-12',
  '11:47:05+00', '14:08:59+00',
  '14:09:02+00', '14:09:18+00',
  '02:21:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'f3176bda-be9b-4247-badd-2cacadba1321', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-13',
  '11:46:00+00', '13:58:51+00',
  '13:58:54+00', '14:00:19+00',
  '02:14:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '0714e642-4a79-4fa8-909a-48e8412ed701', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-14',
  '11:52:58+00', '14:08:31+00',
  '14:08:38+00', '14:08:40+00',
  '02:16:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e01d4929-3b7b-4603-aad1-f81e00ddad8d', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-15',
  '12:08:33+00', NULL,
  NULL, '15:12:05+00',
  '03:04:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '050f9fdb-f0ea-4bf9-8a9e-2766fcc889f9', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-17',
  '11:48:33+00', '14:06:45+00',
  '14:06:49+00', '14:10:08+00',
  '02:22:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c0cbf72e-695e-474b-b959-bcf93bfd90d8', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-18',
  '11:47:33+00', '14:07:12+00',
  '14:07:16+00', '14:07:18+00',
  '02:20:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'dc0a0721-6795-4fff-aefa-891b8075f889', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-19',
  '11:42:53+00', '14:04:15+00',
  '14:04:32+00', '14:04:37+00',
  '02:22:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'aa2fcc34-5ec9-4387-b49a-a1c1a04c069a', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-20',
  '11:54:37+00', '14:26:33+00',
  '14:26:36+00', '14:26:39+00',
  '02:32:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '92e452b8-7b05-4507-abbb-717bc83f3f44', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-21',
  '11:48:00+00', NULL,
  NULL, '14:10:00+00',
  '02:22:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'b98518c4-ab0e-4a07-9c93-367170cb667f', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-22',
  '12:09:35+00', NULL,
  NULL, '15:08:12+00',
  '02:59:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '81539d3c-b8ae-48a3-a13d-679d9a02a8e6', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-24',
  '11:47:52+00', '13:40:24+00',
  '13:40:26+00', '14:02:48+00',
  '02:15:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e712069c-b20e-4e80-a6b0-cc66f2db332a', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-25',
  '12:01:25+00', '14:01:48+00',
  '14:01:53+00', '14:02:01+00',
  '02:01:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '9a2ed195-cdd6-4924-ae98-70cc5ba904cc', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-26',
  '11:44:06+00', '14:02:03+00',
  '14:02:06+00', '14:02:08+00',
  '02:18:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'b753b8fc-55f3-4e0d-9cbc-f899aae63061', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-27',
  '11:46:43+00', '14:00:46+00',
  '14:00:51+00', '14:00:53+00',
  '02:14:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'b1e39a7e-2a02-4d71-82cc-99553497bd87', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-28',
  '11:50:14+00', '14:06:57+00',
  '14:07:00+00', '14:07:15+00',
  '02:16:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'b63db33e-f364-4b48-871a-1209b8412791', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-29',
  '12:11:28+00', NULL,
  NULL, '14:58:18+00',
  '02:47:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '547136fd-0d28-4482-a8c5-fb7ac721781d', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-31',
  '11:47:56+00', '13:56:29+00',
  '13:56:31+00', '14:06:41+00',
  '02:19:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'fdfbf002-7ed4-4af8-aadb-23ea7d74dcc6', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-09-01',
  '11:49:24+00', '14:01:59+00',
  '14:02:02+00', '14:02:05+00',
  '02:12:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '3b95731d-2bd0-41df-b913-c8d3971e8b24', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-09-02',
  '11:50:06+00', '13:55:41+00',
  '13:55:43+00', '14:01:07+00',
  '02:11:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'b4db5654-4a52-4cc5-af16-2d7a109b61a0', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-09-03',
  '11:47:39+00', '14:00:48+00',
  '14:00:51+00', '14:00:52+00',
  '02:13:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '57e45ff4-aefb-40c9-856c-5b95458ce898', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-09-04',
  '11:46:44+00', '11:46:46+00',
  '11:46:48+00', '14:02:45+00',
  '02:16:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'a59ee89a-43be-4140-aa98-ffeb50696899', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-09-08',
  '11:46:39+00', '13:33:44+00',
  '13:33:47+00', '14:04:24+00',
  '02:18:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'b5a13775-dbab-4b7b-979d-b0a0cf0b7bc0', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-09-09',
  '11:45:33+00', '11:45:51+00',
  '11:45:55+00', '14:14:11+00',
  '02:29:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'fd09308d-5927-4209-bcaf-be4bc5a538dd', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-09-10',
  '11:45:00+00', NULL,
  NULL, '14:00:00+00',
  '02:15:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '1fcba46b-a10e-4812-bf1a-9ba935512b9e', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-09-11',
  '11:45:19+00', '11:45:22+00',
  '11:45:24+00', '14:03:25+00',
  '02:18:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '79a79d6c-1244-4416-9bb2-04a052e103e5', '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-09-12',
  '12:09:34+00', NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'ab5c8888-6408-49bd-908c-899f392489bd', '8df32e22-75c0-402f-bd77-8ebf53bd86fb', '2026-08-15',
  '10:56:04+00', NULL,
  NULL, '13:06:11+00',
  '02:10:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '8df32e22-75c0-402f-bd77-8ebf53bd86fb')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '38a5efe6-b329-426d-869e-8aecd16ccfe0', '8df32e22-75c0-402f-bd77-8ebf53bd86fb', '2026-08-22',
  '10:59:15+00', NULL,
  NULL, '13:03:24+00',
  '02:04:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '8df32e22-75c0-402f-bd77-8ebf53bd86fb')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'f83a4890-54c4-45d5-a35a-cb199135ae1d', '8df32e22-75c0-402f-bd77-8ebf53bd86fb', '2026-08-29',
  '11:00:00+00', NULL,
  NULL, '13:00:00+00',
  '02:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '8df32e22-75c0-402f-bd77-8ebf53bd86fb')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'aae539d6-430b-47ef-8b2f-3b92e5d1c3ae', '8df32e22-75c0-402f-bd77-8ebf53bd86fb', '2026-09-12',
  '11:00:00+00', NULL,
  NULL, '13:07:48+00',
  '02:07:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '8df32e22-75c0-402f-bd77-8ebf53bd86fb')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e21b6c7c-8e15-4546-9129-031e5ccba32d', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-11',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '15e99d1e-e2dc-4158-ac2a-ffd56f5483d5', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-13',
  '12:30:00+00', '15:00:00+00',
  '16:00:00+00', '19:30:00+00',
  '06:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '96574499-9f9d-4689-beb2-9a602e5f4aa2', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-14',
  '12:30:00+00', '14:30:00+00',
  '15:30:00+00', '20:00:00+00',
  '06:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '666185ea-21e3-4cf2-b4cf-6983d7d6d3ae', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-15',
  '12:30:00+00', '14:00:00+00',
  '15:00:00+00', '20:00:00+00',
  '06:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c80f2bb8-5ee0-48d4-ae9e-c046f02633fc', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-16',
  '12:30:00+00', '13:00:00+00',
  '14:00:00+00', '20:00:00+00',
  '06:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '6fb59e11-56dd-4141-b7cd-aa2409bb7c06', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-17',
  '12:30:00+00', '14:20:00+00',
  '15:20:00+00', '20:30:00+00',
  '07:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '373fe76d-79dc-49f9-9d28-aa04ebebb3e1', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-18',
  '11:30:00+00', NULL,
  NULL, '22:00:00+00',
  '10:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c6558ede-87a4-4834-a4df-3695ef09fc18', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-20',
  '11:00:00+00', '14:00:00+00',
  '15:00:00+00', '21:00:00+00',
  '09:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'f9deba7d-29da-4bb6-b784-4ab597faf016', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-21',
  '11:30:00+00', '15:00:00+00',
  '16:00:00+00', '21:00:00+00',
  '08:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'ad82a1c9-2b24-4170-9444-2ce630433e5e', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-22',
  '11:00:00+00', '14:00:00+00',
  '15:00:00+00', '21:00:00+00',
  '09:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e545bb03-ccda-4907-8e40-7563a2cdb7c9', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-23',
  '11:30:00+00', '14:00:00+00',
  '15:00:00+00', '21:00:00+00',
  '08:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'a3f1259c-0bcf-4817-be4e-7c59b943804a', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-24',
  '11:00:00+00', '14:10:00+00',
  '15:10:00+00', '21:00:00+00',
  '09:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '1664e61a-0f33-45c1-bf8d-0126380e67ba', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-25',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '86c0ac29-55af-4a84-83ed-3e33993cc56a', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-27',
  '11:00:00+00', '14:00:00+00',
  '15:00:00+00', '19:00:00+00',
  '07:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '3dcc4e6f-ca9d-4661-8844-2ebb9a7f4ac2', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-28',
  '11:00:00+00', '14:00:00+00',
  '15:00:00+00', '21:00:00+00',
  '09:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '5afa6f19-6634-4f69-bff8-6a293451e8d2', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-29',
  '11:00:00+00', '14:00:00+00',
  '15:00:00+00', '21:00:00+00',
  '09:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '398cb78e-d62f-4b8d-ba69-7db7ded34bec', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-30',
  '11:00:00+00', '14:15:00+00',
  '15:15:00+00', '20:00:00+00',
  '08:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'd5c0b983-b5d6-40b7-ae50-f2a5a98f31c0', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-07-31',
  '16:46:10+00', NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c8e6f76b-db69-44e9-ad95-78cf45b90244', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-01',
  '11:00:00+00', NULL,
  NULL, '15:15:00+00',
  '04:15:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '6f60fe10-5265-4c8f-a24b-25d94c79af57', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-03',
  '11:52:51+00', '16:04:53+00',
  '17:05:22+00', '19:32:26+00',
  '06:39:00', NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '31a93989-139e-4f3e-83ff-d49503be0a75', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-04',
  '11:45:00+00', '15:30:00+00',
  '16:30:00+00', '19:31:00+00',
  '06:46:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '56b8ba77-1cd8-4533-b9ee-db2066364a57', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-05',
  '11:45:00+00', '14:26:00+00',
  '15:17:00+00', '19:30:00+00',
  '06:54:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c0b9d143-73a9-4c4d-bd6f-587dcb39b9cd', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-06',
  '11:45:00+00', '15:01:00+00',
  '16:01:00+00', '20:15:00+00',
  '07:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e96f84fa-8cab-4dd4-9980-8d32b48e6ec5', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-07',
  '11:45:00+00', '14:00:00+00',
  '15:00:00+00', '19:40:00+00',
  '06:55:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '7864bdf0-b2da-4012-a405-6c44ef91cf25', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-08',
  '11:00:00+00', NULL,
  NULL, '15:05:00+00',
  '04:05:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '94b30d46-61f0-4670-be5b-73f437b4b1ad', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-10',
  '11:30:00+00', '14:00:00+00',
  '15:00:00+00', '22:15:00+00',
  '09:45:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e4c900ae-06d8-4166-9875-be61feea14af', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-11',
  '11:30:00+00', '14:00:00+00',
  '15:00:00+00', '22:40:00+00',
  '10:10:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'f0a6ed4d-eb69-4037-8683-bee8e2e0bb36', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-12',
  '11:30:00+00', '15:49:00+00',
  '16:49:00+00', '22:45:00+00',
  '10:15:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c46153a4-ae5c-45e2-b3ae-b38387f47efe', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-13',
  '11:45:00+00', '15:30:00+00',
  '18:00:00+00', '23:00:00+00',
  '08:45:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'a0fb9c34-3b0d-419c-b590-2fbb1e613566', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-14',
  '12:10:00+00', '15:10:00+00',
  '17:00:00+00', '22:45:00+00',
  '08:45:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '65070f08-a248-4e21-8904-e9a2ac75919a', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-15',
  '11:00:00+00', NULL,
  NULL, '17:00:00+00',
  '06:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '30e722b3-74a6-459e-8101-c9d7c03ffb55', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-17',
  '12:00:00+00', '14:00:00+00',
  '16:00:00+00', '21:00:00+00',
  '07:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'b55e76f1-c88d-48f5-9ba1-7fa7d215fc44', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-18',
  '11:50:00+00', '15:00:00+00',
  '16:00:00+00', '19:30:00+00',
  '06:40:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e982c6fc-f310-4bc3-9b7f-85320cc17fa8', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-19',
  '11:45:00+00', '15:00:00+00',
  '17:00:00+00', '23:15:00+00',
  '09:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '2838d1a7-eb94-4894-8f31-66917806ad2f', 'a0639d4e-e341-4dd8-a406-5d209e17de60', '2026-08-20',
  '15:40:45+00', NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'c6a20fa8-e6db-4f3f-83a5-55536c44f25e', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-01',
  '11:40:00+00', '15:00:00+00',
  '16:00:00+00', '19:30:00+00',
  '06:50:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'db658840-384d-4ac1-a73e-384a3b23787f', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-02',
  '11:45:00+00', '15:05:00+00',
  '16:10:00+00', '19:33:00+00',
  '06:43:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '85affec8-62d6-4ab7-885f-73fc41eef1a2', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-03',
  '11:45:00+00', '15:00:00+00',
  '16:00:00+00', '19:15:00+00',
  '06:30:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '53287093-1785-45cd-ae28-a0a8ef246a2e', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-04',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '5e6a4d6f-ee58-40e5-ab92-4f291a31c45d', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-05',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '0341515c-8fa2-4000-b18b-9a9e21f532ea', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-06',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'a9812745-f411-4cd3-9408-a2c4c48d2770', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-08',
  '11:45:00+00', '15:10:00+00',
  '16:20:00+00', '19:15:00+00',
  '06:20:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'd21fa572-20e3-42f5-a424-27b4ad6b39ac', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-09',
  '11:50:00+00', '15:25:00+00',
  '16:24:00+00', '19:17:00+00',
  '06:28:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'de0bd78a-a755-435e-8d4b-822eaf799f4a', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-10',
  '16:30:00+00', '17:00:00+00',
  '17:01:00+00', '19:30:00+00',
  '02:59:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '84dd9eb8-10be-447a-b825-5cdda65ff97c', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-11',
  '17:32:00+00', '18:00:00+00',
  '18:01:00+00', '21:00:00+00',
  '03:27:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '7c18efb1-d771-4d45-a01c-fe33f296316f', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-12',
  '11:40:00+00', '15:00:00+00',
  '16:00:00+00', '19:30:00+00',
  '06:50:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '2189e577-a992-4057-b0ac-504fb7acfad1', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-13',
  '11:00:00+00', NULL,
  NULL, '15:00:00+00',
  '04:00:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '72474db2-dea7-4b0b-9e23-ee18a139ee30', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-15',
  '11:52:00+00', '15:04:00+00',
  '16:22:00+00', '19:34:00+00',
  '06:24:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'e5023e55-f694-4022-a33d-44e40c5e3ee0', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-16',
  '11:42:00+00', '15:07:00+00',
  '16:33:00+00', '19:22:00+00',
  '06:14:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '94f72047-2b82-40c4-8bef-43a4482fa604', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-17',
  '12:48:00+00', '15:05:00+00',
  '16:32:00+00', '19:36:00+00',
  '05:21:00', NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '78cd45f7-716b-45b4-8a58-eb904202a740', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-18',
  '11:47:00+00', '15:00:00+00',
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, TRUE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '154a43d8-eefb-4f4e-a538-5af74ebe3c90', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-19',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '3442d488-a381-4ba6-92f0-2099b7b13c86', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-20',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'd3fc3fd5-37c5-4e4d-95ee-065639637a75', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-22',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '78b73b7c-51d5-4887-824a-cee8004434a0', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-23',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '5f2663a1-212c-461b-af6e-b0c4590ed651', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-24',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'f50ed152-c59c-4098-bdad-6d31a84fdbfe', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-25',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '9b8e9c78-c6c2-4dba-b5f2-a16763144857', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-26',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  '0c9199ab-4508-445e-90be-da98548b4fd6', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-27',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'ec2dcf5c-2b99-422b-a742-ec97c9e64b54', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-29',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

INSERT INTO tb_registros_ponto
  (id, usuario_id, data_registro, hora_entrada, saida_almoco,
   retorno_almoco, hora_saida, total_trabalhado, tempo_almoco,
   status, editado, faltou, feriado)
SELECT
  'db9c4473-25f2-496d-a075-6aa931552765', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', '2026-06-30',
  NULL, NULL,
  NULL, NULL,
  NULL, NULL,
  'incompleto'::tp_status_ponto, FALSE,
  FALSE, FALSE
WHERE EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (usuario_id, data_registro) DO NOTHING;

-- 5. Historico de edicoes (solo si ponto_id y editor_id existen)
INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'cd6d9a4d-056b-48b3-946a-1edfea10a67c', 'c6a20fa8-e6db-4f3f-83a5-55536c44f25e', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "c6a20fa8-e6db-4f3f-83a5-55536c44f25e", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-01T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "c6a20fa8-e6db-4f3f-83a5-55536c44f25e", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:30:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:40:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-01T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T14:54:08.572000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'c6a20fa8-e6db-4f3f-83a5-55536c44f25e')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '16c3207a-f9ab-48cd-9ba6-530a3d28b098', 'db658840-384d-4ac1-a73e-384a3b23787f', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "db658840-384d-4ac1-a73e-384a3b23787f", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-02T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "db658840-384d-4ac1-a73e-384a3b23787f", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:00:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:05:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-02T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:10:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T14:54:43.627000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'db658840-384d-4ac1-a73e-384a3b23787f')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '772ba142-6bf1-4418-b30f-b3b447ac705d', '7c18efb1-d771-4d45-a01c-fe33f296316f', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "7c18efb1-d771-4d45-a01c-fe33f296316f", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-12T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "7c18efb1-d771-4d45-a01c-fe33f296316f", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:30:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:40:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-12T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": null}'::jsonb,
  'AJUSTE....', '2026-07-01T14:55:19.705000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '7c18efb1-d771-4d45-a01c-fe33f296316f')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '7882ee69-418d-4e33-b92f-b222391bb6d1', '2189e577-a992-4057-b0ac-504fb7acfad1', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "2189e577-a992-4057-b0ac-504fb7acfad1", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-13T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "2189e577-a992-4057-b0ac-504fb7acfad1", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T15:00:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-13T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  'AJUSTE....', '2026-07-01T14:55:38.609000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '2189e577-a992-4057-b0ac-504fb7acfad1')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'd94ea4dc-84f8-4c38-b7c4-7a78ec810aed', '85affec8-62d6-4ab7-885f-73fc41eef1a2', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "85affec8-62d6-4ab7-885f-73fc41eef1a2", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-03T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "85affec8-62d6-4ab7-885f-73fc41eef1a2", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:15:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-03T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:36:59.908000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '85affec8-62d6-4ab7-885f-73fc41eef1a2')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'e14b7bb1-5d35-4a4e-be15-69e603baf3cc', '53287093-1785-45cd-ae28-a0a8ef246a2e', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "53287093-1785-45cd-ae28-a0a8ef246a2e", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-04T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "53287093-1785-45cd-ae28-a0a8ef246a2e", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:20:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:15:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-04T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:30:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:37:43.062000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '53287093-1785-45cd-ae28-a0a8ef246a2e')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '20c91ddf-0063-4698-a970-e530ff608e37', 'a9812745-f411-4cd3-9408-a2c4c48d2770', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "a9812745-f411-4cd3-9408-a2c4c48d2770", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-08T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "a9812745-f411-4cd3-9408-a2c4c48d2770", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:15:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:10:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-08T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:20:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:41:45.481000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'a9812745-f411-4cd3-9408-a2c4c48d2770')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '96e7d8dd-4d2f-4ba3-96ef-ad8e6dcc81fa', 'd21fa572-20e3-42f5-a424-27b4ad6b39ac', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "d21fa572-20e3-42f5-a424-27b4ad6b39ac", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-09T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "d21fa572-20e3-42f5-a424-27b4ad6b39ac", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:17:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:50:00.000Z", "saidaAlmoco": "1970-01-01T15:25:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-09T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:24:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:42:13.388000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'd21fa572-20e3-42f5-a424-27b4ad6b39ac')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '8915dc18-9590-46ae-834f-bed93aa2ef05', 'de0bd78a-a755-435e-8d4b-822eaf799f4a', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "de0bd78a-a755-435e-8d4b-822eaf799f4a", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-10T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "de0bd78a-a755-435e-8d4b-822eaf799f4a", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:30:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T16:30:00.000Z", "saidaAlmoco": "1970-01-01T17:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-10T00:00:00.000Z", "retornoAlmoco": "1970-01-01T17:01:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:43:57.990000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'de0bd78a-a755-435e-8d4b-822eaf799f4a')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '2597839f-bfe3-4074-8acd-f210a2a37144', '84dd9eb8-10be-447a-b825-5cdda65ff97c', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "84dd9eb8-10be-447a-b825-5cdda65ff97c", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-11T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "84dd9eb8-10be-447a-b825-5cdda65ff97c", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T17:32:00.000Z", "saidaAlmoco": "1970-01-01T18:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-11T00:00:00.000Z", "retornoAlmoco": "1970-01-01T18:01:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:44:59.055000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '84dd9eb8-10be-447a-b825-5cdda65ff97c')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'ad6252d8-fed5-4cb1-870d-c3d3c2dafac8', '78cd45f7-716b-45b4-8a58-eb904202a740', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "78cd45f7-716b-45b4-8a58-eb904202a740", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-18T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "78cd45f7-716b-45b4-8a58-eb904202a740", "status": "incompleto", "editado": true, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:47:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-18T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:47:53.820000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '78cd45f7-716b-45b4-8a58-eb904202a740')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '310382b8-ba4d-4753-bce3-67f9eaea6644', '94f72047-2b82-40c4-8bef-43a4482fa604', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "94f72047-2b82-40c4-8bef-43a4482fa604", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-17T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "94f72047-2b82-40c4-8bef-43a4482fa604", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:36:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T12:48:00.000Z", "saidaAlmoco": "1970-01-01T15:05:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-17T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:32:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:49:01.201000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '94f72047-2b82-40c4-8bef-43a4482fa604')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '0a8a6a7d-2167-4c2a-b164-567733a74b0d', '72474db2-dea7-4b0b-9e23-ee18a139ee30', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "72474db2-dea7-4b0b-9e23-ee18a139ee30", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-15T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "72474db2-dea7-4b0b-9e23-ee18a139ee30", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:34:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:52:00.000Z", "saidaAlmoco": "1970-01-01T15:04:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-15T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:22:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:50:48.436000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '72474db2-dea7-4b0b-9e23-ee18a139ee30')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '239107a2-900c-4df3-a5fb-ae6ce58383c0', 'db658840-384d-4ac1-a73e-384a3b23787f', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "db658840-384d-4ac1-a73e-384a3b23787f", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:00:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:05:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-02T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:10:00.000Z", "totalTrabalhado": null}'::jsonb,
  '{"id": "db658840-384d-4ac1-a73e-384a3b23787f", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:33:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:05:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-02T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:10:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:51:03.198000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'db658840-384d-4ac1-a73e-384a3b23787f')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '094ea1ad-02da-47b4-8e93-37cd7213cef1', 'e5023e55-f694-4022-a33d-44e40c5e3ee0', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "e5023e55-f694-4022-a33d-44e40c5e3ee0", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-16T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "e5023e55-f694-4022-a33d-44e40c5e3ee0", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T19:22:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:42:00.000Z", "saidaAlmoco": "1970-01-01T15:07:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-16T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:33:00.000Z", "totalTrabalhado": null}'::jsonb,
  '..........', '2026-07-01T20:55:16.618000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e5023e55-f694-4022-a33d-44e40c5e3ee0')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '698d9304-5498-4702-84ad-30b6cff2a82c', '74c57092-65bb-407c-b438-bacfc4b6c463', '02147346-b089-4ad8-bfee-cd0b0236fc9c',
  '{"id": "74c57092-65bb-407c-b438-bacfc4b6c463", "status": "incompleto", "editado": false, "horaSaida": null, "usuarioId": "02147346-b089-4ad8-bfee-cd0b0236fc9c", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-01T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "74c57092-65bb-407c-b438-bacfc4b6c463", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T22:00:00.000Z", "usuarioId": "02147346-b089-4ad8-bfee-cd0b0236fc9c", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-01T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  '..........', '2026-07-03T18:21:42.540000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '74c57092-65bb-407c-b438-bacfc4b6c463')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '05d228b1-d317-40bb-9d4d-659ded5b5fe1', '74c57092-65bb-407c-b438-bacfc4b6c463', '02147346-b089-4ad8-bfee-cd0b0236fc9c',
  '{"id": "74c57092-65bb-407c-b438-bacfc4b6c463", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T22:00:00.000Z", "usuarioId": "02147346-b089-4ad8-bfee-cd0b0236fc9c", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-01T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  '{"id": "74c57092-65bb-407c-b438-bacfc4b6c463", "status": "incompleto", "editado": true, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "02147346-b089-4ad8-bfee-cd0b0236fc9c", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-01T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "08:00:00"}'::jsonb,
  '..........', '2026-07-03T18:22:00.814000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '74c57092-65bb-407c-b438-bacfc4b6c463')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '70c7151c-b1c0-4589-ab09-53e18caa8545', '53287093-1785-45cd-ae28-a0a8ef246a2e', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "53287093-1785-45cd-ae28-a0a8ef246a2e", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T19:20:00.000Z", "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:15:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-04T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:30:00.000Z", "totalTrabalhado": "06:20:00"}'::jsonb,
  '{"id": "53287093-1785-45cd-ae28-a0a8ef246a2e", "faltou": false, "status": "incompleto", "editado": true, "feriado": true, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-04T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  'Feriado nacional', '2026-07-07T19:29:44.509000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '53287093-1785-45cd-ae28-a0a8ef246a2e')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'a22a542a-de6a-4a7e-8141-75318b17cf7a', '78cd45f7-716b-45b4-8a58-eb904202a740', 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf',
  '{"id": "78cd45f7-716b-45b4-8a58-eb904202a740", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-06-18T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "78cd45f7-716b-45b4-8a58-eb904202a740", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": null, "usuarioId": "eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf", "horaEntrada": "1970-01-01T11:47:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-06-18T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '..............', '2026-07-07T19:30:45.905000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '78cd45f7-716b-45b4-8a58-eb904202a740')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '03437d25-84bd-4a21-938a-38133457817b', '2eb5afe0-00ad-408b-aef7-12ac387c4de3', '02147346-b089-4ad8-bfee-cd0b0236fc9c',
  '{"id": "2eb5afe0-00ad-408b-aef7-12ac387c4de3", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "02147346-b089-4ad8-bfee-cd0b0236fc9c", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-02T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "2eb5afe0-00ad-408b-aef7-12ac387c4de3", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "02147346-b089-4ad8-bfee-cd0b0236fc9c", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-02T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'primeiro acesso', '2026-07-30T11:31:33.265000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '2eb5afe0-00ad-408b-aef7-12ac387c4de3')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'ceac4fbb-9bf4-462b-9af1-a8ec74357234', '2b23a148-29b2-4295-a551-130430ad1852', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "2b23a148-29b2-4295-a551-130430ad1852", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-29T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "2b23a148-29b2-4295-a551-130430ad1852", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T16:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-29T00:00:00.000Z", "retornoAlmoco": "1970-01-01T17:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-30T12:18:00.721000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '2b23a148-29b2-4295-a551-130430ad1852')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'ace1959c-553a-4e87-922b-4501ebe997ad', 'ef4b8247-b07e-47ce-9fc8-fd0a8528914c', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "ef4b8247-b07e-47ce-9fc8-fd0a8528914c", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-28T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "ef4b8247-b07e-47ce-9fc8-fd0a8528914c", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-28T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-30T12:22:46.291000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'ef4b8247-b07e-47ce-9fc8-fd0a8528914c')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'fb315ce9-50d5-447c-870b-ff49a6e8d2ad', '1a54e93a-6cf3-4bca-976f-5af1cd38c047', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "1a54e93a-6cf3-4bca-976f-5af1cd38c047", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-24T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "1a54e93a-6cf3-4bca-976f-5af1cd38c047", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-24T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-30T12:27:11.208000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '1a54e93a-6cf3-4bca-976f-5af1cd38c047')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'bf7d3882-1116-4562-8da0-b7c4be1e1d5f', '3a1a6ddf-e0dd-4051-ade9-04b85d254cba', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "3a1a6ddf-e0dd-4051-ade9-04b85d254cba", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-23T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "3a1a6ddf-e0dd-4051-ade9-04b85d254cba", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-23T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-30T12:31:06.444000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '3a1a6ddf-e0dd-4051-ade9-04b85d254cba')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'f7fc1616-77d9-461b-9e54-c178c5eb4247', 'e1db34a9-9163-44fa-96fc-945ff9590835', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "e1db34a9-9163-44fa-96fc-945ff9590835", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-22T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "e1db34a9-9163-44fa-96fc-945ff9590835", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-22T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-30T12:32:24.431000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e1db34a9-9163-44fa-96fc-945ff9590835')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '9e834c5a-778a-42fe-96c8-d5b426f7fe33', 'ef4b8247-b07e-47ce-9fc8-fd0a8528914c', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "ef4b8247-b07e-47ce-9fc8-fd0a8528914c", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-28T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  '{"id": "ef4b8247-b07e-47ce-9fc8-fd0a8528914c", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T15:30:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-28T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "05:30:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-30T12:33:19.498000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'ef4b8247-b07e-47ce-9fc8-fd0a8528914c')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '331b7db7-9820-4e6d-840a-a4aebbc612ea', '86a50483-e2cb-48ae-8c9f-80c328283d2f', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "86a50483-e2cb-48ae-8c9f-80c328283d2f", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-20T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "86a50483-e2cb-48ae-8c9f-80c328283d2f", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T15:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-20T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "03:00:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-30T12:36:03.132000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '86a50483-e2cb-48ae-8c9f-80c328283d2f')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'e3bfe79f-83d2-4e8c-a4b6-7fac32b77345', 'e1db34a9-9163-44fa-96fc-945ff9590835', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "e1db34a9-9163-44fa-96fc-945ff9590835", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-22T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  '{"id": "e1db34a9-9163-44fa-96fc-945ff9590835", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T15:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-22T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "04:00:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-30T12:37:41.228000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e1db34a9-9163-44fa-96fc-945ff9590835')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '5670d08f-4d3c-4ff0-85c4-efd3b225880d', '10ee276c-5e28-4ff1-ae93-fd02667534ec', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "10ee276c-5e28-4ff1-ae93-fd02667534ec", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-08T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "10ee276c-5e28-4ff1-ae93-fd02667534ec", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-08T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-31T11:32:46.305000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '10ee276c-5e28-4ff1-ae93-fd02667534ec')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '65351e82-22fe-41ee-b16e-cc168742df4e', 'e2d7abdb-b313-4db3-869b-d9a0f9c27741', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "e2d7abdb-b313-4db3-869b-d9a0f9c27741", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": "1970-01-01T20:54:05.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:13:41.000Z", "saidaAlmoco": "1970-01-01T16:09:04.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-30T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:48:29.000Z", "totalTrabalhado": "08:02:00"}'::jsonb,
  '{"id": "e2d7abdb-b313-4db3-869b-d9a0f9c27741", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T16:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-30T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:50:00.000Z", "totalTrabalhado": "09:10:00"}'::jsonb,
  'Primeiro acesso', '2026-07-31T11:38:16.195000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e2d7abdb-b313-4db3-869b-d9a0f9c27741')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '84ae1941-bd42-47ac-8c0e-827f240d8165', '82e3a1dc-c153-4143-9334-1c7900e03675', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "82e3a1dc-c153-4143-9334-1c7900e03675", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-09T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "82e3a1dc-c153-4143-9334-1c7900e03675", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-09T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Primeiro acesso ', '2026-07-31T11:38:39.110000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '82e3a1dc-c153-4143-9334-1c7900e03675')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '67bc281b-baee-42af-914a-6b80acdbf395', '36eaec77-ac62-4354-a295-13ce5ac2cc01', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "36eaec77-ac62-4354-a295-13ce5ac2cc01", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-10T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "36eaec77-ac62-4354-a295-13ce5ac2cc01", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-10T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Primeiro acesso', '2026-07-31T11:38:52.684000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '36eaec77-ac62-4354-a295-13ce5ac2cc01')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '36ac4390-5c5c-4841-a0e4-03dc0da6a879', 'ebcddf62-c75a-4968-b4be-348eed3c4edf', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "ebcddf62-c75a-4968-b4be-348eed3c4edf", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-13T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "ebcddf62-c75a-4968-b4be-348eed3c4edf", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-13T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Primeiro acesso', '2026-07-31T11:39:06.354000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'ebcddf62-c75a-4968-b4be-348eed3c4edf')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'a4c2811e-c7e3-454b-9141-1addc3b43a33', '5cd813d7-593d-4dd0-a42a-86c09f2fb526', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "5cd813d7-593d-4dd0-a42a-86c09f2fb526", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-14T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "5cd813d7-593d-4dd0-a42a-86c09f2fb526", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T13:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-14T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "01:00:00"}'::jsonb,
  'Primeiro acesso', '2026-07-31T11:39:20.060000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '5cd813d7-593d-4dd0-a42a-86c09f2fb526')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'ff1d9254-e183-445c-9e73-d34e7eadb4eb', 'd19351a2-89f0-4a31-a43b-d06a435da145', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "d19351a2-89f0-4a31-a43b-d06a435da145", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-15T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "d19351a2-89f0-4a31-a43b-d06a435da145", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-15T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Primeiro acesso', '2026-07-31T11:39:32.144000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'd19351a2-89f0-4a31-a43b-d06a435da145')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '32cbed15-0694-4c50-beee-1760cd996816', '6934ded7-88d9-40b6-883a-b82a88842165', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "6934ded7-88d9-40b6-883a-b82a88842165", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-16T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "6934ded7-88d9-40b6-883a-b82a88842165", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-16T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Primeiro acesso', '2026-07-31T11:41:00.392000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '6934ded7-88d9-40b6-883a-b82a88842165')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '2b83ec78-2866-437b-9694-7b2882ffae2f', '94ba87de-03d1-4982-98e6-9ca76cdb3e91', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "94ba87de-03d1-4982-98e6-9ca76cdb3e91", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-17T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "94ba87de-03d1-4982-98e6-9ca76cdb3e91", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-17T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Primeiro acesso', '2026-07-31T11:41:12.080000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '94ba87de-03d1-4982-98e6-9ca76cdb3e91')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '03ec30e4-d10c-4c5c-b166-e23201926e35', '398cb78e-d62f-4b8d-ba69-7db7ded34bec', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "398cb78e-d62f-4b8d-ba69-7db7ded34bec", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:52:39.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-30T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "398cb78e-d62f-4b8d-ba69-7db7ded34bec", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T20:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:15:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-30T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:15:00.000Z", "totalTrabalhado": "08:00:00"}'::jsonb,
  'Foi um teste ', '2026-07-31T16:47:26.890000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '398cb78e-d62f-4b8d-ba69-7db7ded34bec')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '201a1fd8-9332-455d-a230-bfa8ac07223e', '15e99d1e-e2dc-4158-ac2a-ffd56f5483d5', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "15e99d1e-e2dc-4158-ac2a-ffd56f5483d5", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-13T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "15e99d1e-e2dc-4158-ac2a-ffd56f5483d5", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T19:30:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:30:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-13T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "06:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T16:54:05.170000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '15e99d1e-e2dc-4158-ac2a-ffd56f5483d5')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'be5af81a-5459-481c-9505-386c26f7ab56', '96574499-9f9d-4689-beb2-9a602e5f4aa2', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "96574499-9f9d-4689-beb2-9a602e5f4aa2", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-14T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "96574499-9f9d-4689-beb2-9a602e5f4aa2", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T20:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:30:00.000Z", "saidaAlmoco": "1970-01-01T14:30:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-14T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:30:00.000Z", "totalTrabalhado": "06:30:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T16:54:46.996000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '96574499-9f9d-4689-beb2-9a602e5f4aa2')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'a9edf84d-1e1f-4cb3-8ef6-90bf31834964', '6fb59e11-56dd-4141-b7cd-aa2409bb7c06', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "6fb59e11-56dd-4141-b7cd-aa2409bb7c06", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-17T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "6fb59e11-56dd-4141-b7cd-aa2409bb7c06", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T20:30:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:30:00.000Z", "saidaAlmoco": "1970-01-01T14:20:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-17T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:20:00.000Z", "totalTrabalhado": "07:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T16:55:35.189000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '6fb59e11-56dd-4141-b7cd-aa2409bb7c06')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'db562d00-4e05-4a86-9606-6291888cb147', 'e21b6c7c-8e15-4546-9129-031e5ccba32d', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "e21b6c7c-8e15-4546-9129-031e5ccba32d", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-11T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "e21b6c7c-8e15-4546-9129-031e5ccba32d", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:30:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-11T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "11:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T16:56:53.695000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e21b6c7c-8e15-4546-9129-031e5ccba32d')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '967fc399-9c8e-4120-85ff-7a0c5a54c68b', 'c6558ede-87a4-4834-a4df-3695ef09fc18', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "c6558ede-87a4-4834-a4df-3695ef09fc18", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-20T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "c6558ede-87a4-4834-a4df-3695ef09fc18", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-20T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T16:57:47.943000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'c6558ede-87a4-4834-a4df-3695ef09fc18')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'a8ed0fe1-7a8d-4abb-ba43-2accf8bbe0c6', 'ad82a1c9-2b24-4170-9444-2ce630433e5e', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "ad82a1c9-2b24-4170-9444-2ce630433e5e", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-22T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "ad82a1c9-2b24-4170-9444-2ce630433e5e", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-22T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T16:58:26.817000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'ad82a1c9-2b24-4170-9444-2ce630433e5e')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'd1bdc7ca-cfdd-4da4-ba7d-3fc8d4d8d9eb', 'f9deba7d-29da-4bb6-b784-4ab597faf016', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "f9deba7d-29da-4bb6-b784-4ab597faf016", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-21T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "f9deba7d-29da-4bb6-b784-4ab597faf016", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-21T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "08:30:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T16:59:12.573000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'f9deba7d-29da-4bb6-b784-4ab597faf016')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'f731177b-9ba1-4f2f-9219-19c49b854bc2', 'a3f1259c-0bcf-4817-be4e-7c59b943804a', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "a3f1259c-0bcf-4817-be4e-7c59b943804a", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-24T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "a3f1259c-0bcf-4817-be4e-7c59b943804a", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:10:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-24T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:10:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:00:15.515000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'a3f1259c-0bcf-4817-be4e-7c59b943804a')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '877b7d61-f0fb-4ed5-8947-30c1d9bf23b8', 'e545bb03-ccda-4907-8e40-7563a2cdb7c9', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "e545bb03-ccda-4907-8e40-7563a2cdb7c9", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-23T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "e545bb03-ccda-4907-8e40-7563a2cdb7c9", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-23T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "08:30:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:01:27.722000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e545bb03-ccda-4907-8e40-7563a2cdb7c9')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '1d81729f-ef57-4482-b933-af12c2f5040a', 'a3f1259c-0bcf-4817-be4e-7c59b943804a', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "a3f1259c-0bcf-4817-be4e-7c59b943804a", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:10:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-24T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:10:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  '{"id": "a3f1259c-0bcf-4817-be4e-7c59b943804a", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:10:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-24T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:10:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:01:51.211000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'a3f1259c-0bcf-4817-be4e-7c59b943804a')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'e8d25e08-781e-4736-a7d7-325c77aacae3', '398cb78e-d62f-4b8d-ba69-7db7ded34bec', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "398cb78e-d62f-4b8d-ba69-7db7ded34bec", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T20:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:15:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-30T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:15:00.000Z", "totalTrabalhado": "08:00:00"}'::jsonb,
  '{"id": "398cb78e-d62f-4b8d-ba69-7db7ded34bec", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T20:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:15:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-30T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:15:00.000Z", "totalTrabalhado": "08:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:02:19.746000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '398cb78e-d62f-4b8d-ba69-7db7ded34bec')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'f35b61af-64de-41cd-9cb4-c7f8d7d3aa07', '373fe76d-79dc-49f9-9d28-aa04ebebb3e1', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "373fe76d-79dc-49f9-9d28-aa04ebebb3e1", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-18T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "373fe76d-79dc-49f9-9d28-aa04ebebb3e1", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-18T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "10:30:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:04:03.109000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '373fe76d-79dc-49f9-9d28-aa04ebebb3e1')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '7d02dc1b-aaa9-4f76-9a84-ce59d58b0bdd', '666185ea-21e3-4cf2-b4cf-6983d7d6d3ae', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "666185ea-21e3-4cf2-b4cf-6983d7d6d3ae", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-15T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "666185ea-21e3-4cf2-b4cf-6983d7d6d3ae", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T20:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:30:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-15T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "06:30:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:04:38.463000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '666185ea-21e3-4cf2-b4cf-6983d7d6d3ae')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'b4bbbbf4-0c9b-4025-aba2-1224d62470d3', 'e21b6c7c-8e15-4546-9129-031e5ccba32d', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "e21b6c7c-8e15-4546-9129-031e5ccba32d", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:30:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-11T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "11:00:00"}'::jsonb,
  '{"id": "e21b6c7c-8e15-4546-9129-031e5ccba32d", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:30:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-11T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "11:00:00"}'::jsonb,
  'Não fui trabalhar ', '2026-07-31T17:05:33.546000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e21b6c7c-8e15-4546-9129-031e5ccba32d')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'd2f55d2a-e678-4aa5-83a3-8ae28c2f3cde', 'e21b6c7c-8e15-4546-9129-031e5ccba32d', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "e21b6c7c-8e15-4546-9129-031e5ccba32d", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:30:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-11T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "11:00:00"}'::jsonb,
  '{"id": "e21b6c7c-8e15-4546-9129-031e5ccba32d", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T11:35:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-11T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "00:05:00"}'::jsonb,
  'Nao trabalheiii !', '2026-07-31T17:06:14.973000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e21b6c7c-8e15-4546-9129-031e5ccba32d')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'b17187a6-8ee9-4a61-bbf2-51757d6115c2', 'c80f2bb8-5ee0-48d4-ae9e-c046f02633fc', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "c80f2bb8-5ee0-48d4-ae9e-c046f02633fc", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-16T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "c80f2bb8-5ee0-48d4-ae9e-c046f02633fc", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T20:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:30:00.000Z", "saidaAlmoco": "1970-01-01T13:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-16T00:00:00.000Z", "retornoAlmoco": "1970-01-01T14:00:00.000Z", "totalTrabalhado": "06:30:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:07:02.127000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'c80f2bb8-5ee0-48d4-ae9e-c046f02633fc')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '865a634f-2666-4808-8c48-bd6123ce8107', '86c0ac29-55af-4a84-83ed-3e33993cc56a', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "86c0ac29-55af-4a84-83ed-3e33993cc56a", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-27T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "86c0ac29-55af-4a84-83ed-3e33993cc56a", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T19:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-27T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "07:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:07:50.755000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '86c0ac29-55af-4a84-83ed-3e33993cc56a')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '28e2d0eb-4f33-48bc-a020-220a0f4f3c4d', '3dcc4e6f-ca9d-4661-8844-2ebb9a7f4ac2', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "3dcc4e6f-ca9d-4661-8844-2ebb9a7f4ac2", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-28T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "3dcc4e6f-ca9d-4661-8844-2ebb9a7f4ac2", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-28T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:08:29.795000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '3dcc4e6f-ca9d-4661-8844-2ebb9a7f4ac2')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '8477b2f3-5e48-4a45-849c-fffe96433e88', '5afa6f19-6634-4f69-bff8-6a293451e8d2', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "5afa6f19-6634-4f69-bff8-6a293451e8d2", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-07-29T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "5afa6f19-6634-4f69-bff8-6a293451e8d2", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-07-29T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "09:00:00"}'::jsonb,
  'Adicionar dias ', '2026-07-31T17:09:09.244000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '5afa6f19-6634-4f69-bff8-6a293451e8d2')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'a24fe888-5049-4125-917c-6c353726fccd', '31a93989-139e-4f3e-83ff-d49503be0a75', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "31a93989-139e-4f3e-83ff-d49503be0a75", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": "1970-01-01T19:31:49.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T16:35:30.000Z", "saidaAlmoco": "1970-01-01T16:35:32.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-04T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:35:35.000Z", "totalTrabalhado": "02:56:00"}'::jsonb,
  '{"id": "31a93989-139e-4f3e-83ff-d49503be0a75", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T19:31:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:30:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-04T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:30:00.000Z", "totalTrabalhado": "06:46:00"}'::jsonb,
  'Editei o erro ', '2026-08-05T14:27:22.969000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '31a93989-139e-4f3e-83ff-d49503be0a75')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '84b15321-0935-4ffe-bb12-2582e9a6c068', '1d2cfee3-00ac-4800-99f6-8647bd47acf2', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "1d2cfee3-00ac-4800-99f6-8647bd47acf2", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:47:06.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-05T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "1d2cfee3-00ac-4800-99f6-8647bd47acf2", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:20:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:47:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-05T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:33:00"}'::jsonb,
  'Esqueci de marcar a saída ', '2026-08-06T12:15:48.144000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '1d2cfee3-00ac-4800-99f6-8647bd47acf2')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'fafb5599-a742-4aec-b407-c6774c8b0c40', '56b8ba77-1cd8-4533-b9ee-db2066364a57', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "56b8ba77-1cd8-4533-b9ee-db2066364a57", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T14:26:12.000Z", "saidaAlmoco": "1970-01-01T14:26:15.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-05T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:17:30.000Z", "totalTrabalhado": null}'::jsonb,
  '{"id": "56b8ba77-1cd8-4533-b9ee-db2066364a57", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T19:30:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T14:26:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-05T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:17:00.000Z", "totalTrabalhado": "06:54:00"}'::jsonb,
  'Corrigindo ', '2026-08-06T12:47:41.033000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '56b8ba77-1cd8-4533-b9ee-db2066364a57')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '22c884d4-7125-4983-be74-90738d83755f', 'c0b9d143-73a9-4c4d-bd6f-587dcb39b9cd', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "c0b9d143-73a9-4c4d-bd6f-587dcb39b9cd", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:45:15.000Z", "saidaAlmoco": "1970-01-01T15:01:11.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-06T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:02:52.000Z", "totalTrabalhado": null}'::jsonb,
  '{"id": "c0b9d143-73a9-4c4d-bd6f-587dcb39b9cd", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T20:15:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:01:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-06T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:01:00.000Z", "totalTrabalhado": "07:30:00"}'::jsonb,
  'Tava Corrigir ', '2026-08-07T17:13:30.386000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'c0b9d143-73a9-4c4d-bd6f-587dcb39b9cd')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '724a5974-e3a5-4ce5-92a2-6848dc812ce5', '3cf9b215-4459-4512-a10c-0103b6c8c5cb', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "3cf9b215-4459-4512-a10c-0103b6c8c5cb", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-07T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "3cf9b215-4459-4512-a10c-0103b6c8c5cb", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-07T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Esqueci de bater ponto ', '2026-08-08T12:05:02.417000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '3cf9b215-4459-4512-a10c-0103b6c8c5cb')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '80991065-8c8d-42a7-b9ac-8d3fd23874a8', 'e96f84fa-8cab-4dd4-9980-8d32b48e6ec5', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "e96f84fa-8cab-4dd4-9980-8d32b48e6ec5", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": "1970-01-01T17:12:20.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T17:12:06.000Z", "saidaAlmoco": "1970-01-01T17:12:09.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-07T00:00:00.000Z", "retornoAlmoco": "1970-01-01T17:12:11.000Z", "totalTrabalhado": null}'::jsonb,
  '{"id": "e96f84fa-8cab-4dd4-9980-8d32b48e6ec5", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T19:40:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-07T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "06:55:00"}'::jsonb,
  'Corrigindo saidas', '2026-08-10T17:36:02.461000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e96f84fa-8cab-4dd4-9980-8d32b48e6ec5')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '7b53cbfc-5570-4c6e-8a1a-518eabf77294', 'c8e6f76b-db69-44e9-ad95-78cf45b90244', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "c8e6f76b-db69-44e9-ad95-78cf45b90244", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-01T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "c8e6f76b-db69-44e9-ad95-78cf45b90244", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T15:15:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-01T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "04:15:00"}'::jsonb,
  'Adicionando dia', '2026-08-10T17:36:28.131000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'c8e6f76b-db69-44e9-ad95-78cf45b90244')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '0b8f23a4-85a2-461c-8921-b432e67c6d9f', '7864bdf0-b2da-4012-a405-6c44ef91cf25', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "7864bdf0-b2da-4012-a405-6c44ef91cf25", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-08T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "7864bdf0-b2da-4012-a405-6c44ef91cf25", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T15:05:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-08T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "04:05:00"}'::jsonb,
  'Não tinha preinchido', '2026-08-13T10:04:07.634000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '7864bdf0-b2da-4012-a405-6c44ef91cf25')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '90011768-42f9-470e-8b52-306450638976', '94b30d46-61f0-4670-be5b-73f437b4b1ad', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "94b30d46-61f0-4670-be5b-73f437b4b1ad", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T17:35:10.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-10T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "94b30d46-61f0-4670-be5b-73f437b4b1ad", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:15:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-10T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "09:45:00"}'::jsonb,
  'Editando horarios', '2026-08-13T10:05:02.225000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '94b30d46-61f0-4670-be5b-73f437b4b1ad')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '9f3807d9-94fe-4bbb-a81f-c6e871ca71cd', 'e4c900ae-06d8-4166-9875-be61feea14af', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "e4c900ae-06d8-4166-9875-be61feea14af", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-11T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "e4c900ae-06d8-4166-9875-be61feea14af", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:40:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-11T00:00:00.000Z", "retornoAlmoco": "1970-01-01T15:00:00.000Z", "totalTrabalhado": "10:10:00"}'::jsonb,
  'Adicionando s', '2026-08-13T10:06:27.019000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e4c900ae-06d8-4166-9875-be61feea14af')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '5ea7ca09-94df-4ca6-9abb-24149d33c9a6', 'f0a6ed4d-eb69-4037-8683-bee8e2e0bb36', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "f0a6ed4d-eb69-4037-8683-bee8e2e0bb36", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-12T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "f0a6ed4d-eb69-4037-8683-bee8e2e0bb36", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:45:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:30:00.000Z", "saidaAlmoco": "1970-01-01T15:49:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-12T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:49:00.000Z", "totalTrabalhado": "10:15:00"}'::jsonb,
  'Diassssss Adicional', '2026-08-13T10:07:38.109000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'f0a6ed4d-eb69-4037-8683-bee8e2e0bb36')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '973345ab-6c2d-4b98-9355-c50b515b1d34', 'c46153a4-ae5c-45e2-b3ae-b38387f47efe', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "c46153a4-ae5c-45e2-b3ae-b38387f47efe", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-13T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "c46153a4-ae5c-45e2-b3ae-b38387f47efe", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T23:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:30:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-13T00:00:00.000Z", "retornoAlmoco": "1970-01-01T18:00:00.000Z", "totalTrabalhado": "08:45:00"}'::jsonb,
  'Incluindo horarios ', '2026-08-15T12:09:13.679000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'c46153a4-ae5c-45e2-b3ae-b38387f47efe')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'f5ef0c16-3a78-4cd5-90ef-d879f6668ac4', 'a0fb9c34-3b0d-419c-b590-2fbb1e613566', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "a0fb9c34-3b0d-419c-b590-2fbb1e613566", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-14T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "a0fb9c34-3b0d-419c-b590-2fbb1e613566", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:45:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:10:00.000Z", "saidaAlmoco": "1970-01-01T15:10:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-14T00:00:00.000Z", "retornoAlmoco": "1970-01-01T17:00:00.000Z", "totalTrabalhado": "08:45:00"}'::jsonb,
  'Incluindo dia', '2026-08-15T12:10:26.650000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'a0fb9c34-3b0d-419c-b590-2fbb1e613566')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '05b3ec07-d978-4163-b0d3-2ee82a471249', 'b0ecc287-ee32-42eb-991b-796cf6113adc', '204fa676-0798-417c-aaed-a04847caf0e4',
  '{"id": "b0ecc287-ee32-42eb-991b-796cf6113adc", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "204fa676-0798-417c-aaed-a04847caf0e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-03T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "b0ecc287-ee32-42eb-991b-796cf6113adc", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T23:00:00.000Z", "usuarioId": "204fa676-0798-417c-aaed-a04847caf0e4", "horaEntrada": "1970-01-01T21:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-03T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Neste dia de aula eu ainda não tinha acesso ao sistema de ponto.', '2026-08-17T21:05:52.839000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'b0ecc287-ee32-42eb-991b-796cf6113adc')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '3aa445ff-136a-4446-a3ce-f1c11ff4172d', 'a53d73c4-f6ee-4da4-9fa6-6123e8ee25fc', '204fa676-0798-417c-aaed-a04847caf0e4',
  '{"id": "a53d73c4-f6ee-4da4-9fa6-6123e8ee25fc", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "204fa676-0798-417c-aaed-a04847caf0e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-10T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "a53d73c4-f6ee-4da4-9fa6-6123e8ee25fc", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T23:00:00.000Z", "usuarioId": "204fa676-0798-417c-aaed-a04847caf0e4", "horaEntrada": "1970-01-01T21:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-10T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Neste dia de aula eu ainda não tinha acesso ao sistema de ponto.', '2026-08-17T21:06:37.596000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'a53d73c4-f6ee-4da4-9fa6-6123e8ee25fc')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '6875f965-c9ef-4739-8b8e-3c18aa95599d', '65070f08-a248-4e21-8904-e9a2ac75919a', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "65070f08-a248-4e21-8904-e9a2ac75919a", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:07:38.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-15T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "65070f08-a248-4e21-8904-e9a2ac75919a", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T17:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-15T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "06:00:00"}'::jsonb,
  'Adicionando dia', '2026-08-20T15:41:41.887000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '65070f08-a248-4e21-8904-e9a2ac75919a')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'efc4f9bd-59cb-40c7-b5af-f06e57495411', '30e722b3-74a6-459e-8101-c9d7c03ffb55', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "30e722b3-74a6-459e-8101-c9d7c03ffb55", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-17T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "30e722b3-74a6-459e-8101-c9d7c03ffb55", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:00:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T12:00:00.000Z", "saidaAlmoco": "1970-01-01T14:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-17T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "07:00:00"}'::jsonb,
  'adicionando dia ', '2026-08-20T15:42:20.189000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '30e722b3-74a6-459e-8101-c9d7c03ffb55')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '8e8970a9-276e-42ec-a8ca-7f9eff26c221', 'b55e76f1-c88d-48f5-9ba1-7fa7d215fc44', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "b55e76f1-c88d-48f5-9ba1-7fa7d215fc44", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-18T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "b55e76f1-c88d-48f5-9ba1-7fa7d215fc44", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T19:30:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:50:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-18T00:00:00.000Z", "retornoAlmoco": "1970-01-01T16:00:00.000Z", "totalTrabalhado": "06:40:00"}'::jsonb,
  'Adicionando dia', '2026-08-20T15:43:49.331000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'b55e76f1-c88d-48f5-9ba1-7fa7d215fc44')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '267fc3c2-2a03-42bd-abd9-38ef798cf65c', 'e982c6fc-f310-4bc3-9b7f-85320cc17fa8', 'a0639d4e-e341-4dd8-a406-5d209e17de60',
  '{"id": "e982c6fc-f310-4bc3-9b7f-85320cc17fa8", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-19T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "e982c6fc-f310-4bc3-9b7f-85320cc17fa8", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T23:15:00.000Z", "usuarioId": "a0639d4e-e341-4dd8-a406-5d209e17de60", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": "1970-01-01T15:00:00.000Z", "tempoAlmoco": null, "dataRegistro": "2026-08-19T00:00:00.000Z", "retornoAlmoco": "1970-01-01T17:00:00.000Z", "totalTrabalhado": "09:30:00"}'::jsonb,
  'Adicionando dia', '2026-08-20T15:44:39.007000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'e982c6fc-f310-4bc3-9b7f-85320cc17fa8')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '7c2e5a19-627a-4dbb-b004-335713149d11', '92e452b8-7b05-4507-abbb-717bc83f3f44', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "92e452b8-7b05-4507-abbb-717bc83f3f44", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:48:37.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-21T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "92e452b8-7b05-4507-abbb-717bc83f3f44", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:10:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:48:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-21T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:22:00"}'::jsonb,
  'Esqueci de fechar o ponto', '2026-08-22T12:10:14.530000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '92e452b8-7b05-4507-abbb-717bc83f3f44')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '6ae87af7-692d-4fef-8fc0-a29a5770cf6a', '4f792f7c-4633-40be-859f-d2d6c9dd2419', '204fa676-0798-417c-aaed-a04847caf0e4',
  '{"id": "4f792f7c-4633-40be-859f-d2d6c9dd2419", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "204fa676-0798-417c-aaed-a04847caf0e4", "horaEntrada": "1970-01-01T21:03:21.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-24T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "4f792f7c-4633-40be-859f-d2d6c9dd2419", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T23:00:00.000Z", "usuarioId": "204fa676-0798-417c-aaed-a04847caf0e4", "horaEntrada": "1970-01-01T21:03:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-24T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "01:57:00"}'::jsonb,
  'Eu encerrei a aula às 20:00 hs,, mas me esqueci de assinar o ponto na saída. ', '2026-08-25T06:46:04.314000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '4f792f7c-4633-40be-859f-d2d6c9dd2419')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '012a0188-fa4d-4015-8fc0-eb9a9c15e1ea', 'c1803944-e4c1-4bcd-96a0-c3c14b47127a', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "c1803944-e4c1-4bcd-96a0-c3c14b47127a", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-25T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "c1803944-e4c1-4bcd-96a0-c3c14b47127a", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T20:00:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T16:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-25T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "04:00:00"}'::jsonb,
  'Inserir os horários', '2026-09-04T16:50:11.445000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'c1803944-e4c1-4bcd-96a0-c3c14b47127a')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '2194dc43-8321-4738-9fe9-1bc8db5c1a01', '0030cf3d-225d-426b-8cfe-4f2c5d64a229', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "0030cf3d-225d-426b-8cfe-4f2c5d64a229", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-27T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "0030cf3d-225d-426b-8cfe-4f2c5d64a229", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T21:30:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T16:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-27T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "05:30:00"}'::jsonb,
  'Inserir os horários ', '2026-09-04T16:51:16.587000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '0030cf3d-225d-426b-8cfe-4f2c5d64a229')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '15dbde45-d4cd-49e9-bf8f-124dca60ab35', '23c4ffdb-1e11-49f8-9c1d-f1921a75ab6f', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "23c4ffdb-1e11-49f8-9c1d-f1921a75ab6f", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-28T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "23c4ffdb-1e11-49f8-9c1d-f1921a75ab6f", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:25:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T16:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-28T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "06:25:00"}'::jsonb,
  'Inserir os horários ', '2026-09-04T16:52:07.143000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '23c4ffdb-1e11-49f8-9c1d-f1921a75ab6f')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '5bb0dd2d-1a0d-42e8-8712-64f435025f4a', '4b23f864-8436-406c-baf7-8f1b0dc7b164', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "4b23f864-8436-406c-baf7-8f1b0dc7b164", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-29T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "4b23f864-8436-406c-baf7-8f1b0dc7b164", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T15:00:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T10:40:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-29T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "04:20:00"}'::jsonb,
  'Inserir os horários ', '2026-09-04T16:52:30.604000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '4b23f864-8436-406c-baf7-8f1b0dc7b164')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'd8a45f8b-c1ad-4921-b95f-4419fbcdf578', 'd8c40363-8e71-4928-8d1a-4c41286b46f9', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "d8c40363-8e71-4928-8d1a-4c41286b46f9", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-31T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "d8c40363-8e71-4928-8d1a-4c41286b46f9", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T23:00:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T16:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-31T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "07:00:00"}'::jsonb,
  'Inserir os horários ', '2026-09-04T16:52:57.700000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'd8c40363-8e71-4928-8d1a-4c41286b46f9')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '1880053f-0b4d-4f67-aa1e-bb5bd49860df', '70e343eb-2016-4735-8a67-852f719fb1f3', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "70e343eb-2016-4735-8a67-852f719fb1f3", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-01T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "70e343eb-2016-4735-8a67-852f719fb1f3", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T23:00:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T16:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-01T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "07:00:00"}'::jsonb,
  'Inserir os horários ', '2026-09-04T16:53:28.550000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '70e343eb-2016-4735-8a67-852f719fb1f3')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '93251446-2a5a-4355-b179-6f580e1c7e4a', 'adc69888-a353-479b-a63b-2e5a373f7a20', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "adc69888-a353-479b-a63b-2e5a373f7a20", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-02T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "adc69888-a353-479b-a63b-2e5a373f7a20", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:30:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T16:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-02T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "06:30:00"}'::jsonb,
  'Inserir os horários ', '2026-09-04T16:53:57.090000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'adc69888-a353-479b-a63b-2e5a373f7a20')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'c6bc5f7e-44b6-47cf-95e1-9517a615b58d', 'b4d59cea-4943-4198-bd0c-175af3199784', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "b4d59cea-4943-4198-bd0c-175af3199784", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-03T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "b4d59cea-4943-4198-bd0c-175af3199784", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:20:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T16:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-03T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "06:20:00"}'::jsonb,
  'Inserir os horários ', '2026-09-04T16:54:23.358000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'b4d59cea-4943-4198-bd0c-175af3199784')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '4aeffef0-2285-4783-8441-63cda355fb4d', '8090ddc6-f088-405e-81e5-edba23d139e9', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "8090ddc6-f088-405e-81e5-edba23d139e9", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T22:22:11.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-04T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "8090ddc6-f088-405e-81e5-edba23d139e9", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:20:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T16:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-04T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "06:20:00"}'::jsonb,
  'Inserir horários ', '2026-09-09T14:27:15.589000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = '8090ddc6-f088-405e-81e5-edba23d139e9')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  '322134a0-268c-4f3f-b47a-032fcc2637c5', 'fed680bf-1298-4178-80df-e41bf13f0dd5', '417c85cb-0c1f-4fe1-9379-8a7c290998e4',
  '{"id": "fed680bf-1298-4178-80df-e41bf13f0dd5", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T14:35:06.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-08T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "fed680bf-1298-4178-80df-e41bf13f0dd5", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T22:25:00.000Z", "usuarioId": "417c85cb-0c1f-4fe1-9379-8a7c290998e4", "horaEntrada": "1970-01-01T14:35:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-08T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "07:50:00"}'::jsonb,
  'Inserir horários ', '2026-09-09T14:27:33.857000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'fed680bf-1298-4178-80df-e41bf13f0dd5')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'daabd4cb-b8fb-46d6-9d7b-0f4e4310a038', 'f83a4890-54c4-45d5-a35a-cb199135ae1d', '8df32e22-75c0-402f-bd77-8ebf53bd86fb',
  '{"id": "f83a4890-54c4-45d5-a35a-cb199135ae1d", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": "1970-01-01T11:00:41.000Z", "usuarioId": "8df32e22-75c0-402f-bd77-8ebf53bd86fb", "horaEntrada": "1970-01-01T11:00:05.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-29T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "f83a4890-54c4-45d5-a35a-cb199135ae1d", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T13:00:00.000Z", "usuarioId": "8df32e22-75c0-402f-bd77-8ebf53bd86fb", "horaEntrada": "1970-01-01T11:00:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-08-29T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:00:00"}'::jsonb,
  'Esqueci de bater saída ', '2026-09-09T18:30:31.667000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'f83a4890-54c4-45d5-a35a-cb199135ae1d')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '8df32e22-75c0-402f-bd77-8ebf53bd86fb')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_historico_edicoes
  (id, ponto_id, editor_id, snapshot_anterior, snapshot_novo, justificativa, data_edicao)
SELECT
  'b93c75a0-4c71-49f5-b96d-18494d5c832d', 'fd09308d-5927-4209-bcaf-be4bc5a538dd', '6edafd11-9102-4bf8-9426-99fdaf220165',
  '{"id": "fd09308d-5927-4209-bcaf-be4bc5a538dd", "faltou": false, "status": "incompleto", "editado": false, "feriado": false, "horaSaida": null, "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": null, "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-10T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": null}'::jsonb,
  '{"id": "fd09308d-5927-4209-bcaf-be4bc5a538dd", "faltou": false, "status": "incompleto", "editado": true, "feriado": false, "horaSaida": "1970-01-01T14:00:00.000Z", "usuarioId": "6edafd11-9102-4bf8-9426-99fdaf220165", "horaEntrada": "1970-01-01T11:45:00.000Z", "saidaAlmoco": null, "tempoAlmoco": null, "dataRegistro": "2026-09-10T00:00:00.000Z", "retornoAlmoco": null, "totalTrabalhado": "02:15:00"}'::jsonb,
  'Esqueci de marcar ontem ', '2026-09-11T11:46:26.337000+00:00'
WHERE EXISTS (SELECT 1 FROM tb_registros_ponto p WHERE p.id = 'fd09308d-5927-4209-bcaf-be4bc5a538dd')
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
ON CONFLICT (id) DO NOTHING;

-- 6. Consentimentos (terms + privacy) para todos os usuarios da empresa
INSERT INTO tb_consentimentos
  (id, usuario_id, documento_id, finalidade, "baseLegal",
   concedido, concedido_em, origem, locale, criado_em)
SELECT gen_random_uuid(), u.id, d.id,
  x.finalidade, x.base_legal, TRUE, NOW(), 'admin_import', 'pt-BR', NOW()
FROM tb_usuarios u
CROSS JOIN (
  SELECT 'terms'   AS tipo, 'service'         AS finalidade, 'execucao_contrato' AS base_legal
  UNION ALL
  SELECT 'privacy',         'service_privacy',               'legitimo_interesse'
) x
JOIN LATERAL (
  SELECT id FROM tb_documentos_legais
  WHERE tipo = x.tipo AND ativo = TRUE ORDER BY versao DESC LIMIT 1
) d ON TRUE
JOIN tb_empresas e ON e.slug = 'jumper-pomerode' AND u.empresa_id = e.id
WHERE NOT EXISTS (
  SELECT 1 FROM tb_consentimentos c
  WHERE c.usuario_id = u.id AND c.finalidade = x.finalidade AND c.concedido = TRUE
);

-- ── REPORTE (revisar antes de COMMIT) ─────────────────────────
SELECT 'USUARIOS' AS section, tipo::text, COUNT(*) AS total FROM tb_usuarios
JOIN tb_empresas e ON e.id = empresa_id WHERE e.slug = 'jumper-pomerode' GROUP BY tipo;

SELECT 'PONTOS' AS section, status::text, COUNT(*) AS total FROM tb_registros_ponto
JOIN tb_usuarios u ON u.id = usuario_id
JOIN tb_empresas e ON e.id = u.empresa_id WHERE e.slug = 'jumper-pomerode' GROUP BY status;

SELECT 'CARGOS' AS section, c.nome, COUNT(*) AS total FROM tb_funcionario_cargos fc
JOIN tb_cargos c ON c.id = fc.cargo_id
JOIN tb_empresas e ON e.id = fc.empresa_id WHERE e.slug = 'jumper-pomerode' GROUP BY c.nome;

SELECT 'CONSENTIMENTOS' AS section, finalidade, COUNT(*) AS total FROM tb_consentimentos
JOIN tb_usuarios u ON u.id = usuario_id
JOIN tb_empresas e ON e.id = u.empresa_id WHERE e.slug = 'jumper-pomerode' GROUP BY finalidade;

COMMIT;