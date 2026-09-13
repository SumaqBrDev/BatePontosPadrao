-- ============================================================
-- MIGRACION PEDAGOGICA: jumper -> BatePontosPadrao
-- Cargos: 4 | Cursos: 22 | Aulas: 1027
-- Turmas: 21 | TurmaAulas: 958
-- Mapeo de cargos: cargo_id 1 (Professor) -> 12 (ya existe en destino)
-- ============================================================

SET search_path TO public;
BEGIN;

-- 1. Cargos nuevos (Professor ya existe como id=12, se omite)
-- SKIP cargo id=1 nome=Professor -> mapeado a id_destino=12

INSERT INTO tb_cargos (id, empresa_id, nome, descricao, is_protegido, criado_em, atualizado_em)
SELECT 2, e.id, 'Recepção', 'Cargo protegido para recepção',
  TRUE, '2026-07-01T02:54:25.322000+00:00', '2026-07-01T02:54:25.322000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND NOT EXISTS (
    SELECT 1 FROM tb_cargos x WHERE x.empresa_id = e.id AND x.nome = 'Recepção'
  );

INSERT INTO tb_cargos (id, empresa_id, nome, descricao, is_protegido, criado_em, atualizado_em)
SELECT 3, e.id, 'Orientação', 'Cargo protegido para orientação',
  TRUE, '2026-07-01T02:54:25.338000+00:00', '2026-07-01T02:54:25.338000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND NOT EXISTS (
    SELECT 1 FROM tb_cargos x WHERE x.empresa_id = e.id AND x.nome = 'Orientação'
  );

INSERT INTO tb_cargos (id, empresa_id, nome, descricao, is_protegido, criado_em, atualizado_em)
SELECT 4, e.id, 'Telemarketing', 'Cargo protegido para telemarketing',
  TRUE, '2026-07-01T02:54:25.352000+00:00', '2026-07-01T02:54:25.352000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND NOT EXISTS (
    SELECT 1 FROM tb_cargos x WHERE x.empresa_id = e.id AND x.nome = 'Telemarketing'
  );

-- Ajustar secuencia de tb_cargos para evitar conflictos futuros
SELECT setval('tb_cargos_id_seq', (SELECT MAX(id) FROM tb_cargos) + 1);

-- 2. Funcionario_cargos (cargo_id mapeado a IDs del destino)
INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '02147346-b089-4ad8-bfee-cd0b0236fc9c', 12,
  TRUE, '2026-07-01T14:37:40.153000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 12 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '02147346-b089-4ad8-bfee-cd0b0236fc9c' AND x.cargo_id = 12
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf', 3,
  TRUE, '2026-07-01T14:50:39.045000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 3 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = 'eb2e4b39-6e6c-4e11-84b3-f9f94eaf4bcf' AND x.cargo_id = 3
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '61c06263-9bc6-4639-a5a4-4ad8653860fa', 12,
  TRUE, '2026-07-01T21:09:01.986000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '61c06263-9bc6-4639-a5a4-4ad8653860fa')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 12 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '61c06263-9bc6-4639-a5a4-4ad8653860fa' AND x.cargo_id = 12
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '61c06263-9bc6-4639-a5a4-4ad8653860fa', 2,
  TRUE, '2026-07-01T21:09:02.247000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '61c06263-9bc6-4639-a5a4-4ad8653860fa')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 2 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '61c06263-9bc6-4639-a5a4-4ad8653860fa' AND x.cargo_id = 2
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '87433858-d6aa-4bad-b7ea-059908268284', 12,
  FALSE, '2026-07-01T21:29:03.076000+00:00',
  '2026-07-01T21:29:27.336000+00:00',
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '87433858-d6aa-4bad-b7ea-059908268284')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 12 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '87433858-d6aa-4bad-b7ea-059908268284' AND x.cargo_id = 12
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '8df32e22-75c0-402f-bd77-8ebf53bd86fb', 12,
  TRUE, '2026-07-01T21:31:21.241000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '8df32e22-75c0-402f-bd77-8ebf53bd86fb')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 12 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '8df32e22-75c0-402f-bd77-8ebf53bd86fb' AND x.cargo_id = 12
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '346810d7-d110-46a9-b38b-32efb9121ba0', 12,
  TRUE, '2026-07-01T21:33:55.921000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '346810d7-d110-46a9-b38b-32efb9121ba0')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 12 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '346810d7-d110-46a9-b38b-32efb9121ba0' AND x.cargo_id = 12
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, 'a0639d4e-e341-4dd8-a406-5d209e17de60', 2,
  FALSE, '2026-07-29T14:15:49.681000+00:00',
  '2026-07-30T11:37:58.063000+00:00',
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 2 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = 'a0639d4e-e341-4dd8-a406-5d209e17de60' AND x.cargo_id = 2
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '6edafd11-9102-4bf8-9426-99fdaf220165', 2,
  FALSE, '2026-07-29T14:17:57.043000+00:00',
  '2026-07-30T11:37:46.425000+00:00',
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 2 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '6edafd11-9102-4bf8-9426-99fdaf220165' AND x.cargo_id = 2
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '6edafd11-9102-4bf8-9426-99fdaf220165', 12,
  TRUE, '2026-07-30T11:37:46.551000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 12 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '6edafd11-9102-4bf8-9426-99fdaf220165' AND x.cargo_id = 12
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, 'a0639d4e-e341-4dd8-a406-5d209e17de60', 12,
  TRUE, '2026-07-30T11:37:58.316000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 12 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = 'a0639d4e-e341-4dd8-a406-5d209e17de60' AND x.cargo_id = 12
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '204fa676-0798-417c-aaed-a04847caf0e4', 12,
  TRUE, '2026-08-11T17:47:27.357000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 12 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '204fa676-0798-417c-aaed-a04847caf0e4' AND x.cargo_id = 12
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, '417c85cb-0c1f-4fe1-9379-8a7c290998e4', 3,
  TRUE, '2026-08-25T20:01:01.895000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 3 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = '417c85cb-0c1f-4fe1-9379-8a7c290998e4' AND x.cargo_id = 3
  );

INSERT INTO tb_funcionario_cargos
  (empresa_id, funcionario_id, cargo_id, ativo, data_atribuicao, data_remocao, atribuido_por, removido_por)
SELECT e.id, 'de756648-661f-4f68-8e48-a084ba4981eb', 12,
  TRUE, '2026-08-25T21:37:30.811000+00:00',
  NULL,
  NULL,
  NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'de756648-661f-4f68-8e48-a084ba4981eb')
  AND EXISTS (SELECT 1 FROM tb_cargos c WHERE c.id = 12 AND c.empresa_id = e.id)
  AND NOT EXISTS (
    SELECT 1 FROM tb_funcionario_cargos x
    WHERE x.funcionario_id = 'de756648-661f-4f68-8e48-a084ba4981eb' AND x.cargo_id = 12
  );

-- 3. Cursos
INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 1, e.id, 'Robotica Kids', 'Curso de Kids',
  TRUE, '2026-07-01T15:28:59.366000+00:00', '2026-07-01T16:55:09.793000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 2, e.id, 'Robotica Discovery', 'Curso de Discovery',
  TRUE, '2026-07-01T15:29:01.346000+00:00', '2026-07-01T16:55:25.258000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 3, e.id, 'Roblox', 'Curso de Roblox',
  TRUE, '2026-07-01T15:29:03.227000+00:00', '2026-07-01T15:29:03.227000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 4, e.id, 'Informatica Kids', 'Curso de Informatica Kids',
  TRUE, '2026-07-01T15:29:05.182000+00:00', '2026-07-01T15:29:05.182000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 5, e.id, 'Ingles Intermediario', 'Curso de Ingles Intermediario',
  TRUE, '2026-07-01T15:29:07.145000+00:00', '2026-07-01T15:29:07.145000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 6, e.id, 'Curso De prueba', '',
  FALSE, '2026-07-01T16:39:08.403000+00:00', '2026-07-01T21:18:47.519000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 7, e.id, 'Ingles Basico', '',
  FALSE, '2026-07-03T18:23:22.865000+00:00', '2026-07-03T18:27:06.568000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 10, e.id, 'Test Course 1783109473679', '',
  FALSE, '2026-07-03T20:11:13.968000+00:00', '2026-07-03T20:16:09.408000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 15, e.id, 'Ingles Kids', 'Curso de Kids para niños',
  TRUE, '2026-07-03T20:20:46.701000+00:00', '2026-07-03T20:21:18.191000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 16, e.id, 'Ingles Basico', 'Ingles Basico para todos',
  TRUE, '2026-07-03T20:26:52.744000+00:00', '2026-07-03T20:26:52.744000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 17, e.id, 'ADM Junior', 'Formação introdutória em administração, reunindo finanças empresariais, contabilidade e rotinas de departamento pessoal.',
  TRUE, '2026-08-11T23:48:09.310000+00:00', '2026-08-11T23:48:09.310000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 18, e.id, 'ADM Pleno', 'Formação intermediária em gestão empresarial, empreendedorismo, estratégia, produto, marca, produção, qualidade, recursos humanos, liderança e ética.',
  TRUE, '2026-08-11T23:48:09.644000+00:00', '2026-08-11T23:48:09.644000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 19, e.id, 'AutoCAD 2016 - 2D', 'Curso de desenho técnico bidimensional no AutoCAD 2016, da configuração inicial à criação, edição, dimensionamento, impressão e otimização de projetos.',
  TRUE, '2026-08-11T23:48:10.327000+00:00', '2026-08-11T23:48:10.327000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 20, e.id, 'Espanhol', 'Curso de espanhol organizado em dez unidades temáticas e quarenta classes, abordando situações cotidianas, deslocamentos, viagens e revisão.',
  TRUE, '2026-08-11T23:48:11.011000+00:00', '2026-08-11T23:48:11.011000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 21, e.id, 'Excel 2013 Avançado', 'Curso avançado de Excel 2013 sobre funções, manipulação e análise de dados, tabelas dinâmicas, macros, VBA, caixas de diálogo, formulários e integração com dados externos.',
  TRUE, '2026-08-11T23:48:11.463000+00:00', '2026-08-11T23:48:11.463000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 22, e.id, 'Fotografia', 'Curso abrangente de fotografia digital, desde fundamentos, equipamentos e exposição até composição, arquivos, mercado e história da fotografia.',
  TRUE, '2026-08-11T23:48:11.896000+00:00', '2026-08-11T23:48:11.896000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 23, e.id, 'Illustrator CC 2019', 'Curso prático de Adobe Illustrator que cobre interface, desenho vetorial, texto, camadas, efeitos, objetos 3D, preenchimentos e transparência.',
  TRUE, '2026-08-11T23:48:12.704000+00:00', '2026-08-11T23:48:12.704000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 24, e.id, 'InDesign CC 2021', 'Curso de diagramação no Adobe InDesign, com ferramentas de desenho, texto, cores, páginas mestras, layouts e publicação digital.',
  TRUE, '2026-08-11T23:48:13.531000+00:00', '2026-08-11T23:48:13.531000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 25, e.id, 'Lógica de Programação', 'Curso de fundamentos de algoritmos e programação, cobrindo lógica, estruturas de dados, linguagem C e conceitos de orientação a objetos.',
  TRUE, '2026-08-11T23:48:14.051000+00:00', '2026-08-11T23:48:14.051000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 26, e.id, 'Photoshop CC 2021', 'Curso prático de Photoshop com interface, seleção, camadas, ajustes de imagem, texto, panoramas, filtros, composição e exportação.',
  TRUE, '2026-08-11T23:48:14.531000+00:00', '2026-08-11T23:48:14.531000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 27, e.id, 'Vendas, Marketing e Propaganda', 'Curso integrado de vendas, comunicação, gestão de equipes, marketing e propaganda, com atividades em todas as aulas.',
  TRUE, '2026-08-11T23:48:15.371000+00:00', '2026-08-11T23:48:15.371000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_cursos (id, empresa_id, nome, descricao, ativo, criado_em, atualizado_em)
SELECT 28, e.id, 'Informática Básica', 'Curso completo de Informática Básica cobrindo Windows 11, Office 365 (Word, Excel, PowerPoint) e Internet.',
  TRUE, '2026-08-22T12:49:22.611000+00:00', '2026-08-22T12:49:22.611000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
ON CONFLICT (id) DO NOTHING;

SELECT setval('tb_cursos_id_seq', (SELECT MAX(id) FROM tb_cursos) + 1);

-- 4. Aulas
INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1, e.id, 1, 1,
  'O que é um robô?', 'Título: Projeto – Carrinho'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 2, e.id, 1, 2,
  'Formas Geométricas', 'Título: Projeto – Garra'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 3, e.id, 1, 3,
  'Alavancas', 'Título: Projeto – Gangorra'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 4, e.id, 1, 4,
  'Engrenagens e Polias', 'Título: Projeto – Ponte de Castelo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 5, e.id, 1, 5,
  'Motores', 'Título: Projeto – Avião'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 6, e.id, 1, 6,
  'Desafio: Corrida de Kart', 'Título: Exercícios'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 7, e.id, 1, 7,
  'A luz e os LEDs', 'Título: Projeto – Semáforo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 8, e.id, 1, 8,
  'Máquinas do campo', 'Título: Projeto – Trator'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 9, e.id, 1, 9,
  'Acessibilidade', 'Título: Projeto – Cadeira de Rodas'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 10, e.id, 1, 10,
  'O Incrível Continente Africano', 'Título: Projeto – A Girafa'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 11, e.id, 1, 11,
  'O Desafio do Parque de Diversões', 'Título: Exercícios'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 12, e.id, 1, 12,
  'O Fascinante Mundo do Sensor Infravermelho', 'Título: Projeto – Ponte Levadiça'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 13, e.id, 1, 13,
  'O Mundo Fascinante dos Répteis', 'Título: Projeto – Jacaré'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 14, e.id, 1, 14,
  'As Polias', 'Título: Projeto – O Trem'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 15, e.id, 1, 15,
  'O Maravilhoso Mundo das Brincadeiras', 'Título: Projeto – Pula Corda'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 16, e.id, 1, 16,
  'A Grande Aventura do Zoológico Robótico', 'Título: Desafio – Zoológico'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 17, e.id, 1, 17,
  'As Incríveis Máquinas Antigas: Construindo uma Catapulta', 'Título: Projeto – Catapulta'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 18, e.id, 1, 18,
  'O Mundo Encantado das Aves', 'Título: Projeto – Pinguim'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 19, e.id, 1, 19,
  'O Dinheiro', 'Título: Projeto – Caixa Eletrônico'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 20, e.id, 1, 20,
  'A Mágica das Máquinas e da Indústria', 'Título: Projeto – Separador de Objetos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 21, e.id, 1, 21,
  'Desafio do Eletrodoméstico', 'Título: Exercícios'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 22, e.id, 1, 22,
  'A Tecnologia no nosso Cotidiano', 'Título: Projeto – Casa Automática'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 23, e.id, 1, 23,
  'Entendendo a Economia com Cofrinhos', 'Título: Projeto – Cofrinho'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 24, e.id, 1, 24,
  'A Grande Corrida dos Relógios e Cronômetros', 'Título: Projeto – Carro de Corrida'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 25, e.id, 1, 25,
  'A Diversão do Futebol', 'Título: Projeto – Construindo um Pebolim'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 26, e.id, 1, 26,
  'Os Animais', 'Título: Projeto – Criando um Animal Robótico'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 27, e.id, 1, 27,
  'A Mágica dos Reflexos', 'Título: Projeto – O Robô dos Reflexos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 28, e.id, 1, 28,
  'Explorando o Sistema Solar', 'Título: Projeto – Planetário'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 29, e.id, 1, 29,
  'O que são os mamíferos?', 'Título: Projeto – Cachorrinho'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 30, e.id, 1, 30,
  'A Maravilha das Energias Renováveis', 'Título: Projeto – Moinho de Vento'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 31, e.id, 1, 31,
  'Desafio – Sumô Robótico', 'Título: Projeto – Sumô Robótico'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 32, e.id, 1, 32,
  'Explorando o Mundo dos Anfíbios', 'Título: Projeto – Sapo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 33, e.id, 1, 33,
  'Como os Robôs nos Mantêm Seguros e Tornam a Vida Mais Fácil', 'Título: Projeto – Garra Mecânica'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 34, e.id, 1, 34,
  'Descobrindo o Mundo das Medidas', 'Título: Projeto – Medidor de Blocos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 35, e.id, 1, 35,
  'A Vida Marinha', 'Título: Projeto – Caranguejo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 36, e.id, 1, 36,
  'Desafio – Aventura pelos Mares', 'Título: Projeto – Criando um Transporte Marítimo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 37, e.id, 1, 37,
  'A Magia dos Pesos', 'Título: Projeto – Balança'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 38, e.id, 1, 38,
  'Descobrindo o Mundo dos Dinossauros', 'Título: Projeto – Tirannossauro Rex'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 39, e.id, 1, 39,
  'Explorando os Sistemas de Roldanas', 'Título: Projeto – O Elevador'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 40, e.id, 1, 40,
  'A Importância dos Exercícios Físicos', 'Título: Projeto – Musculação'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 41, e.id, 1, 41,
  'Criando Invenções Robóticas para Facilitar o Dia a Dia', 'Título: Exercícios'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 42, e.id, 1, 42,
  'Tecnologia e Robótica no Clima e Agricultura', 'Título: Projeto – Estufa Automatizada'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 43, e.id, 1, 43,
  'Heróis Robóticos: A Robótica no Resgate', 'Título: Projeto – Helicóptero de Resgate'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 44, e.id, 1, 44,
  'O Poder do Cálculo Mental', 'Título: Projeto – Matemática no Supermercado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 45, e.id, 1, 45,
  'Imaginando os Robôs do Futuro', 'Título: Exercícios'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 46, e.id, 2, 1,
  'Explorando Estruturas Fixas e Flexíveis com o Kit Maker MRT-X', 'Título: Projeto de Robótica: Construindo uma Garra'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 47, e.id, 2, 2,
  'O Poder das Alavancas', 'Título: Projeto de Robótica: Construindo uma Ponte Levadiça'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 48, e.id, 2, 3,
  'Desvendando os Tipos de Equilíbrio', 'Título: Projeto de Robótica: Construindo uma Balança'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 49, e.id, 2, 4,
  'Polias - Transferência de Força e Velocidade', 'Título: Projeto de Robótica: Construindo um Elevador'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 50, e.id, 2, 5,
  'Engrenagens', 'Título: Projeto de Robótica: Construindo um Pião'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 51, e.id, 2, 6,
  'Conceitos Básicos de Elétrica e Lógica de Programação', 'Título: Lógica de Programação: Criando Sequências Lógicas | Programando com o Software MRT-X | Projeto de Robótica: Semáforo Digital'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 52, e.id, 2, 7,
  'Servo Motor – Ângulos e Graus', 'Título: Projeto de Robótica: Cancela de Estacionamento'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 53, e.id, 2, 8,
  'Construindo um Robô com Lagartas', 'Título: Projeto de Robótica: Square Robot com Lagartas'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 54, e.id, 2, 9,
  'Descobrindo os Sensores – Sensor de Luz', 'Título: Projeto de Robótica: Carro Robótico Solar | Programando o Carro Robótico Solar com a Placa MRT-X'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 55, e.id, 2, 10,
  'Explorando Emissor e Receptor IR com Controle Remoto', 'Título: Projeto de Robótica: Robot Kart'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 56, e.id, 2, 11,
  'Desafio – Corrida de Robôs Kart: Guia para a Competição', 'Título: Exercícios'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 57, e.id, 2, 12,
  'Utilizando o Sensor IR para Seguir Linhas', 'Título: Projeto de Robótica: O Seguidor de Linha'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 58, e.id, 2, 13,
  'Fontes de Energia Renováveis', 'Título: Projeto de Robótica: Construindo uma Turbina Eólica'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 59, e.id, 2, 14,
  'Leis de Newton: O Princípio da Ação e Reação', 'Título: Projeto de Robótica: Robô de Fricção'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 60, e.id, 2, 15,
  'Massa, Aceleração e Força: Entendendo a Segunda Lei de Newton', 'Título: Projeto de Robótica: Catapulta'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 61, e.id, 2, 16,
  'Som: Os Conceitos Básicos', 'Título: Projeto de Robótica: Cofre com Alarme'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 62, e.id, 2, 17,
  'Desafio – Parque de Diversões: Criando o Brinquedo do Futuro', 'Título: Exercícios'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 63, e.id, 2, 18,
  'Identificação de cores', 'Título: Projeto de Robótica: Robô Separador de Cores'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 64, e.id, 2, 19,
  'Competição de Sumô Robótico', 'Título: Projeto de Robótica: Sumô Robótico'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 65, e.id, 2, 20,
  'Cinemática: Entendendo a Velocidade', 'Título: Projeto: Carro de Corrida F1'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 66, e.id, 2, 21,
  'Entendendo a Velocidade Média', 'Título: Projeto: Radar de Velocidade'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 67, e.id, 2, 22,
  'Explorando o Som', 'Título: Projeto: Construindo um Clapper'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 68, e.id, 2, 23,
  'Desafio – Radares: Como Funcionam?', 'Título: Desafio: Fazendo um Radar com o Kit'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 69, e.id, 2, 24,
  'Desvendando Labirintos com Programação', 'Título: Projeto: Labirinto'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 70, e.id, 2, 25,
  'Sistemas Pneumáticos', 'Título: Projeto: Empilhadeira Pneumática'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 71, e.id, 2, 26,
  'Descobrindo a Energia Cinética', 'Título: Projeto: Barco Viking'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 72, e.id, 2, 27,
  'Entendendo a Somatória', 'Título: Projeto: Contador de Dinheiro'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 73, e.id, 2, 28,
  'Futebol de Robôs: Criando o Seu Jogador Mecânico', 'Título: Projeto: Futebol de Robôs'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 74, e.id, 2, 29,
  'Desafio – A Força de Atrito', 'Título: Desafio: Lançador Baseado em Atrito'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 75, e.id, 2, 30,
  'Entendendo os Conceitos de Força', 'Título: Projeto: Robô Forceps'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 76, e.id, 2, 31,
  'Sistemas de Alarme', 'Título: Projeto: Sensor de Invasão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 77, e.id, 2, 32,
  'Aplicando Equações Matemáticas na Robótica', 'Título: Projeto: Desvio de Obstáculos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 78, e.id, 2, 33,
  'Cinemática: Entendendo a Aceleração', 'Título: Projeto: Carro Dragster'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 79, e.id, 2, 34,
  'Energia Potencial Gravitacional', 'Título: Projeto: Boliche Gravitacional'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 80, e.id, 2, 35,
  'Desafio – Entendendo Força Centrífuga e Força Centripeta', 'Título: Desafio: Chapéu Mexicano'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 81, e.id, 2, 36,
  'Entendendo a Pressão', 'Título: Projeto: Kicker Robot'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 82, e.id, 2, 37,
  'Criando um Robô para Guerra de Bexigas', 'Título: Projeto: Construindo o Robô de Guerra de Bexigas'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 83, e.id, 2, 38,
  'Introdução a Carros Autônomos: Sensores e Inteligência Artificial', 'Título: Projeto: Square Robot Autônomo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 84, e.id, 2, 39,
  'Explorando Movimentos Circulares: Da Teoria à Prática', 'Título: Projeto: Furadeira de Bancada'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 85, e.id, 2, 40,
  'Desafio – Entendendo Usinas Hidrelétricas: Da Teoria à Prática com um Robô', 'Título: Desafio: Robô Hidrelétrico'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 86, e.id, 2, 41,
  'Leis de Newton: Explorando a Inércia', 'Título: Projeto: Esteira de Inércia'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 87, e.id, 2, 42,
  'Entendendo Colisões Elásticas e Inelásticas', 'Título: Projeto: Sinuca'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 88, e.id, 2, 43,
  'Escape LED: Criando um Robô para Competição', 'Título: Projeto: Escape LED'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 89, e.id, 2, 44,
  'Centro de Massa: Entendendo e Aplicando', 'Título: Projeto: Construindo um Robô Bípedo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 90, e.id, 2, 45,
  'Desafio – Construindo uma Escavadeira', 'Título: Desafio: Construindo uma Escavadeira'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 91, e.id, 3, 1,
  'Introdução ao Roblox', 'Título: O que é Roblox?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 92, e.id, 3, 2,
  'Introdução ao Roblox', 'Título: Criando uma conta no Roblox e personalizando o avatar'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 93, e.id, 3, 3,
  'Introdução ao Roblox', 'Título: Navegando no Roblox: como encontrar e jogar jogos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 94, e.id, 3, 4,
  'Introdução ao Roblox', 'Título: Introdução ao Roblox Studio: o que é e como usá-lo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 95, e.id, 3, 5,
  'Introdução ao Roblox', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 96, e.id, 3, 6,
  'Primeiros Passos no Roblox Studio', 'Título: Conhecendo a interface do Roblox Studio'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 97, e.id, 3, 7,
  'Primeiros Passos no Roblox Studio', 'Título: Criando seu primeiro lugar (mapa)'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 98, e.id, 3, 8,
  'Primeiros Passos no Roblox Studio', 'Título: Adicionando objetos básicos ao seu lugar'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 99, e.id, 3, 9,
  'Primeiros Passos no Roblox Studio', 'Título: Salvando e publicando seu lugar'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 100, e.id, 3, 10,
  'Primeiros Passos no Roblox Studio', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 101, e.id, 3, 11,
  'Design de Jogos', 'Título: O que é design de jogos? Ideias e brainstorming'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 102, e.id, 3, 12,
  'Design de Jogos', 'Título: Criando um tema para seu jogo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 103, e.id, 3, 13,
  'Introdução à Programação com Lua', 'Título: Adicionando terreno e estruturas ao seu jogo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 104, e.id, 3, 14,
  'Introdução à Programação com Lua', 'Título: Introdução aos scripts: o que são e para que servem'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 105, e.id, 3, 15,
  'Introdução à Programação com Lua', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 106, e.id, 3, 16,
  'Introdução à Programação com Lua', 'Título: O que é a linguagem Lua? Conceitos básicos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 107, e.id, 3, 17,
  'Introdução à Programação com Lua', 'Título: Criando o primeiro script simples'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 108, e.id, 3, 18,
  'Introdução à Programação com Lua', 'Título: Aprendendo sobre variáveis e como usá-las'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 109, e.id, 3, 19,
  'Introdução à Programação com Lua', 'Título: Condicionais: como fazer escolhas no jogo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 110, e.id, 3, 20,
  'Introdução à Programação com Lua', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 111, e.id, 3, 21,
  'Interatividade no Jogo', 'Título: Criando objetos interativos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 112, e.id, 3, 22,
  'Interatividade no Jogo', 'Título: Adicionando botões e eventos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 113, e.id, 3, 23,
  'Interatividade no Jogo', 'Título: Criando um personagem jogável'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 114, e.id, 3, 24,
  'Interatividade no Jogo', 'Título: Introdução aos NPCs (personagens não jogáveis)'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 115, e.id, 3, 25,
  'Interatividade no Jogo', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 116, e.id, 3, 26,
  'Estética do Jogo', 'Título: Adicionando iluminação e efeitos visuais'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 117, e.id, 3, 27,
  'Estética do Jogo', 'Título: Trabalhando com sons e música'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 118, e.id, 3, 28,
  'Estética do Jogo', 'Título: Personalizando a interface do usuário (UI)'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 119, e.id, 3, 29,
  'Estética do Jogo', 'Título: Testando e ajustando a estética do jogo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 120, e.id, 3, 30,
  'Estética do Jogo', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 121, e.id, 3, 31,
  'Mecânicas de Jogo', 'Título: O que são mecânicas de jogo? Exemplos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 122, e.id, 3, 32,
  'Mecânicas de Jogo', 'Título: Criando uma mecânica de coleta de itens'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 123, e.id, 3, 33,
  'Mecânicas de Jogo', 'Título: Adicionando desafios e obstáculos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 124, e.id, 3, 34,
  'Mecânicas de Jogo', 'Título: Criando um sistema de pontuação'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 125, e.id, 3, 35,
  'Mecânicas de Jogo', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 126, e.id, 3, 36,
  'Multiplayer e Colaboração', 'Título: O que é um jogo multiplayer? Como funciona?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 127, e.id, 3, 37,
  'Multiplayer e Colaboração', 'Título: Criando um jogo que pode ser jogado com amigos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 128, e.id, 3, 38,
  'Multiplayer e Colaboração', 'Título: Trabalhando em equipe: colaboração em projetos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 129, e.id, 3, 39,
  'Aprimorando o Jogo', 'Título: Testando o jogo com amigos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 130, e.id, 3, 40,
  'Aprimorando o Jogo', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 131, e.id, 3, 41,
  'Aprimorando o Jogo', 'Título: Coletando feedback sobre seu jogo'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 132, e.id, 3, 42,
  'Aprimorando o Jogo', 'Título: Aprendendo sobre bugs e como corrigi-los'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 133, e.id, 3, 43,
  'Aprimorando o Jogo', 'Título: Otimizando seu jogo para melhor desempenho'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 134, e.id, 3, 44,
  'Aprimorando o Jogo', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 135, e.id, 3, 45,
  'Projetos Finais', 'Título: Começando o projeto final: escolha do tema'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 136, e.id, 3, 46,
  'Projetos Finais', 'Título: Planejando o projeto final: esboços e ideias'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 137, e.id, 3, 47,
  'Projetos Finais', 'Título: Trabalhando no projeto final: construção e programação'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 138, e.id, 3, 48,
  'Projetos Finais', 'Título: Revisão'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 139, e.id, 4, 1,
  'A história dos Computadores', 'A história dos Computadores'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 140, e.id, 4, 2,
  'Conhecendo as partes de um Computador', 'Conhecendo as partes de um Computador'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 141, e.id, 4, 3,
  'Conhecendo o Mouse', 'Conhecendo o Mouse'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 142, e.id, 4, 4,
  'Conhecendo o Teclado', 'Conhecendo o Teclado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 143, e.id, 4, 5,
  'Conhecendo os Dispositivos do Computador', 'Conhecendo os Dispositivos do Computador'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 144, e.id, 4, 6,
  'Revisando o aprendizado', 'Revisando o aprendizado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 145, e.id, 4, 7,
  'Conhecendo o Sistema Operacional', 'Conhecendo o Sistema Operacional'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 146, e.id, 4, 8,
  'Explorando a Tela Inicial e as Janelas Interativas', 'Explorando a Tela Inicial e as Janelas Interativas'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 147, e.id, 4, 9,
  'Conhecendo o Armazenamento, Salvamento e Reciclagem (Lixeira)', 'Conhecendo o Armazenamento, Salvamento e Reciclagem (Lixeira)'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 148, e.id, 4, 10,
  'Conhecendo o Notebook, Smartphone e Tablet', 'Conhecendo o Notebook, Smartphone e Tablet'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 149, e.id, 4, 11,
  'Revisando o aprendizado', 'Revisando o aprendizado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 150, e.id, 4, 12,
  'O que é a Internet?', 'O que é a Internet?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 151, e.id, 4, 13,
  'Navegando pela Internet', 'Navegando pela Internet'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 152, e.id, 4, 14,
  'A Informática e o Alfabeto', 'A Informática e o Alfabeto'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 153, e.id, 4, 15,
  'A Informática e os Números', 'A Informática e os Números'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 154, e.id, 4, 16,
  'A Informática e as Formas', 'A Informática e as Formas'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 155, e.id, 4, 17,
  'Revisando o aprendizado', 'Revisando o aprendizado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 156, e.id, 4, 18,
  'A Informática e as Cores', 'A Informática e as Cores'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 157, e.id, 4, 19,
  'A Informática e os Animais', 'A Informática e os Animais'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 158, e.id, 4, 20,
  'A Informática e os Alimentos', 'A Informática e os Alimentos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 159, e.id, 4, 21,
  'A Informática e os Alimentos', 'A Informática e os Alimentos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 160, e.id, 4, 22,
  'A Informática e a Natureza', 'A Informática e a Natureza'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 161, e.id, 4, 23,
  'A Informática e a Família', 'A Informática e a Família'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 162, e.id, 4, 24,
  'A Informática e a Sociedade', 'A Informática e a Sociedade'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 163, e.id, 4, 25,
  'A Informática e os Esportes', 'A Informática e os Esportes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 164, e.id, 4, 26,
  'A Informática e a Saúde', 'A Informática e a Saúde'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 165, e.id, 4, 27,
  'A Informática e a Ciência', 'A Informática e a Ciência'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 166, e.id, 4, 28,
  'A Informática e a Música', 'A Informática e a Música'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 167, e.id, 4, 29,
  'Revisando o aprendizado', 'Revisando o aprendizado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 168, e.id, 4, 30,
  'A Informática e o Teatro', 'A Informática e o Teatro'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 169, e.id, 4, 31,
  'A Informática e o Cinema', 'A Informática e o Cinema'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 170, e.id, 4, 32,
  'A Informática e a Matemática', 'A Informática e a Matemática'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 171, e.id, 4, 33,
  'A Informática e as Profissões', 'A Informática e as Profissões'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 172, e.id, 4, 34,
  'Revisando o aprendizado', 'Revisando o aprendizado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 173, e.id, 4, 35,
  'A Informática e as Invenções 1', 'A Informática e as Invenções 1'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 174, e.id, 4, 36,
  'A Informática e as Invenções 2', 'A Informática e as Invenções 2'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 175, e.id, 4, 37,
  'A Informática e os Meios de Transportes 1', 'A Informática e os Meios de Transportes 1'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 176, e.id, 4, 38,
  'A Informática e os Meios de Transportes 2', 'A Informática e os Meios de Transportes 2'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 177, e.id, 4, 39,
  'Revisando o aprendizado', 'Revisando o aprendizado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 178, e.id, 4, 40,
  'A Informática a Geografia', 'A Informática a Geografia'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 179, e.id, 4, 41,
  'A Informática e os Continentes', 'A Informática e os Continentes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 180, e.id, 4, 42,
  'A Informática e os Países', 'A Informática e os Países'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 181, e.id, 4, 43,
  'Revisando o aprendizado', 'Revisando o aprendizado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 182, e.id, 4, 44,
  'A Informática e o Brasil', 'A Informática e o Brasil'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 183, e.id, 4, 45,
  'A Informática e as Comidas Típicas do Brasil', 'A Informática e as Comidas Típicas do Brasil'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 184, e.id, 4, 46,
  'A Informática e as Festas Brasileiras', 'A Informática e as Festas Brasileiras'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 185, e.id, 4, 47,
  'A Informática e as Datas Comemorativas', 'A Informática e as Datas Comemorativas'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 186, e.id, 4, 48,
  'Revisando o aprendizado', 'Revisando o aprendizado'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 187, e.id, 5, 1,
  'Meeting a new group!', 'Meeting a new group!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 188, e.id, 5, 2,
  'She is talkative!', 'She is talkative!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 189, e.id, 5, 3,
  'She is like my mother!', 'She is like my mother!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 190, e.id, 5, 4,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 191, e.id, 5, 5,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 192, e.id, 5, 6,
  'Driving on the bridge!', 'Driving on the bridge!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 193, e.id, 5, 7,
  'You have beautiful eyes!', 'You have beautiful eyes!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 194, e.id, 5, 8,
  'It’s a sunny day!', 'It’s a sunny day!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 195, e.id, 5, 9,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 196, e.id, 5, 10,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 197, e.id, 5, 11,
  'Home sweet home!!', 'Home sweet home!!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 198, e.id, 5, 12,
  'I’m older than you', 'I’m older than you'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 199, e.id, 5, 13,
  'The highest mountain in the world', 'The highest mountain in the world'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 200, e.id, 5, 14,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 201, e.id, 5, 15,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 202, e.id, 5, 16,
  'Oh, what a fever!', 'Oh, what a fever!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 203, e.id, 5, 17,
  'They won the game!', 'They won the game!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 204, e.id, 5, 18,
  'Have you ever been abroad?', 'Have you ever been abroad?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 205, e.id, 5, 19,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 206, e.id, 5, 20,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 207, e.id, 5, 21,
  'He is bald and thin!', 'He is bald and thin!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 208, e.id, 5, 22,
  'Do the dishes!', 'Do the dishes!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 209, e.id, 5, 23,
  'Movies are great!', 'Movies are great!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 210, e.id, 5, 24,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 211, e.id, 5, 25,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 212, e.id, 5, 26,
  'I might get a new job!', 'I might get a new job!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 213, e.id, 5, 27,
  'Chemistry is a bit difficult!', 'Chemistry is a bit difficult!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 214, e.id, 5, 28,
  'Pick it up!', 'Pick it up!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 215, e.id, 5, 29,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 216, e.id, 5, 30,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 217, e.id, 5, 31,
  'It was very relaxing!', 'It was very relaxing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 218, e.id, 5, 32,
  'We are adventurous!', 'We are adventurous!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 219, e.id, 5, 33,
  'We have lived here for ten years!', 'We have lived here for ten years!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 220, e.id, 5, 34,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 221, e.id, 5, 35,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 222, e.id, 5, 36,
  'I always wear earrings!', 'I always wear earrings!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 223, e.id, 5, 37,
  'If you go, I’ll go!', 'If you go, I’ll go!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 224, e.id, 5, 38,
  'If I went there, I would take pictures!', 'If I went there, I would take pictures!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 225, e.id, 5, 39,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 226, e.id, 5, 40,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 227, e.id, 5, 41,
  'There are a few animals in this farm!', 'There are a few animals in this farm!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 228, e.id, 5, 42,
  'You have to see these penguins!', 'You have to see these penguins!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 229, e.id, 5, 43,
  'There are a few animals at home!', 'There are a few animals at home!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 230, e.id, 5, 44,
  'Revision, reading and Writing!', 'Revision, reading and Writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 231, e.id, 5, 45,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 232, e.id, 5, 46,
  'Verb Tenses!', 'Verb Tenses!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 233, e.id, 5, 47,
  '“To be, or not to be: That is the question!”', '“To be, or not to be: That is the question!”'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 234, e.id, 5, 48,
  'Verb Tenses Exercises!', 'Verb Tenses Exercises!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 235, e.id, 5, 49,
  'Hello! What’s your name?', 'Hello! What’s your name?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 236, e.id, 5, 50,
  'Where are you from?', 'Where are you from?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 237, e.id, 5, 51,
  'How do you spell it?', 'How do you spell it?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 238, e.id, 5, 52,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 239, e.id, 5, 53,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 240, e.id, 5, 54,
  'What is your phone number?', 'What is your phone number?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 241, e.id, 5, 55,
  'How old are you?', 'How old are you?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 242, e.id, 5, 56,
  'What’s that?', 'What’s that?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 243, e.id, 5, 57,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 244, e.id, 5, 58,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 245, e.id, 5, 59,
  'Activities!', 'Activities!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 246, e.id, 5, 60,
  'What time is it?', 'What time is it?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 247, e.id, 5, 61,
  'Do you work on Saturdays?', 'Do you work on Saturdays?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 248, e.id, 5, 62,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 249, e.id, 5, 63,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 250, e.id, 5, 64,
  'That’s my closet!', 'That’s my closet!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 251, e.id, 5, 65,
  'It’s mine!!!', 'It’s mine!!!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 252, e.id, 5, 66,
  'Questions!', 'Questions!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 253, e.id, 5, 67,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 254, e.id, 5, 68,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 255, e.id, 5, 69,
  'What do you do?', 'What do you do?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 256, e.id, 5, 70,
  'Free time!', 'Free time!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 257, e.id, 5, 71,
  'Can you help me?', 'Can you help me?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 258, e.id, 5, 72,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 259, e.id, 5, 73,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 260, e.id, 5, 74,
  'Good Food!!!', 'Good Food!!!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 261, e.id, 5, 75,
  'What do you eat?', 'What do you eat?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 262, e.id, 5, 76,
  'There is some juice!', 'There is some juice!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 263, e.id, 5, 77,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 264, e.id, 5, 78,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 265, e.id, 5, 79,
  'I am talking to you!', 'I am talking to you!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 266, e.id, 5, 80,
  'Are you running?', 'Are you running?'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 267, e.id, 5, 81,
  'Maps!', 'Maps!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 268, e.id, 5, 82,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 269, e.id, 5, 83,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 270, e.id, 5, 84,
  'It was a beautiful flower!', 'It was a beautiful flower!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 271, e.id, 5, 85,
  'I played soccer last weekend!', 'I played soccer last weekend!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 272, e.id, 5, 86,
  'I saw a good movie!', 'I saw a good movie!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 273, e.id, 5, 87,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 274, e.id, 5, 88,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 275, e.id, 5, 89,
  'I am going to travel in January!', 'I am going to travel in January!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 276, e.id, 5, 90,
  'I am going to speak with her!', 'I am going to speak with her!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 277, e.id, 5, 91,
  'I will call you!', 'I will call you!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 278, e.id, 5, 92,
  'Revision, reading and writing!', 'Revision, reading and writing!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 279, e.id, 5, 93,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 280, e.id, 5, 94,
  'Verb Tenses!', 'Verb Tenses!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 281, e.id, 5, 95,
  'Verb Tense Exercises!', 'Verb Tense Exercises!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 282, e.id, 5, 96,
  'Verb Tense Exercises!', 'Verb Tense Exercises!'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 283, e.id, 5, 97,
  'Irregular Verbs', 'Irregular Verbs'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 284, e.id, 5, 98,
  'Notes', 'Notes'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 354, e.id, 10, 1,
  'Hello World', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 10 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 355, e.id, 10, 2,
  'Testing 123', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 10 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 502, e.id, 15, 1,
  'Alphabet', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 503, e.id, 15, 2,
  'Letters and Animals', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 504, e.id, 15, 3,
  'Review', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 505, e.id, 15, 4,
  'Name Day', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 506, e.id, 15, 5,
  'Numbers', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 507, e.id, 15, 6,
  'The Multiple Numbers', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 508, e.id, 15, 7,
  'Playing with Numbers', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 509, e.id, 15, 8,
  'Age Day', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 510, e.id, 15, 9,
  'Days of the Week', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 511, e.id, 15, 10,
  'Months', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 512, e.id, 15, 11,
  'Review', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 513, e.id, 15, 12,
  'Birthday', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 514, e.id, 15, 13,
  'Primary Colors', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 515, e.id, 15, 14,
  'Secondary Colors', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 516, e.id, 15, 15,
  'Color Mix', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 517, e.id, 15, 16,
  'Color Day', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 518, e.id, 15, 17,
  'Animals and their Colors', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 519, e.id, 15, 18,
  'Paint the Animals', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 520, e.id, 15, 19,
  'Count the Animals', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 521, e.id, 15, 20,
  'Animal Day', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 522, e.id, 15, 21,
  'Fruits', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 523, e.id, 15, 22,
  'Find the Fruits', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 524, e.id, 15, 23,
  'Count the Fruits', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 525, e.id, 15, 24,
  'Fruit Day', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 526, e.id, 15, 25,
  'Junk Food', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 527, e.id, 15, 26,
  'Breakfast', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 528, e.id, 15, 27,
  'Lunch', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 529, e.id, 15, 28,
  'Tasty Day', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 530, e.id, 15, 29,
  'The Parts of the Body', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 531, e.id, 15, 30,
  'Connect the Parts of the Body', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 532, e.id, 15, 31,
  'Body Crosswords', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 533, e.id, 15, 32,
  'Fantasy Day', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 534, e.id, 15, 33,
  'Family', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 535, e.id, 15, 34,
  'My Family', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 536, e.id, 15, 35,
  'Clothes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 537, e.id, 15, 36,
  'Paint These Clothes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 538, e.id, 15, 37,
  'Toys', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 539, e.id, 15, 38,
  'Paint These Toys', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 540, e.id, 15, 39,
  'Memory Game', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 541, e.id, 15, 40,
  'Toy Day', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 542, e.id, 16, 1,
  'Hello! What’s your name?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 543, e.id, 16, 2,
  'Where are you from?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 544, e.id, 16, 3,
  'How do you spell it?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 545, e.id, 16, 4,
  'Revision, reading and writing!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 546, e.id, 16, 5,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 547, e.id, 16, 6,
  'What is your phone number?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 548, e.id, 16, 7,
  'How old are you?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 549, e.id, 16, 8,
  'What’s that?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 550, e.id, 16, 9,
  'Revision, reading and writing!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 551, e.id, 16, 10,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 552, e.id, 16, 11,
  'Activities!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 553, e.id, 16, 12,
  'What time is it?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 554, e.id, 16, 13,
  'Do you work on Saturdays?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 555, e.id, 16, 14,
  'Revision, reading and writing!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 556, e.id, 16, 15,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 557, e.id, 16, 16,
  'That’s my closet!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 558, e.id, 16, 17,
  'It’s mine!!!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 559, e.id, 16, 18,
  'Questions!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 560, e.id, 16, 19,
  'Revision, reading and writing!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 561, e.id, 16, 20,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 562, e.id, 16, 21,
  'What do you do?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 563, e.id, 16, 22,
  'Free time!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 564, e.id, 16, 23,
  'Can you help me?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 565, e.id, 16, 24,
  'Revision, reading and writing!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 566, e.id, 16, 25,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 567, e.id, 16, 26,
  'Good Food!!!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 568, e.id, 16, 27,
  'What do you eat?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 569, e.id, 16, 28,
  'There is some juice!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 570, e.id, 16, 29,
  'Revision, reading and writing!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 571, e.id, 16, 30,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 572, e.id, 16, 31,
  'I am talking to you!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 573, e.id, 16, 32,
  'Are you running?', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 574, e.id, 16, 33,
  'Maps!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 575, e.id, 16, 34,
  'Revision, reading and writing!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 576, e.id, 16, 35,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 577, e.id, 16, 36,
  'It was a beautiful flower!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 578, e.id, 16, 37,
  'I played soccer last weekend!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 579, e.id, 16, 38,
  'I saw a good movie!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 580, e.id, 16, 39,
  'Revision, reading and writing!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 581, e.id, 16, 40,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 582, e.id, 16, 41,
  'I am going to travel in January!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 583, e.id, 16, 42,
  'I am going to speak with her!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 584, e.id, 16, 43,
  'I will call you!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 585, e.id, 16, 44,
  'Revision, reading and writing!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 586, e.id, 16, 45,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 587, e.id, 16, 46,
  'Verb Tenses!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 588, e.id, 16, 47,
  'Verb Tense Exercises!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 589, e.id, 16, 48,
  'Verb Tense Exercises!', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 590, e.id, 16, 49,
  'Irregular Verbs', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 591, e.id, 16, 50,
  'Notes', ''
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 765, e.id, 17, 1,
  '[Analista Financeiro] - Administração financeira', 'Conteúdo curricular sobre administração financeira.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 766, e.id, 17, 2,
  '[Analista Financeiro] - Análise de demonstrações', 'Conteúdo curricular sobre análise de demonstrações.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 767, e.id, 17, 3,
  '[Analista Financeiro] - Investimento', 'Conteúdo curricular sobre investimento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 768, e.id, 17, 4,
  '[Analista Financeiro] - Fluxo de caixa', 'Conteúdo curricular sobre fluxo de caixa.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 769, e.id, 17, 5,
  '[Analista Financeiro] - Capital', 'Conteúdo curricular sobre capital.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 770, e.id, 17, 6,
  '[Analista Financeiro] - Juros', 'Conteúdo curricular sobre juros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 771, e.id, 17, 7,
  '[Analista Financeiro] - Crédito', 'Conteúdo curricular sobre crédito.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 772, e.id, 17, 8,
  '[Analista Financeiro] - Tesouraria', 'Conteúdo curricular sobre tesouraria.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 773, e.id, 17, 9,
  '[Analista Financeiro] - Mercado financeiro', 'Conteúdo curricular sobre mercado financeiro.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 774, e.id, 17, 10,
  '[Contabilidade] - Tipos de empresas', 'Conteúdo curricular sobre tipos de empresas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 775, e.id, 17, 11,
  '[Contabilidade] - Legalização', 'Conteúdo curricular sobre legalização.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 776, e.id, 17, 12,
  '[Contabilidade] - Documentos fiscais', 'Conteúdo curricular sobre documentos fiscais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 777, e.id, 17, 13,
  '[Contabilidade] - Tributos', 'Conteúdo curricular sobre tributos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 778, e.id, 17, 14,
  '[Contabilidade] - Escrituração', 'Conteúdo curricular sobre escrituração.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 779, e.id, 17, 15,
  '[Contabilidade] - Demonstrações contábeis', 'Conteúdo curricular sobre demonstrações contábeis.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 780, e.id, 17, 16,
  '[Contabilidade] - Balanço patrimonial', 'Conteúdo curricular sobre balanço patrimonial.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 781, e.id, 17, 17,
  '[Contabilidade] - Lançamentos', 'Conteúdo curricular sobre lançamentos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 782, e.id, 17, 18,
  '[Contabilidade] - Análises contábeis', 'Conteúdo curricular sobre análises contábeis.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 783, e.id, 17, 19,
  '[Departamento Pessoal] - Direito do trabalho', 'Conteúdo curricular sobre direito do trabalho.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 784, e.id, 17, 20,
  '[Departamento Pessoal] - Contratação', 'Conteúdo curricular sobre contratação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 785, e.id, 17, 21,
  '[Departamento Pessoal] - Jornada', 'Conteúdo curricular sobre jornada.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 786, e.id, 17, 22,
  '[Departamento Pessoal] - Salário', 'Conteúdo curricular sobre salário.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 787, e.id, 17, 23,
  '[Departamento Pessoal] - Benefícios', 'Conteúdo curricular sobre benefícios.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 788, e.id, 17, 24,
  '[Departamento Pessoal] - FGTS', 'Conteúdo curricular sobre fGTS.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 789, e.id, 17, 25,
  '[Departamento Pessoal] - PIS', 'Conteúdo curricular sobre pIS.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 790, e.id, 17, 26,
  '[Departamento Pessoal] - Férias', 'Conteúdo curricular sobre férias.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 791, e.id, 17, 27,
  '[Departamento Pessoal] - 13º salário', 'Conteúdo curricular sobre 13º salário.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 792, e.id, 17, 28,
  '[Departamento Pessoal] - Rescisão', 'Conteúdo curricular sobre rescisão.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 793, e.id, 17, 29,
  '[Departamento Pessoal] - Seguro-desemprego', 'Conteúdo curricular sobre seguro-desemprego.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 794, e.id, 18, 1,
  '[Gestão de Empresas] - Comportamento organizacional', 'Conteúdo curricular sobre comportamento organizacional.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 795, e.id, 18, 2,
  '[Gestão de Empresas] - Gestão de empresas familiares', 'Conteúdo curricular sobre gestão de empresas familiares.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 796, e.id, 18, 3,
  '[Gestão de Empresas] - Convivência profissional com gestores', 'Conteúdo curricular sobre convivência profissional com gestores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 797, e.id, 18, 4,
  '[O empreendedorismo] - Perfil empreendedor', 'Conteúdo curricular sobre perfil empreendedor.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 798, e.id, 18, 5,
  '[O empreendedorismo] - Importância econômica', 'Conteúdo curricular sobre importância econômica.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 799, e.id, 18, 6,
  '[O empreendedorismo] - Científica', 'Conteúdo curricular sobre científica.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 800, e.id, 18, 7,
  '[O empreendedorismo] - Social do empreendedorismo', 'Conteúdo curricular sobre social do empreendedorismo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 801, e.id, 18, 8,
  '[O empreendedorismo] - Coaching', 'Conteúdo curricular sobre coaching.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 802, e.id, 18, 9,
  '[O empreendedorismo] - Mentoring', 'Conteúdo curricular sobre mentoring.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 803, e.id, 18, 10,
  '[O empreendedorismo] - Home office', 'Conteúdo curricular sobre home office.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 804, e.id, 18, 11,
  '[O empreendedorismo] - Coworking', 'Conteúdo curricular sobre coworking.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 805, e.id, 18, 12,
  '[O empreendedorismo] - Incubadoras', 'Conteúdo curricular sobre incubadoras.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 806, e.id, 18, 13,
  '[O empreendedorismo] - Networking', 'Conteúdo curricular sobre networking.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 807, e.id, 18, 14,
  '[O modelo de negócios] - Conceito', 'Conteúdo curricular sobre conceito.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 808, e.id, 18, 15,
  '[O modelo de negócios] - Finalidade do modelo de negócios', 'Conteúdo curricular sobre finalidade do modelo de negócios.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 809, e.id, 18, 16,
  '[O modelo de negócios] - Stakeholders', 'Conteúdo curricular sobre stakeholders.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 810, e.id, 18, 17,
  '[O modelo de negócios] - Participação de funcionários', 'Conteúdo curricular sobre participação de funcionários.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 811, e.id, 18, 18,
  '[O modelo de negócios] - Administradores', 'Conteúdo curricular sobre administradores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 812, e.id, 18, 19,
  '[O modelo de negócios] - Proprietários', 'Conteúdo curricular sobre proprietários.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 813, e.id, 18, 20,
  '[O modelo de negócios] - Clientes', 'Conteúdo curricular sobre clientes.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 814, e.id, 18, 21,
  '[O modelo de negócios] - Governo', 'Conteúdo curricular sobre governo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 815, e.id, 18, 22,
  '[O modelo de negócios] - Credores', 'Conteúdo curricular sobre credores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 816, e.id, 18, 23,
  '[O modelo de negócios] - Fornecedores', 'Conteúdo curricular sobre fornecedores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 817, e.id, 18, 24,
  '[O que é uma relação empresarial?] - Remuneração financeira', 'Conteúdo curricular sobre remuneração financeira.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 818, e.id, 18, 25,
  '[O que é uma relação empresarial?] - Objetos de troca', 'Conteúdo curricular sobre objetos de troca.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 819, e.id, 18, 26,
  '[O que é uma relação empresarial?] - Ambiente', 'Conteúdo curricular sobre ambiente.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 820, e.id, 18, 27,
  '[O que é uma relação empresarial?] - Marca', 'Conteúdo curricular sobre marca.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 821, e.id, 18, 28,
  '[O que é uma relação empresarial?] - Experiência', 'Conteúdo curricular sobre experiência.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 822, e.id, 18, 29,
  '[O que é uma relação empresarial?] - Retorno psicológico', 'Conteúdo curricular sobre retorno psicológico.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 823, e.id, 18, 30,
  '[O que é uma relação empresarial?] - Franquias', 'Conteúdo curricular sobre franquias.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 824, e.id, 18, 31,
  '[O que é uma relação empresarial?] - Startups', 'Conteúdo curricular sobre startups.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 825, e.id, 18, 32,
  '[O que é uma relação empresarial?] - Lojas virtuais', 'Conteúdo curricular sobre lojas virtuais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 826, e.id, 18, 33,
  '[A empresa] - Missão', 'Conteúdo curricular sobre missão.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 827, e.id, 18, 34,
  '[A empresa] - Visão', 'Conteúdo curricular sobre visão.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 828, e.id, 18, 35,
  '[A empresa] - Valores', 'Conteúdo curricular sobre valores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 829, e.id, 18, 36,
  '[A empresa] - Definição estratégica da empresa', 'Conteúdo curricular sobre definição estratégica da empresa.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 830, e.id, 18, 37,
  '[A empresa] - Gestão de contas a pagar', 'Conteúdo curricular sobre gestão de contas a pagar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 831, e.id, 18, 38,
  '[A empresa] - Contas a receber', 'Conteúdo curricular sobre contas a receber.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 832, e.id, 18, 39,
  '[A empresa] - Tesouraria', 'Conteúdo curricular sobre tesouraria.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 833, e.id, 18, 40,
  '[A empresa] - Almoxarifado', 'Conteúdo curricular sobre almoxarifado.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 834, e.id, 18, 41,
  '[Como financiar a sua empresa] - Empréstimos', 'Conteúdo curricular sobre empréstimos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 835, e.id, 18, 42,
  '[Como financiar a sua empresa] - Investidores-anjo', 'Conteúdo curricular sobre investidores-anjo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 836, e.id, 18, 43,
  '[Como financiar a sua empresa] - Crowdfunding', 'Conteúdo curricular sobre crowdfunding.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 837, e.id, 18, 44,
  '[Como financiar a sua empresa] - Programas de incentivo', 'Conteúdo curricular sobre programas de incentivo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 838, e.id, 18, 45,
  '[Como financiar a sua empresa] - Pesquisas quantitativa', 'Conteúdo curricular sobre pesquisas quantitativa.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 839, e.id, 18, 46,
  '[Como financiar a sua empresa] - Qualitativa', 'Conteúdo curricular sobre qualitativa.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 840, e.id, 18, 47,
  '[Como financiar a sua empresa] - Por observação', 'Conteúdo curricular sobre por observação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 841, e.id, 18, 48,
  '[Planejamento estratégico] - Cenário econômico', 'Conteúdo curricular sobre cenário econômico.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 842, e.id, 18, 49,
  '[Planejamento estratégico] - PIB', 'Conteúdo curricular sobre pIB.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 843, e.id, 18, 50,
  '[Planejamento estratégico] - Inflação', 'Conteúdo curricular sobre inflação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 844, e.id, 18, 51,
  '[Planejamento estratégico] - Desemprego e taxa de juros aplicados ao planejamento da empresa', 'Conteúdo curricular sobre desemprego e taxa de juros aplicados ao planejamento da empresa.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 845, e.id, 18, 52,
  '[O Produto] - Desenvolvimento de produtos', 'Conteúdo curricular sobre desenvolvimento de produtos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 846, e.id, 18, 53,
  '[O Produto] - Serviços', 'Conteúdo curricular sobre serviços.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 847, e.id, 18, 54,
  '[O Produto] - Identificação de problemas', 'Conteúdo curricular sobre identificação de problemas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 848, e.id, 18, 55,
  '[O Produto] - Pesquisa', 'Conteúdo curricular sobre pesquisa.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 849, e.id, 18, 56,
  '[O Produto] - Incubação', 'Conteúdo curricular sobre incubação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 850, e.id, 18, 57,
  '[O Produto] - Criatividade', 'Conteúdo curricular sobre criatividade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 851, e.id, 18, 58,
  '[O Produto] - Brainstorming', 'Conteúdo curricular sobre brainstorming.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 852, e.id, 18, 59,
  '[O Produto] - Inovação', 'Conteúdo curricular sobre inovação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 853, e.id, 18, 60,
  '[O Produto] - Métricas', 'Conteúdo curricular sobre métricas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 854, e.id, 18, 61,
  '[A Marca] - Conceito', 'Conteúdo curricular sobre conceito.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 855, e.id, 18, 62,
  '[A Marca] - Criação de marcas', 'Conteúdo curricular sobre criação de marcas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 856, e.id, 18, 63,
  '[A Marca] - Nome', 'Conteúdo curricular sobre nome.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 857, e.id, 18, 64,
  '[A Marca] - Símbolo', 'Conteúdo curricular sobre símbolo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 858, e.id, 18, 65,
  '[A Marca] - Cores', 'Conteúdo curricular sobre cores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 859, e.id, 18, 66,
  '[A Marca] - Tipografia e critérios de exclusividade e identidade', 'Conteúdo curricular sobre tipografia e critérios de exclusividade e identidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 860, e.id, 18, 67,
  '[O registro de marcas] - Tipos de marca', 'Conteúdo curricular sobre tipos de marca.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 861, e.id, 18, 68,
  '[O registro de marcas] - Etapas de registro', 'Conteúdo curricular sobre etapas de registro.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 862, e.id, 18, 69,
  '[O registro de marcas] - Posicionamento', 'Conteúdo curricular sobre posicionamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 863, e.id, 18, 70,
  '[O registro de marcas] - Público-alvo', 'Conteúdo curricular sobre público-alvo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 864, e.id, 18, 71,
  '[O registro de marcas] - Promessa central', 'Conteúdo curricular sobre promessa central.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 865, e.id, 18, 72,
  '[O registro de marcas] - Brand equity', 'Conteúdo curricular sobre brand equity.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 866, e.id, 18, 73,
  '[O registro de marcas] - Relação com o consumidor', 'Conteúdo curricular sobre relação com o consumidor.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 867, e.id, 18, 74,
  '[A Produção] - Administração científica', 'Conteúdo curricular sobre administração científica.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 868, e.id, 18, 75,
  '[A Produção] - Fordismo', 'Conteúdo curricular sobre fordismo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 869, e.id, 18, 76,
  '[A Produção] - Toyotismo', 'Conteúdo curricular sobre toyotismo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 870, e.id, 18, 77,
  '[A Produção] - Automação', 'Conteúdo curricular sobre automação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 871, e.id, 18, 78,
  '[A Produção] - Eliminação de desperdícios', 'Conteúdo curricular sobre eliminação de desperdícios.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 872, e.id, 18, 79,
  '[A Produção] - Kanban', 'Conteúdo curricular sobre kanban.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 873, e.id, 18, 80,
  '[A Produção] - Ferramentas de produção', 'Conteúdo curricular sobre ferramentas de produção.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 874, e.id, 18, 81,
  '[A Produção] - PDCA', 'Conteúdo curricular sobre pDCA.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 875, e.id, 18, 82,
  '[A Produção] - Balanced Scorecard', 'Conteúdo curricular sobre balanced Scorecard.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 876, e.id, 18, 83,
  '[Qualidade] - Six Sigma', 'Conteúdo curricular sobre six Sigma.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 877, e.id, 18, 84,
  '[Qualidade] - Sete ferramentas da qualidade', 'Conteúdo curricular sobre sete ferramentas da qualidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 878, e.id, 18, 85,
  '[Qualidade] - Fluxograma', 'Conteúdo curricular sobre fluxograma.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 879, e.id, 18, 86,
  '[Qualidade] - Ishikawa', 'Conteúdo curricular sobre ishikawa.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 880, e.id, 18, 87,
  '[Qualidade] - Folhas de verificação', 'Conteúdo curricular sobre folhas de verificação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 881, e.id, 18, 88,
  '[Qualidade] - Pareto', 'Conteúdo curricular sobre pareto.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 882, e.id, 18, 89,
  '[Qualidade] - Histogramas', 'Conteúdo curricular sobre histogramas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 883, e.id, 18, 90,
  '[Qualidade] - Controle estatístico', 'Conteúdo curricular sobre controle estatístico.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 884, e.id, 18, 91,
  '[Qualidade] - Certificação ISO', 'Conteúdo curricular sobre certificação ISO.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 885, e.id, 18, 92,
  '[Os Recursos Humanos] - Gestão de pessoas', 'Conteúdo curricular sobre gestão de pessoas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 886, e.id, 18, 93,
  '[Os Recursos Humanos] - Competências', 'Conteúdo curricular sobre competências.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 887, e.id, 18, 94,
  '[Os Recursos Humanos] - Contratação', 'Conteúdo curricular sobre contratação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 888, e.id, 18, 95,
  '[Os Recursos Humanos] - Treinamento', 'Conteúdo curricular sobre treinamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 889, e.id, 18, 96,
  '[Os Recursos Humanos] - Motivação', 'Conteúdo curricular sobre motivação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 890, e.id, 18, 97,
  '[Os Recursos Humanos] - Avaliação de desempenho', 'Conteúdo curricular sobre avaliação de desempenho.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 891, e.id, 18, 98,
  '[Os Recursos Humanos] - Comunicação', 'Conteúdo curricular sobre comunicação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 892, e.id, 18, 99,
  '[Os Recursos Humanos] - Coaching', 'Conteúdo curricular sobre coaching.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 893, e.id, 18, 100,
  '[Os Recursos Humanos] - Retenção de talentos', 'Conteúdo curricular sobre retenção de talentos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 894, e.id, 18, 101,
  '[O Papel da Inteligência Emocional] - Controle emocional', 'Conteúdo curricular sobre controle emocional.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 895, e.id, 18, 102,
  '[O Papel da Inteligência Emocional] - Criatividade', 'Conteúdo curricular sobre criatividade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 896, e.id, 18, 103,
  '[O Papel da Inteligência Emocional] - Empatia', 'Conteúdo curricular sobre empatia.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 897, e.id, 18, 104,
  '[O Papel da Inteligência Emocional] - Resiliência', 'Conteúdo curricular sobre resiliência.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 898, e.id, 18, 105,
  '[O Papel da Inteligência Emocional] - Relações interpessoais no ambiente profissional', 'Conteúdo curricular sobre relações interpessoais no ambiente profissional.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 899, e.id, 18, 106,
  '[Liderança] - Estilos de liderança', 'Conteúdo curricular sobre estilos de liderança.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 900, e.id, 18, 107,
  '[Liderança] - Gestão de conflitos', 'Conteúdo curricular sobre gestão de conflitos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 901, e.id, 18, 108,
  '[Liderança] - Relacionamento com pessoas difíceis', 'Conteúdo curricular sobre relacionamento com pessoas difíceis.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 902, e.id, 18, 109,
  '[Liderança] - Perfis de personalidade', 'Conteúdo curricular sobre perfis de personalidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 903, e.id, 18, 110,
  '[A Ética] - Ética', 'Conteúdo curricular sobre ética.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 904, e.id, 18, 111,
  '[A Ética] - Moral', 'Conteúdo curricular sobre moral.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 905, e.id, 18, 112,
  '[A Ética] - Princípios', 'Conteúdo curricular sobre princípios.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 906, e.id, 18, 113,
  '[A Ética] - Códigos de conduta', 'Conteúdo curricular sobre códigos de conduta.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 907, e.id, 18, 114,
  '[A Ética] - Responsabilidade social', 'Conteúdo curricular sobre responsabilidade social.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 908, e.id, 18, 115,
  '[A Ética] - Ambiental', 'Conteúdo curricular sobre ambiental.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 909, e.id, 18, 116,
  '[A Ética] - Combate à poluição', 'Conteúdo curricular sobre combate à poluição.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 910, e.id, 18, 117,
  '[A Ética] - Pegada ecológica', 'Conteúdo curricular sobre pegada ecológica.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 18 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 911, e.id, 19, 1,
  '[Introdução] - Apresentação das novidades do AutoCAD 2016', 'Conteúdo curricular sobre apresentação das novidades do AutoCAD 2016.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 912, e.id, 19, 2,
  '[Conhecendo o AutoCAD 2016] - Inicialização', 'Conteúdo curricular sobre inicialização.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 913, e.id, 19, 3,
  '[Conhecendo o AutoCAD 2016] - Interface', 'Conteúdo curricular sobre interface.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 914, e.id, 19, 4,
  '[Conhecendo o AutoCAD 2016] - Área de trabalho', 'Conteúdo curricular sobre área de trabalho.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 915, e.id, 19, 5,
  '[Conhecendo o AutoCAD 2016] - Ribbon', 'Conteúdo curricular sobre ribbon.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 916, e.id, 19, 6,
  '[Conhecendo o AutoCAD 2016] - ViewCube', 'Conteúdo curricular sobre viewCube.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 917, e.id, 19, 7,
  '[Conhecendo o AutoCAD 2016] - Linha de comandos', 'Conteúdo curricular sobre linha de comandos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 918, e.id, 19, 8,
  '[Conhecendo o AutoCAD 2016] - Barra de status', 'Conteúdo curricular sobre barra de status.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 919, e.id, 19, 9,
  '[Conhecendo o AutoCAD 2016] - Opções', 'Conteúdo curricular sobre opções.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 920, e.id, 19, 10,
  '[Conhecendo o AutoCAD 2016] - Unidades', 'Conteúdo curricular sobre unidades.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 921, e.id, 19, 11,
  '[Conhecendo o AutoCAD 2016] - Formas de acessar comandos', 'Conteúdo curricular sobre formas de acessar comandos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 922, e.id, 19, 12,
  '[Manipulação de Arquivos] - Criação', 'Conteúdo curricular sobre criação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 923, e.id, 19, 13,
  '[Manipulação de Arquivos] - Salvamento', 'Conteúdo curricular sobre salvamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 924, e.id, 19, 14,
  '[Manipulação de Arquivos] - Abertura', 'Conteúdo curricular sobre abertura.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 925, e.id, 19, 15,
  '[Manipulação de Arquivos] - Fechamento de arquivos', 'Conteúdo curricular sobre fechamento de arquivos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 926, e.id, 19, 16,
  '[Coordenadas] - Uso de coordenadas retangulares absolutas', 'Conteúdo curricular sobre uso de coordenadas retangulares absolutas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 927, e.id, 19, 17,
  '[Coordenadas] - Retangulares relativas', 'Conteúdo curricular sobre retangulares relativas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 928, e.id, 19, 18,
  '[Coordenadas] - Polares relativas', 'Conteúdo curricular sobre polares relativas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 929, e.id, 19, 19,
  '[Comandos de Visualização (Zoom)] - Zoom em tempo real', 'Conteúdo curricular sobre zoom em tempo real.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 930, e.id, 19, 20,
  '[Comandos de Visualização (Zoom)] - Panorâmico', 'Conteúdo curricular sobre panorâmico.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 931, e.id, 19, 21,
  '[Comandos de Visualização (Zoom)] - Por janela', 'Conteúdo curricular sobre por janela.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 932, e.id, 19, 22,
  '[Comandos de Visualização (Zoom)] - Anterior', 'Conteúdo curricular sobre anterior.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 933, e.id, 19, 23,
  '[Comandos de Visualização (Zoom)] - Extensão total', 'Conteúdo curricular sobre extensão total.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 934, e.id, 19, 24,
  '[Comandos de Desenho] - Criação de linhas', 'Conteúdo curricular sobre criação de linhas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 935, e.id, 19, 25,
  '[Comandos de Desenho] - Círculos', 'Conteúdo curricular sobre círculos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 936, e.id, 19, 26,
  '[Comandos de Desenho] - Arcos', 'Conteúdo curricular sobre arcos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 937, e.id, 19, 27,
  '[Comandos de Desenho] - Retângulos', 'Conteúdo curricular sobre retângulos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 938, e.id, 19, 28,
  '[Comandos de Desenho] - Polylines', 'Conteúdo curricular sobre polylines.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 939, e.id, 19, 29,
  '[Comandos de Desenho] - Elipses', 'Conteúdo curricular sobre elipses.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 940, e.id, 19, 30,
  '[Comandos de Desenho] - Polígonos', 'Conteúdo curricular sobre polígonos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 941, e.id, 19, 31,
  '[Comandos de Desenho] - Hachuras por diferentes métodos', 'Conteúdo curricular sobre hachuras por diferentes métodos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 942, e.id, 19, 32,
  '[Desenhando com Precisão] - Recursos de precisão ORTHOMODE', 'Conteúdo curricular sobre recursos de precisão ORTHOMODE.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 943, e.id, 19, 33,
  '[Desenhando com Precisão] - OSNAP', 'Conteúdo curricular sobre oSNAP.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 944, e.id, 19, 34,
  '[Desenhando com Precisão] - POLAR', 'Conteúdo curricular sobre pOLAR.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 945, e.id, 19, 35,
  '[Desenhando com Precisão] - DYNMODE', 'Conteúdo curricular sobre dYNMODE.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 946, e.id, 19, 36,
  '[Desenhando com Precisão] - AUTOSNAP', 'Conteúdo curricular sobre aUTOSNAP.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 947, e.id, 19, 37,
  '[Formas de Seleção dos Objetos] - Seleção direta', 'Conteúdo curricular sobre seleção direta.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 948, e.id, 19, 38,
  '[Formas de Seleção dos Objetos] - Janelas de seleção', 'Conteúdo curricular sobre janelas de seleção.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 949, e.id, 19, 39,
  '[Formas de Seleção dos Objetos] - Laços', 'Conteúdo curricular sobre laços.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 950, e.id, 19, 40,
  '[Formas de Seleção dos Objetos] - Fence', 'Conteúdo curricular sobre fence.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 951, e.id, 19, 41,
  '[Formas de Seleção dos Objetos] - Seleção rápida', 'Conteúdo curricular sobre seleção rápida.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 952, e.id, 19, 42,
  '[Formas de Seleção dos Objetos] - Seleção cíclica', 'Conteúdo curricular sobre seleção cíclica.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 953, e.id, 19, 43,
  '[Formas de Seleção dos Objetos] - Tudo', 'Conteúdo curricular sobre tudo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 954, e.id, 19, 44,
  '[Formas de Seleção dos Objetos] - Anterior', 'Conteúdo curricular sobre anterior.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 955, e.id, 19, 45,
  '[Formas de Seleção dos Objetos] - Último', 'Conteúdo curricular sobre último.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 956, e.id, 19, 46,
  '[Layers (Camadas)] - Criação', 'Conteúdo curricular sobre criação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 957, e.id, 19, 47,
  '[Layers (Camadas)] - Gerenciamento de camadas', 'Conteúdo curricular sobre gerenciamento de camadas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 958, e.id, 19, 48,
  '[Layers (Camadas)] - Propriedades', 'Conteúdo curricular sobre propriedades.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 959, e.id, 19, 49,
  '[Layers (Camadas)] - Viewports', 'Conteúdo curricular sobre viewports.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 960, e.id, 19, 50,
  '[Layers (Camadas)] - Bloqueio', 'Conteúdo curricular sobre bloqueio.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 961, e.id, 19, 51,
  '[Layers (Camadas)] - Isolamento', 'Conteúdo curricular sobre isolamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 962, e.id, 19, 52,
  '[Layers (Camadas)] - Congelamento', 'Conteúdo curricular sobre congelamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 963, e.id, 19, 53,
  '[Layers (Camadas)] - Projetos com layers', 'Conteúdo curricular sobre projetos com layers.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 964, e.id, 19, 54,
  '[Comandos de Edição] - Apagar', 'Conteúdo curricular sobre apagar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 965, e.id, 19, 55,
  '[Comandos de Edição] - Desfazer', 'Conteúdo curricular sobre desfazer.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 966, e.id, 19, 56,
  '[Comandos de Edição] - Refazer', 'Conteúdo curricular sobre refazer.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 967, e.id, 19, 57,
  '[Comandos de Edição] - Editar polylines', 'Conteúdo curricular sobre editar polylines.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 968, e.id, 19, 58,
  '[Comandos de Edição] - Juntar', 'Conteúdo curricular sobre juntar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 969, e.id, 19, 59,
  '[Comandos de Edição] - Explodir', 'Conteúdo curricular sobre explodir.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 970, e.id, 19, 60,
  '[Comandos de Edição] - Copiar', 'Conteúdo curricular sobre copiar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 971, e.id, 19, 61,
  '[Comandos de Edição] - Aparar', 'Conteúdo curricular sobre aparar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 972, e.id, 19, 62,
  '[Comandos de Edição] - Estender', 'Conteúdo curricular sobre estender.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 973, e.id, 19, 63,
  '[Comandos de Edição] - Mover', 'Conteúdo curricular sobre mover.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 974, e.id, 19, 64,
  '[Comandos de Edição] - Arredondar', 'Conteúdo curricular sobre arredondar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 975, e.id, 19, 65,
  '[Comandos de Edição] - Chanfrar', 'Conteúdo curricular sobre chanfrar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 976, e.id, 19, 66,
  '[Comandos de Edição] - Espelhar', 'Conteúdo curricular sobre espelhar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 977, e.id, 19, 67,
  '[Comandos de Edição] - Alongar', 'Conteúdo curricular sobre alongar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 978, e.id, 19, 68,
  '[Comandos de Edição] - Esticar', 'Conteúdo curricular sobre esticar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 979, e.id, 19, 69,
  '[Comandos de Edição] - Rotacionar', 'Conteúdo curricular sobre rotacionar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 980, e.id, 19, 70,
  '[Comandos de Edição] - Alinhar', 'Conteúdo curricular sobre alinhar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 981, e.id, 19, 71,
  '[Comandos de Edição] - Escalar', 'Conteúdo curricular sobre escalar.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 982, e.id, 19, 72,
  '[Comandos de Edição] - Criar matrizes', 'Conteúdo curricular sobre criar matrizes.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 983, e.id, 19, 73,
  '[Criação e Manipulação de Blocos] - Criação', 'Conteúdo curricular sobre criação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 984, e.id, 19, 74,
  '[Criação e Manipulação de Blocos] - Inserção de blocos', 'Conteúdo curricular sobre inserção de blocos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 985, e.id, 19, 75,
  '[Criação e Manipulação de Blocos] - Uso do DesignCenter', 'Conteúdo curricular sobre uso do DesignCenter.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 986, e.id, 19, 76,
  '[Criação e Manipulação de Blocos] - Aplicação em projeto civil', 'Conteúdo curricular sobre aplicação em projeto civil.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 987, e.id, 19, 77,
  '[Averiguação de Medidas] - Medição de distância', 'Conteúdo curricular sobre medição de distância.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 988, e.id, 19, 78,
  '[Averiguação de Medidas] - Raio', 'Conteúdo curricular sobre raio.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 989, e.id, 19, 79,
  '[Averiguação de Medidas] - Ângulo', 'Conteúdo curricular sobre ângulo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 990, e.id, 19, 80,
  '[Averiguação de Medidas] - Área', 'Conteúdo curricular sobre área.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 991, e.id, 19, 81,
  '[Averiguação de Medidas] - Incluindo áreas de polylines', 'Conteúdo curricular sobre incluindo áreas de polylines.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 992, e.id, 19, 82,
  '[Averiguação de Medidas] - Totalização de áreas', 'Conteúdo curricular sobre totalização de áreas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 993, e.id, 19, 83,
  '[Criação de Textos] - Criação', 'Conteúdo curricular sobre criação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 994, e.id, 19, 84,
  '[Criação de Textos] - Alinhamento', 'Conteúdo curricular sobre alinhamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 995, e.id, 19, 85,
  '[Criação de Textos] - Edição de textos', 'Conteúdo curricular sobre edição de textos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 996, e.id, 19, 86,
  '[Criação de Textos] - Além da configuração de estilos de texto', 'Conteúdo curricular sobre além da configuração de estilos de texto.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 997, e.id, 19, 87,
  '[Trabalhando com Layouts] - Manipulação de layouts', 'Conteúdo curricular sobre manipulação de layouts.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 998, e.id, 19, 88,
  '[Trabalhando com Layouts] - Viewports', 'Conteúdo curricular sobre viewports.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 999, e.id, 19, 89,
  '[Trabalhando com Layouts] - Controle de escalas e desenvolvimento de etapas de projetos mecânicos e civis', 'Conteúdo curricular sobre controle de escalas e desenvolvimento de etapas de projetos mecânicos e civis.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1000, e.id, 19, 90,
  '[Dimensionamento] - Cotas lineares', 'Conteúdo curricular sobre cotas lineares.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1001, e.id, 19, 91,
  '[Dimensionamento] - Alinhadas', 'Conteúdo curricular sobre alinhadas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1002, e.id, 19, 92,
  '[Dimensionamento] - Angulares', 'Conteúdo curricular sobre angulares.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1003, e.id, 19, 93,
  '[Dimensionamento] - De arco', 'Conteúdo curricular sobre de arco.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1004, e.id, 19, 94,
  '[Dimensionamento] - Raio', 'Conteúdo curricular sobre raio.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1005, e.id, 19, 95,
  '[Dimensionamento] - Diâmetro', 'Conteúdo curricular sobre diâmetro.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1006, e.id, 19, 96,
  '[Dimensionamento] - Ordenadas', 'Conteúdo curricular sobre ordenadas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1007, e.id, 19, 97,
  '[Dimensionamento] - Contínuas', 'Conteúdo curricular sobre contínuas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1008, e.id, 19, 98,
  '[Dimensionamento] - Rápidas', 'Conteúdo curricular sobre rápidas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1009, e.id, 19, 99,
  '[Dimensionamento] - Além de estilos de dimensão', 'Conteúdo curricular sobre além de estilos de dimensão.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1010, e.id, 19, 100,
  '[Impressão e Otimização dos Projetos] - Impressão', 'Conteúdo curricular sobre impressão.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1011, e.id, 19, 101,
  '[Impressão e Otimização dos Projetos] - Templates', 'Conteúdo curricular sobre templates.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1012, e.id, 19, 102,
  '[Impressão e Otimização dos Projetos] - Limpeza com Purge e finalização de projetos civis e mecânicos', 'Conteúdo curricular sobre limpeza com Purge e finalização de projetos civis e mecânicos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 19 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1013, e.id, 20, 1,
  '[¡Arranca con el español!] - Clase 1', 'Unidade inicial de introdução ao idioma espanhol.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1014, e.id, 20, 2,
  '[¡Arranca con el español!] - Clase 2', 'Unidade inicial de introdução ao idioma espanhol.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1015, e.id, 20, 3,
  '[¡Arranca con el español!] - Clase 3', 'Unidade inicial de introdução ao idioma espanhol.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1016, e.id, 20, 4,
  '[¡Arranca con el español!] - Clase 4', 'Unidade inicial de introdução ao idioma espanhol.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1017, e.id, 20, 5,
  '[La vida cada día] - Clase 1', 'Vocabulário e comunicação relacionados à vida cotidiana.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1018, e.id, 20, 6,
  '[La vida cada día] - Clase 2', 'Vocabulário e comunicação relacionados à vida cotidiana.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1019, e.id, 20, 7,
  '[La vida cada día] - Clase 3', 'Vocabulário e comunicação relacionados à vida cotidiana.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1020, e.id, 20, 8,
  '[La vida cada día] - Clase 4', 'Vocabulário e comunicação relacionados à vida cotidiana.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1021, e.id, 20, 9,
  '[¡Tengo hambre!] - Clase 1', 'Comunicação em situações relacionadas à alimentação e à fome.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1022, e.id, 20, 10,
  '[¡Tengo hambre!] - Clase 2', 'Comunicação em situações relacionadas à alimentação e à fome.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1023, e.id, 20, 11,
  '[¡Tengo hambre!] - Clase 3', 'Comunicação em situações relacionadas à alimentação e à fome.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1024, e.id, 20, 12,
  '[¡Tengo hambre!] - Clase 4', 'Comunicação em situações relacionadas à alimentação e à fome.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1025, e.id, 20, 13,
  '[¡Somos así!] - Clase 1', 'Expressões para falar sobre características e identidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1026, e.id, 20, 14,
  '[¡Somos así!] - Clase 2', 'Expressões para falar sobre características e identidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1027, e.id, 20, 15,
  '[¡Somos así!] - Clase 3', 'Expressões para falar sobre características e identidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1028, e.id, 20, 16,
  '[¡Somos así!] - Clase 4', 'Expressões para falar sobre características e identidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1029, e.id, 20, 17,
  '[¿Dónde queda?] - Clase 1', 'Perguntas e orientações para localizar lugares.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1030, e.id, 20, 18,
  '[¿Dónde queda?] - Clase 2', 'Perguntas e orientações para localizar lugares.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1031, e.id, 20, 19,
  '[¿Dónde queda?] - Clase 3', 'Perguntas e orientações para localizar lugares.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1032, e.id, 20, 20,
  '[¿Dónde queda?] - Clase 4', 'Perguntas e orientações para localizar lugares.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1033, e.id, 20, 21,
  '[¡Vamos de fiesta!] - Clase 1', 'Comunicação e vocabulário associados a festas e celebrações.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1034, e.id, 20, 22,
  '[¡Vamos de fiesta!] - Clase 2', 'Comunicação e vocabulário associados a festas e celebrações.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1035, e.id, 20, 23,
  '[¡Vamos de fiesta!] - Clase 3', 'Comunicação e vocabulário associados a festas e celebrações.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1036, e.id, 20, 24,
  '[¡Vamos de fiesta!] - Clase 4', 'Comunicação e vocabulário associados a festas e celebrações.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1037, e.id, 20, 25,
  '[¡Viva las vacaciones!] - Clase 1', 'Vocabulário e situações de férias.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1038, e.id, 20, 26,
  '[¡Viva las vacaciones!] - Clase 2', 'Vocabulário e situações de férias.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1039, e.id, 20, 27,
  '[¡Viva las vacaciones!] - Clase 3', 'Vocabulário e situações de férias.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1040, e.id, 20, 28,
  '[¡Viva las vacaciones!] - Clase 4', 'Vocabulário e situações de férias.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1041, e.id, 20, 29,
  '[En otros tiempos] - Clase 1', 'Comunicação sobre acontecimentos e contextos de outros tempos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1042, e.id, 20, 30,
  '[En otros tiempos] - Clase 2', 'Comunicação sobre acontecimentos e contextos de outros tempos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1043, e.id, 20, 31,
  '[En otros tiempos] - Clase 3', 'Comunicação sobre acontecimentos e contextos de outros tempos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1044, e.id, 20, 32,
  '[En otros tiempos] - Clase 4', 'Comunicação sobre acontecimentos e contextos de outros tempos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1045, e.id, 20, 33,
  '[¿Qué ha pasado?] - Clase 1', 'Perguntas e relatos sobre acontecimentos ocorridos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1046, e.id, 20, 34,
  '[¿Qué ha pasado?] - Clase 2', 'Perguntas e relatos sobre acontecimentos ocorridos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1047, e.id, 20, 35,
  '[¿Qué ha pasado?] - Clase 3', 'Perguntas e relatos sobre acontecimentos ocorridos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1048, e.id, 20, 36,
  '[¿Qué ha pasado?] - Clase 4', 'Perguntas e relatos sobre acontecimentos ocorridos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1049, e.id, 20, 37,
  '[¡Ojalá que hayas aprendido!] - Clase 1', 'Unidade final de consolidação e revisão da aprendizagem.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1050, e.id, 20, 38,
  '[¡Ojalá que hayas aprendido!] - Clase 2', 'Unidade final de consolidação e revisão da aprendizagem.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1051, e.id, 20, 39,
  '[¡Ojalá que hayas aprendido!] - Clase 3', 'Unidade final de consolidação e revisão da aprendizagem.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1052, e.id, 20, 40,
  '[¡Ojalá que hayas aprendido!] - Clase 4', 'Unidade final de consolidação e revisão da aprendizagem.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 20 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1053, e.id, 21, 1,
  '[Conceitos Básicos] - Bases de dados', 'Conteúdo curricular sobre bases de dados.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1054, e.id, 21, 2,
  '[Conceitos Básicos] - Pastas de trabalho compartilhadas', 'Conteúdo curricular sobre pastas de trabalho compartilhadas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1055, e.id, 21, 3,
  '[Conceitos Básicos] - Controle de alterações', 'Conteúdo curricular sobre controle de alterações.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1056, e.id, 21, 4,
  '[Conceitos Básicos] - Conflitos', 'Conteúdo curricular sobre conflitos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1057, e.id, 21, 5,
  '[Conceitos Básicos] - Encerramento do compartilhamento', 'Conteúdo curricular sobre encerramento do compartilhamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1058, e.id, 21, 6,
  '[Funções] - Funções financeiras', 'Conteúdo curricular sobre funções financeiras.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1059, e.id, 21, 7,
  '[Funções] - De informação', 'Conteúdo curricular sobre de informação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1060, e.id, 21, 8,
  '[Funções] - Pesquisa', 'Conteúdo curricular sobre pesquisa.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1061, e.id, 21, 9,
  '[Funções] - Referência', 'Conteúdo curricular sobre referência.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1062, e.id, 21, 10,
  '[Funções] - Matemática', 'Conteúdo curricular sobre matemática.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1063, e.id, 21, 11,
  '[Funções] - Trigonometria', 'Conteúdo curricular sobre trigonometria.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1064, e.id, 21, 12,
  '[Funções] - Texto', 'Conteúdo curricular sobre texto.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1065, e.id, 21, 13,
  '[Funções] - Data', 'Conteúdo curricular sobre data.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1066, e.id, 21, 14,
  '[Funções] - Hora', 'Conteúdo curricular sobre hora.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1067, e.id, 21, 15,
  '[Funções] - Estatística', 'Conteúdo curricular sobre estatística.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1068, e.id, 21, 16,
  '[Manipulando Dados] - Proteção', 'Conteúdo curricular sobre proteção.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1069, e.id, 21, 17,
  '[Manipulando Dados] - Validação', 'Conteúdo curricular sobre validação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1070, e.id, 21, 18,
  '[Manipulando Dados] - Listas', 'Conteúdo curricular sobre listas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1071, e.id, 21, 19,
  '[Manipulando Dados] - Formatação condicional', 'Conteúdo curricular sobre formatação condicional.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1072, e.id, 21, 20,
  '[Manipulando Dados] - Personalizada', 'Conteúdo curricular sobre personalizada.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1073, e.id, 21, 21,
  '[Manipulando Dados] - Importação', 'Conteúdo curricular sobre importação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1074, e.id, 21, 22,
  '[Manipulando Dados] - Exportação', 'Conteúdo curricular sobre exportação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1075, e.id, 21, 23,
  '[Manipulando Dados] - Conexões', 'Conteúdo curricular sobre conexões.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1076, e.id, 21, 24,
  '[Manipulando Dados] - Fontes externas', 'Conteúdo curricular sobre fontes externas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1077, e.id, 21, 25,
  '[Gerenciando Informações] - Criação e formatação de tabelas e tabelas dinâmicas', 'Conteúdo curricular sobre criação e formatação de tabelas e tabelas dinâmicas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1078, e.id, 21, 26,
  '[Gerenciando Informações] - Segmentação', 'Conteúdo curricular sobre segmentação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1079, e.id, 21, 27,
  '[Gerenciando Informações] - Gráficos', 'Conteúdo curricular sobre gráficos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1080, e.id, 21, 28,
  '[Gerenciando Informações] - Modelo de dados', 'Conteúdo curricular sobre modelo de dados.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1081, e.id, 21, 29,
  '[Gerenciando Informações] - Power Pivot', 'Conteúdo curricular sobre power Pivot.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1082, e.id, 21, 30,
  '[Gerenciando Informações] - Filtros', 'Conteúdo curricular sobre filtros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1083, e.id, 21, 31,
  '[Gerenciando Informações] - Subtotais', 'Conteúdo curricular sobre subtotais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1084, e.id, 21, 32,
  '[Gerenciando Informações] - Solver', 'Conteúdo curricular sobre solver.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1085, e.id, 21, 33,
  '[Gerenciando Informações] - XML', 'Conteúdo curricular sobre xML.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1086, e.id, 21, 34,
  '[Gerenciando Informações] - Cenários', 'Conteúdo curricular sobre cenários.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1087, e.id, 21, 35,
  '[Macros] - Criação', 'Conteúdo curricular sobre criação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1088, e.id, 21, 36,
  '[Macros] - Gravação', 'Conteúdo curricular sobre gravação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1089, e.id, 21, 37,
  '[Macros] - Execução', 'Conteúdo curricular sobre execução.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1090, e.id, 21, 38,
  '[Macros] - Edição de macros', 'Conteúdo curricular sobre edição de macros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1091, e.id, 21, 39,
  '[Macros] - Guia Desenvolvedor', 'Conteúdo curricular sobre guia Desenvolvedor.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1092, e.id, 21, 40,
  '[Macros] - Visual Basic', 'Conteúdo curricular sobre visual Basic.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1093, e.id, 21, 41,
  '[Macros] - Código', 'Conteúdo curricular sobre código.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1094, e.id, 21, 42,
  '[Macros] - Salvamento de arquivos com macros', 'Conteúdo curricular sobre salvamento de arquivos com macros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1095, e.id, 21, 43,
  '[Programação VBA] - Variáveis', 'Conteúdo curricular sobre variáveis.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1096, e.id, 21, 44,
  '[Programação VBA] - Tipos de dados', 'Conteúdo curricular sobre tipos de dados.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1097, e.id, 21, 45,
  '[Programação VBA] - Funções de texto', 'Conteúdo curricular sobre funções de texto.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1098, e.id, 21, 46,
  '[Programação VBA] - Data', 'Conteúdo curricular sobre data.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1099, e.id, 21, 47,
  '[Programação VBA] - Matemática', 'Conteúdo curricular sobre matemática.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1100, e.id, 21, 48,
  '[Programação VBA] - Operadores', 'Conteúdo curricular sobre operadores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1101, e.id, 21, 49,
  '[Programação VBA] - Comparações', 'Conteúdo curricular sobre comparações.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1102, e.id, 21, 50,
  '[Programação VBA] - Estruturas condicionais', 'Conteúdo curricular sobre estruturas condicionais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1103, e.id, 21, 51,
  '[Programação VBA] - De repetição', 'Conteúdo curricular sobre de repetição.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1104, e.id, 21, 52,
  '[Caixas de Diálogo] - Uso de INPUTBOX', 'Conteúdo curricular sobre uso de INPUTBOX.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1105, e.id, 21, 53,
  '[Caixas de Diálogo] - MSGBOX', 'Conteúdo curricular sobre mSGBOX.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1106, e.id, 21, 54,
  '[Caixas de Diálogo] - Mensagens', 'Conteúdo curricular sobre mensagens.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1107, e.id, 21, 55,
  '[Caixas de Diálogo] - Decisões', 'Conteúdo curricular sobre decisões.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1108, e.id, 21, 56,
  '[Caixas de Diálogo] - Formatação', 'Conteúdo curricular sobre formatação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1109, e.id, 21, 57,
  '[Caixas de Diálogo] - Concatenação', 'Conteúdo curricular sobre concatenação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1110, e.id, 21, 58,
  '[Caixas de Diálogo] - Quebra de linhas', 'Conteúdo curricular sobre quebra de linhas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1111, e.id, 21, 59,
  '[Formulários] - Criação de formulários no VBA', 'Conteúdo curricular sobre criação de formulários no VBA.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1112, e.id, 21, 60,
  '[Formulários] - Controles', 'Conteúdo curricular sobre controles.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1113, e.id, 21, 61,
  '[Formulários] - Código', 'Conteúdo curricular sobre código.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1114, e.id, 21, 62,
  '[Formulários] - Interface', 'Conteúdo curricular sobre interface.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1115, e.id, 21, 63,
  '[Formulários] - Planilha de dados', 'Conteúdo curricular sobre planilha de dados.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1116, e.id, 21, 64,
  '[Formulários] - Proteção do formulário', 'Conteúdo curricular sobre proteção do formulário.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1117, e.id, 21, 65,
  '[Aplicativos] - Criação de banco de dados', 'Conteúdo curricular sobre criação de banco de dados.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1118, e.id, 21, 66,
  '[Aplicativos] - Interface de formulários', 'Conteúdo curricular sobre interface de formulários.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1119, e.id, 21, 67,
  '[Aplicativos] - Controles', 'Conteúdo curricular sobre controles.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1120, e.id, 21, 68,
  '[Aplicativos] - Consultas', 'Conteúdo curricular sobre consultas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1121, e.id, 21, 69,
  '[Aplicativos] - Cadastros', 'Conteúdo curricular sobre cadastros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1122, e.id, 21, 70,
  '[Aplicativos] - Integração com código', 'Conteúdo curricular sobre integração com código.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1123, e.id, 21, 71,
  '[Exercícios Práticos] - Exercícios de juros', 'Conteúdo curricular sobre exercícios de juros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1124, e.id, 21, 72,
  '[Exercícios Práticos] - Listas de dados', 'Conteúdo curricular sobre listas de dados.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1125, e.id, 21, 73,
  '[Exercícios Práticos] - Formatação condicional', 'Conteúdo curricular sobre formatação condicional.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1126, e.id, 21, 74,
  '[Exercícios Práticos] - Tabelas', 'Conteúdo curricular sobre tabelas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1127, e.id, 21, 75,
  '[Exercícios Práticos] - Gráficos dinâmicos', 'Conteúdo curricular sobre gráficos dinâmicos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1128, e.id, 21, 76,
  '[Exercícios Práticos] - Filtros', 'Conteúdo curricular sobre filtros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1129, e.id, 21, 77,
  '[Exercícios Práticos] - Subtotais', 'Conteúdo curricular sobre subtotais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1130, e.id, 21, 78,
  '[Exercícios Práticos] - Macros', 'Conteúdo curricular sobre macros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1131, e.id, 21, 79,
  '[Exercícios Práticos] - Índices', 'Conteúdo curricular sobre índices.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1132, e.id, 21, 80,
  '[Exercícios Práticos] - Aplicativos', 'Conteúdo curricular sobre aplicativos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 21 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1133, e.id, 22, 1,
  '[Apresentação] - A necessidade da fotografia', 'Conteúdo curricular sobre a necessidade da fotografia.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1134, e.id, 22, 2,
  '[Apresentação] - A terminologia câmera/câmara', 'Conteúdo curricular sobre a terminologia câmera/câmara.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1135, e.id, 22, 3,
  '[Apresentação] - A transição da prata ao silício', 'Conteúdo curricular sobre a transição da prata ao silício.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1136, e.id, 22, 4,
  '[Dicas] - Reúne questões', 'Conteúdo curricular sobre reúne questões.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1137, e.id, 22, 5,
  '[Dicas] - Orientações práticas sobre fotografia digital', 'Conteúdo curricular sobre orientações práticas sobre fotografia digital.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1138, e.id, 22, 6,
  '[Dicas] - Pixels', 'Conteúdo curricular sobre pixels.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1139, e.id, 22, 7,
  '[Dicas] - Sensores', 'Conteúdo curricular sobre sensores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1140, e.id, 22, 8,
  '[Dicas] - Formatos', 'Conteúdo curricular sobre formatos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1141, e.id, 22, 9,
  '[Dicas] - Armazenamento', 'Conteúdo curricular sobre armazenamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1142, e.id, 22, 10,
  '[Dicas] - Foco', 'Conteúdo curricular sobre foco.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1143, e.id, 22, 11,
  '[Dicas] - Luz', 'Conteúdo curricular sobre luz.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1144, e.id, 22, 12,
  '[Dicas] - Acessórios', 'Conteúdo curricular sobre acessórios.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1145, e.id, 22, 13,
  '[Cronologia] - A evolução da câmera escura', 'Conteúdo curricular sobre a evolução da câmera escura.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1146, e.id, 22, 14,
  '[Cronologia] - A cronologia da fotografia', 'Conteúdo curricular sobre a cronologia da fotografia.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1147, e.id, 22, 15,
  '[Qualidade e Resolução] - Sensores CCD', 'Conteúdo curricular sobre sensores CCD.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1148, e.id, 22, 16,
  '[Qualidade e Resolução] - CMOS', 'Conteúdo curricular sobre cMOS.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1149, e.id, 22, 17,
  '[Qualidade e Resolução] - Resolução', 'Conteúdo curricular sobre resolução.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1150, e.id, 22, 18,
  '[Qualidade e Resolução] - Tamanho', 'Conteúdo curricular sobre tamanho.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1151, e.id, 22, 19,
  '[Qualidade e Resolução] - Qualidade de imagem', 'Conteúdo curricular sobre qualidade de imagem.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1152, e.id, 22, 20,
  '[Câmeras Digitais] - Tipos de cartões', 'Conteúdo curricular sobre tipos de cartões.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1153, e.id, 22, 21,
  '[Câmeras Digitais] - Memória', 'Conteúdo curricular sobre memória.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1154, e.id, 22, 22,
  '[Câmeras Digitais] - Flash', 'Conteúdo curricular sobre flash.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1155, e.id, 22, 23,
  '[Câmeras Digitais] - Sensores', 'Conteúdo curricular sobre sensores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1156, e.id, 22, 24,
  '[Câmeras Digitais] - Objetivas', 'Conteúdo curricular sobre objetivas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1157, e.id, 22, 25,
  '[Câmeras Digitais] - Filtros', 'Conteúdo curricular sobre filtros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1158, e.id, 22, 26,
  '[Câmeras Digitais] - Cuidados com câmeras digitais', 'Conteúdo curricular sobre cuidados com câmeras digitais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1159, e.id, 22, 27,
  '[Lentes] - Distância focal', 'Conteúdo curricular sobre distância focal.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1160, e.id, 22, 28,
  '[Lentes] - Zoom', 'Conteúdo curricular sobre zoom.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1161, e.id, 22, 29,
  '[Lentes] - Tipos de lentes', 'Conteúdo curricular sobre tipos de lentes.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1162, e.id, 22, 30,
  '[Lentes] - Suas aplicações', 'Conteúdo curricular sobre suas aplicações.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1163, e.id, 22, 31,
  '[Ajustes de Exposição] - Abertura', 'Conteúdo curricular sobre abertura.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1164, e.id, 22, 32,
  '[Ajustes de Exposição] - Velocidade', 'Conteúdo curricular sobre velocidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1165, e.id, 22, 33,
  '[Ajustes de Exposição] - Obturador', 'Conteúdo curricular sobre obturador.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1166, e.id, 22, 34,
  '[Ajustes de Exposição] - ISO', 'Conteúdo curricular sobre iSO.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1167, e.id, 22, 35,
  '[Ajustes de Exposição] - Fotômetro', 'Conteúdo curricular sobre fotômetro.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1168, e.id, 22, 36,
  '[Ajustes de Exposição] - Modos de exposição', 'Conteúdo curricular sobre modos de exposição.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1169, e.id, 22, 37,
  '[Ajustes de Exposição] - Histograma', 'Conteúdo curricular sobre histograma.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1170, e.id, 22, 38,
  '[O Balanço de Branco na Fotografia] - O uso do balanço de branco em diferentes situações de iluminação', 'Conteúdo curricular sobre o uso do balanço de branco em diferentes situações de iluminação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1171, e.id, 22, 39,
  '[Arquivos de Imagem] - RAW', 'Conteúdo curricular sobre rAW.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1172, e.id, 22, 40,
  '[Arquivos de Imagem] - Pixels', 'Conteúdo curricular sobre pixels.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1173, e.id, 22, 41,
  '[Arquivos de Imagem] - Resolução', 'Conteúdo curricular sobre resolução.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1174, e.id, 22, 42,
  '[Arquivos de Imagem] - Compressão', 'Conteúdo curricular sobre compressão.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1175, e.id, 22, 43,
  '[Arquivos de Imagem] - Formatos e diferenças entre filme e fotografia digital', 'Conteúdo curricular sobre formatos e diferenças entre filme e fotografia digital.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1176, e.id, 22, 44,
  '[Ingressando na Nova Tecnologia] - Filme', 'Conteúdo curricular sobre filme.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1177, e.id, 22, 45,
  '[Ingressando na Nova Tecnologia] - Sensor', 'Conteúdo curricular sobre sensor.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1178, e.id, 22, 46,
  '[Ingressando na Nova Tecnologia] - Vantagens das câmeras digitais', 'Conteúdo curricular sobre vantagens das câmeras digitais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1179, e.id, 22, 47,
  '[Ingressando na Nova Tecnologia] - Cor', 'Conteúdo curricular sobre cor.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1180, e.id, 22, 48,
  '[Ingressando na Nova Tecnologia] - CCD/CMOS', 'Conteúdo curricular sobre cCD/CMOS.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1181, e.id, 22, 49,
  '[Ingressando na Nova Tecnologia] - Diafragma', 'Conteúdo curricular sobre diafragma.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1182, e.id, 22, 50,
  '[Ingressando na Nova Tecnologia] - Obturador', 'Conteúdo curricular sobre obturador.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1183, e.id, 22, 51,
  '[Fotografia Digital] - Escolha da câmera', 'Conteúdo curricular sobre escolha da câmera.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1184, e.id, 22, 52,
  '[Fotografia Digital] - ISO', 'Conteúdo curricular sobre iSO.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1185, e.id, 22, 53,
  '[Fotografia Digital] - Abertura', 'Conteúdo curricular sobre abertura.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1186, e.id, 22, 54,
  '[Fotografia Digital] - Profundidade de campo', 'Conteúdo curricular sobre profundidade de campo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1187, e.id, 22, 55,
  '[Fotografia Digital] - Obturador', 'Conteúdo curricular sobre obturador.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1188, e.id, 22, 56,
  '[Fotografia Digital] - Noções básicas da fotografia digital', 'Conteúdo curricular sobre noções básicas da fotografia digital.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1189, e.id, 22, 57,
  '[Revisão de Conceitos] - Exposição', 'Conteúdo curricular sobre exposição.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1190, e.id, 22, 58,
  '[Revisão de Conceitos] - Diafragma', 'Conteúdo curricular sobre diafragma.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1191, e.id, 22, 59,
  '[Revisão de Conceitos] - Velocidade', 'Conteúdo curricular sobre velocidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1192, e.id, 22, 60,
  '[Revisão de Conceitos] - Distância focal', 'Conteúdo curricular sobre distância focal.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1193, e.id, 22, 61,
  '[Revisão de Conceitos] - ISO', 'Conteúdo curricular sobre iSO.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1194, e.id, 22, 62,
  '[Revisão de Conceitos] - Melhoria prática das fotografias', 'Conteúdo curricular sobre melhoria prática das fotografias.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1195, e.id, 22, 63,
  '[Composição Fotográfica] - Enquadramento', 'Conteúdo curricular sobre enquadramento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1196, e.id, 22, 64,
  '[Composição Fotográfica] - Texturas', 'Conteúdo curricular sobre texturas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1197, e.id, 22, 65,
  '[Composição Fotográfica] - Cores', 'Conteúdo curricular sobre cores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1198, e.id, 22, 66,
  '[Composição Fotográfica] - Regras compositivas', 'Conteúdo curricular sobre regras compositivas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1199, e.id, 22, 67,
  '[Composição Fotográfica] - Análise de fotos', 'Conteúdo curricular sobre análise de fotos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1200, e.id, 22, 68,
  '[Composição Fotográfica] - Estética fotográfica', 'Conteúdo curricular sobre estética fotográfica.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1201, e.id, 22, 69,
  '[Sensibilidade e Ruído] - ISO', 'Conteúdo curricular sobre iSO.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1202, e.id, 22, 70,
  '[Sensibilidade e Ruído] - Preservação digital', 'Conteúdo curricular sobre preservação digital.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1203, e.id, 22, 71,
  '[Sensibilidade e Ruído] - Ruído', 'Conteúdo curricular sobre ruído.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1204, e.id, 22, 72,
  '[Sensibilidade e Ruído] - Memória iconográfica', 'Conteúdo curricular sobre memória iconográfica.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1205, e.id, 22, 73,
  '[Operando Câmeras Digitais] - Acompanhamento', 'Conteúdo curricular sobre acompanhamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1206, e.id, 22, 74,
  '[Operando Câmeras Digitais] - Leis da percepção', 'Conteúdo curricular sobre leis da percepção.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1207, e.id, 22, 75,
  '[Operando Câmeras Digitais] - Equivalências', 'Conteúdo curricular sobre equivalências.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1208, e.id, 22, 76,
  '[Operando Câmeras Digitais] - Sensores', 'Conteúdo curricular sobre sensores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1209, e.id, 22, 77,
  '[Operando Câmeras Digitais] - Uso prático de câmeras digitais', 'Conteúdo curricular sobre uso prático de câmeras digitais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1210, e.id, 22, 78,
  '[A Melhor Câmera é Aquela que Você Acha Boa] - Mercado de trabalho', 'Conteúdo curricular sobre mercado de trabalho.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1211, e.id, 22, 79,
  '[A Melhor Câmera é Aquela que Você Acha Boa] - Profissão', 'Conteúdo curricular sobre profissão.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1212, e.id, 22, 80,
  '[A Melhor Câmera é Aquela que Você Acha Boa] - Capacitação', 'Conteúdo curricular sobre capacitação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1213, e.id, 22, 81,
  '[A Melhor Câmera é Aquela que Você Acha Boa] - Empreendedorismo', 'Conteúdo curricular sobre empreendedorismo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1214, e.id, 22, 82,
  '[A Melhor Câmera é Aquela que Você Acha Boa] - Marketing', 'Conteúdo curricular sobre marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1215, e.id, 22, 83,
  '[A Melhor Câmera é Aquela que Você Acha Boa] - Orçamento fotográfico', 'Conteúdo curricular sobre orçamento fotográfico.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1216, e.id, 22, 84,
  '[História da Fotografia no Brasil] - A chegada', 'Conteúdo curricular sobre a chegada.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1217, e.id, 22, 85,
  '[História da Fotografia no Brasil] - O desenvolvimento histórico da fotografia no Brasil', 'Conteúdo curricular sobre o desenvolvimento histórico da fotografia no Brasil.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1218, e.id, 22, 86,
  '[Cronograma da Fotografia Digital] - Sobre futuro profissional', 'Conteúdo curricular sobre sobre futuro profissional.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1219, e.id, 22, 87,
  '[Cronograma da Fotografia Digital] - Direitos autorais', 'Conteúdo curricular sobre direitos autorais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1220, e.id, 22, 88,
  '[Cronograma da Fotografia Digital] - Mercado', 'Conteúdo curricular sobre mercado.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1221, e.id, 22, 89,
  '[Cronograma da Fotografia Digital] - Organização da carreira fotográfica', 'Conteúdo curricular sobre organização da carreira fotográfica.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1222, e.id, 22, 90,
  '[Avaliação] - Avaliação dos conteúdos apresentados no curso', 'Conteúdo curricular sobre avaliação dos conteúdos apresentados no curso.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 22 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1223, e.id, 23, 1,
  'Introdução ao Adobe Illustrator', 'Apresenta pranchetas, espaços de trabalho e grupos de painéis.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1224, e.id, 23, 2,
  'Formas Geométricas Primitivas', 'Ensina a criar, mover e dimensionar formas, polígonos, estrelas, retângulos arredondados e grades.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1225, e.id, 23, 3,
  'Personalizando Contornos', 'Trabalha linhas, arcos, espirais e grades retangulares e polares.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1226, e.id, 23, 4,
  'Trabalhando com Símbolos', 'Apresenta linhas, bordas e criação de símbolos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1227, e.id, 23, 5,
  'Utilizando a Ferramenta Caneta', 'Pratica a criação de traçados com a ferramenta Caneta.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1228, e.id, 23, 6,
  'Ferramenta de Seleção Direta', 'Ensina a selecionar e editar pontos e segmentos diretamente.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1229, e.id, 23, 7,
  'Vetorização', 'Explica o conceito e a prática de vetorização.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1230, e.id, 23, 8,
  'Convertendo Bitmaps', 'Trabalha a conversão de imagens bitmap em elementos vetoriais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1231, e.id, 23, 9,
  'Utilizando a Ferramenta Texto', 'Apresenta criação e edição de texto no Illustrator.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1232, e.id, 23, 10,
  'Camadas', 'Explica o conceito e a utilização de camadas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1233, e.id, 23, 11,
  'Efeitos de Preenchimento', 'Aplica efeitos de preenchimento em objetos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1234, e.id, 23, 12,
  'Efeitos de Contorno', 'Aplica efeitos e personalizações de contorno.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1235, e.id, 23, 13,
  'Introdução aos Objetos em 3D', 'Introduz a criação e manipulação de objetos tridimensionais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1236, e.id, 23, 14,
  'Mapeamento de Objetos em 3D', 'Ensina a mapear elementos sobre objetos tridimensionais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1237, e.id, 23, 15,
  'Preenchimento Gradiente', 'Trabalha a criação e edição de gradientes.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1238, e.id, 23, 16,
  'Ferramenta Malha', 'Introduz o uso da ferramenta Malha.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1239, e.id, 23, 17,
  'Ferramenta Malha — Parte 2', 'Aprofunda a aplicação e edição de malhas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1240, e.id, 23, 18,
  'Deformando Objetos', 'Explora ferramentas de deformação, mesclagem, personalização 3D e agrupamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1241, e.id, 23, 19,
  'Preenchimento Personalizado', 'Cria e aplica preenchimentos personalizados.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1242, e.id, 23, 20,
  'Opacidade e Transparência', 'Trabalha opacidade e transparência em objetos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 23 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1243, e.id, 24, 1,
  'Introdução', 'Apresenta a área de trabalho do InDesign.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1244, e.id, 24, 2,
  'Caixas', 'Trabalha caixas, ferramentas de desenho, régua e elementos do InDesign.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1245, e.id, 24, 3,
  'Paletas Swatches e Stroke', 'Apresenta as paletas de amostras de cor e contornos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1246, e.id, 24, 4,
  'Unidades de Medida', 'Aborda orientação da página, sobreposição, agrupamento, fixação de objetos e salvamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1247, e.id, 24, 5,
  'Texto de Espaço Reservado', 'Ensina preenchimento de texto, seleção e criação de letra capitular.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1248, e.id, 24, 6,
  'Listas', 'Trabalha conta-gotas, efeitos e divisão de texto em colunas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1249, e.id, 24, 7,
  'Redimensionando Caixas de Texto', 'Redimensiona caixas de texto com transformação livre.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1250, e.id, 24, 8,
  'Cores Gradientes', 'Aplica gradientes, colagem no local e opções de canto.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1251, e.id, 24, 9,
  'Escala', 'Trabalha escala, alinhamento e Pathfinder.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1252, e.id, 24, 10,
  'Opções do Quadro de Texto', 'Configura transparência, tom e contornos de texto.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1253, e.id, 24, 11,
  'Página Mestre', 'Aborda páginas mestras, links, numeração de páginas e exportação de projetos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1254, e.id, 24, 12,
  'Coletor e Posicionador de Conteúdo', 'Apresenta coleta de conteúdo, links em frames, layouts alternativo e líquido e publicação digital.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 24 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1255, e.id, 25, 1,
  '[Introdução] - Algoritmos', 'Conteúdo curricular sobre algoritmos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1256, e.id, 25, 2,
  '[Introdução] - Programas', 'Conteúdo curricular sobre programas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1257, e.id, 25, 3,
  '[Introdução] - Compiladores', 'Conteúdo curricular sobre compiladores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1258, e.id, 25, 4,
  '[Introdução] - Pseudolinguagem', 'Conteúdo curricular sobre pseudolinguagem.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1259, e.id, 25, 5,
  '[Introdução] - Testes de mesa', 'Conteúdo curricular sobre testes de mesa.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1260, e.id, 25, 6,
  '[Introdução] - Boas práticas', 'Conteúdo curricular sobre boas práticas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1261, e.id, 25, 7,
  '[Diagrama de Bloco] - Simbologia', 'Conteúdo curricular sobre simbologia.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1262, e.id, 25, 8,
  '[Diagrama de Bloco] - Outros símbolos usados em diagramas de bloco', 'Conteúdo curricular sobre outros símbolos usados em diagramas de bloco.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1263, e.id, 25, 9,
  '[Dados] - Tipos de dados', 'Conteúdo curricular sobre tipos de dados.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1264, e.id, 25, 10,
  '[Dados] - Variáveis', 'Conteúdo curricular sobre variáveis.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1265, e.id, 25, 11,
  '[Dados] - Atributos', 'Conteúdo curricular sobre atributos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1266, e.id, 25, 12,
  '[Dados] - Escopos', 'Conteúdo curricular sobre escopos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1267, e.id, 25, 13,
  '[Dados] - Constantes', 'Conteúdo curricular sobre constantes.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1268, e.id, 25, 14,
  '[Operadores] - Operadores aritméticos', 'Conteúdo curricular sobre operadores aritméticos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1269, e.id, 25, 15,
  '[Operadores] - Relacionais', 'Conteúdo curricular sobre relacionais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1270, e.id, 25, 16,
  '[Operadores] - Lógicos', 'Conteúdo curricular sobre lógicos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1271, e.id, 25, 17,
  '[Operadores] - Tabelas-verdade', 'Conteúdo curricular sobre tabelas-verdade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1272, e.id, 25, 18,
  '[Operadores] - Prioridade', 'Conteúdo curricular sobre prioridade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1273, e.id, 25, 19,
  '[Estruturas Condicionais] - Decisões SE', 'Conteúdo curricular sobre decisões SE.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1274, e.id, 25, 20,
  '[Estruturas Condicionais] - SE...ENTÃO...SENÃO', 'Conteúdo curricular sobre sE...ENTÃO...SENÃO.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1275, e.id, 25, 21,
  '[Estruturas Condicionais] - SELECIONE', 'Conteúdo curricular sobre sELECIONE.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1276, e.id, 25, 22,
  '[Estruturas Condicionais] - Estruturas de repetição', 'Conteúdo curricular sobre estruturas de repetição.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1277, e.id, 25, 23,
  '[Estruturas de Dados] - Vetores', 'Conteúdo curricular sobre vetores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1278, e.id, 25, 24,
  '[Estruturas de Dados] - Matrizes', 'Conteúdo curricular sobre matrizes.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1279, e.id, 25, 25,
  '[Estruturas de Dados] - Registros', 'Conteúdo curricular sobre registros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1280, e.id, 25, 26,
  '[Estruturas de Dados] - Conjuntos e operações de leitura e escrita', 'Conteúdo curricular sobre conjuntos e operações de leitura e escrita.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1281, e.id, 25, 27,
  '[Sub-rotinas] - Procedimentos', 'Conteúdo curricular sobre procedimentos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1282, e.id, 25, 28,
  '[Sub-rotinas] - Parâmetros', 'Conteúdo curricular sobre parâmetros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1283, e.id, 25, 29,
  '[Sub-rotinas] - Passagem de parâmetros', 'Conteúdo curricular sobre passagem de parâmetros.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1284, e.id, 25, 30,
  '[Sub-rotinas] - Funções', 'Conteúdo curricular sobre funções.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1285, e.id, 25, 31,
  '[Estruturas de Dados Avançadas] - Listas', 'Conteúdo curricular sobre listas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1286, e.id, 25, 32,
  '[Estruturas de Dados Avançadas] - Listas encadeadas', 'Conteúdo curricular sobre listas encadeadas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1287, e.id, 25, 33,
  '[Estruturas de Dados Avançadas] - Circulares', 'Conteúdo curricular sobre circulares.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1288, e.id, 25, 34,
  '[Estruturas de Dados Avançadas] - Filas', 'Conteúdo curricular sobre filas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1289, e.id, 25, 35,
  '[Estruturas de Dados Avançadas] - Pilhas', 'Conteúdo curricular sobre pilhas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1290, e.id, 25, 36,
  '[Estruturas de Dados Avançadas] - Árvores', 'Conteúdo curricular sobre árvores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1291, e.id, 25, 37,
  '[Arquivos] - Declaração', 'Conteúdo curricular sobre declaração.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1292, e.id, 25, 38,
  '[Arquivos] - Manipulação', 'Conteúdo curricular sobre manipulação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1293, e.id, 25, 39,
  '[Arquivos] - Abertura', 'Conteúdo curricular sobre abertura.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1294, e.id, 25, 40,
  '[Arquivos] - Cópia', 'Conteúdo curricular sobre cópia.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1295, e.id, 25, 41,
  '[Arquivos] - Gravação', 'Conteúdo curricular sobre gravação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1296, e.id, 25, 42,
  '[Arquivos] - Fechamento', 'Conteúdo curricular sobre fechamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1297, e.id, 25, 43,
  '[Arquivos] - Exclusão de arquivos', 'Conteúdo curricular sobre exclusão de arquivos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1298, e.id, 25, 44,
  '[Praticando a Programação na Linguagem C] - Comandos', 'Conteúdo curricular sobre comandos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1299, e.id, 25, 45,
  '[Praticando a Programação na Linguagem C] - Variáveis', 'Conteúdo curricular sobre variáveis.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1300, e.id, 25, 46,
  '[Praticando a Programação na Linguagem C] - Condicionais', 'Conteúdo curricular sobre condicionais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1301, e.id, 25, 47,
  '[Praticando a Programação na Linguagem C] - Repetição', 'Conteúdo curricular sobre repetição.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1302, e.id, 25, 48,
  '[Praticando a Programação na Linguagem C] - Vetores', 'Conteúdo curricular sobre vetores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1303, e.id, 25, 49,
  '[Praticando a Programação na Linguagem C] - Arquivos', 'Conteúdo curricular sobre arquivos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1304, e.id, 25, 50,
  '[Praticando a Programação na Linguagem C] - Compilação em C', 'Conteúdo curricular sobre compilação em C.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1305, e.id, 25, 51,
  '[Conceitos Básicos sobre Programação Orientada a Objetos] - Abstração', 'Conteúdo curricular sobre abstração.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1306, e.id, 25, 52,
  '[Conceitos Básicos sobre Programação Orientada a Objetos] - Classes', 'Conteúdo curricular sobre classes.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1307, e.id, 25, 53,
  '[Conceitos Básicos sobre Programação Orientada a Objetos] - Herança', 'Conteúdo curricular sobre herança.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1308, e.id, 25, 54,
  '[Conceitos Básicos sobre Programação Orientada a Objetos] - Encapsulamento', 'Conteúdo curricular sobre encapsulamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1309, e.id, 25, 55,
  '[Conceitos Básicos sobre Programação Orientada a Objetos] - Polimorfismo', 'Conteúdo curricular sobre polimorfismo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1310, e.id, 25, 56,
  '[Conceitos Básicos sobre Programação Orientada a Objetos] - Generalização', 'Conteúdo curricular sobre generalização.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1311, e.id, 25, 57,
  '[Conceitos Básicos sobre Programação Orientada a Objetos] - Relacionamentos', 'Conteúdo curricular sobre relacionamentos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 25 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1312, e.id, 26, 1,
  'Photoshop CC', 'Apresenta a interface e os tipos de arquivos do Photoshop.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1313, e.id, 26, 2,
  'Réguas e Grades', 'Trabalha grades, réguas, menu Janela e painel de ajustes.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1314, e.id, 26, 3,
  'Formas Básicas', 'Ensina a criar formas predefinidas e elipses.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1315, e.id, 26, 4,
  'Camadas', 'Aborda painel, ocultação, ordem, bloqueio, sobreposição, opacidade e duplicação de camadas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1316, e.id, 26, 5,
  'Ferramenta Carimbo', 'Trabalha Carimbo, Zoom e ajuste de tela.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1317, e.id, 26, 6,
  'Ajustes de Cores e Imagens I', 'Aplica Varinha Mágica, Aresta, Suave, Difusão, Inverter, Selecionar e Matiz/Saturação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1318, e.id, 26, 7,
  'Ajustes de Cores e Imagens II', 'Trabalha ajustes de cor, opção Control e ferramenta Colorir.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1319, e.id, 26, 8,
  'Ajustes de Cores e Imagens III', 'Aplica Limiar e Adobe Bridge.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1320, e.id, 26, 9,
  'Redimensionamento I', 'Redimensiona tela e conteúdo e subtrai seleções.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1321, e.id, 26, 10,
  'Redimensionamento II', 'Trabalha nova seleção, subtração, proteção, recorte e recorte por comando.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1322, e.id, 26, 11,
  'Ferramenta de Texto', 'Adiciona e formata textos, estilos e cores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1323, e.id, 26, 12,
  'Imagem Panorâmica I', 'Monta imagem panorâmica, ajusta desenho e automatiza o processo.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1324, e.id, 26, 13,
  'Imagem Panorâmica II', 'Trabalha formato JPEG e ferramenta Recompor.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1325, e.id, 26, 14,
  'Content-Aware Fill', 'Aplica preenchimento sensível ao conteúdo, destaque, textura e seleção retangular.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1326, e.id, 26, 15,
  'Alterando a Cor dos Olhos', 'Modifica a cor dos olhos com a ferramenta Olhos Vermelhos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1327, e.id, 26, 16,
  'Filtro de Imagem', 'Aplica filtros de imagem e desfoque.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1328, e.id, 26, 17,
  'Filtro Ponto de Fuga', 'Seleciona, clona e transforma imagens dentro do ponto de fuga.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1329, e.id, 26, 18,
  'Envelhecendo Imagens', 'Aplica filtro Ruído, intensidade e organização para envelhecer imagens.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1330, e.id, 26, 19,
  'Copiando Objetos entre Imagens', 'Copia um objeto de uma imagem para outra usando seleção circular.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1331, e.id, 26, 20,
  'Exportação de Imagens', 'Exporta imagens, identifica formatos e compara arquivos salvos.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 26 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1332, e.id, 27, 1,
  'Introdução à Gestão de Vendas', 'Introduz os fundamentos da gestão de vendas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1333, e.id, 27, 2,
  'A Arte de Vender I', 'Apresenta princípios iniciais da arte de vender.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1334, e.id, 27, 3,
  'A Arte de Vender II', 'Aprofunda técnicas e práticas de vendas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1335, e.id, 27, 4,
  'Abertura de Mercado e Qualificação', 'Aborda abertura de mercado e qualificação comercial.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1336, e.id, 27, 5,
  'Qualificação dos Possíveis Clientes', 'Trata da identificação e qualificação de clientes potenciais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1337, e.id, 27, 6,
  'Planejamento de Vendas', 'Apresenta planejamento aplicado às vendas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1338, e.id, 27, 7,
  'Apresentação de Vendas', 'Orienta a preparação e execução de apresentações comerciais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1339, e.id, 27, 8,
  'Customer Success', 'Introduz práticas de sucesso do cliente.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1340, e.id, 27, 9,
  'Psicologia na Venda', 'Aplica fundamentos psicológicos ao processo de venda.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1341, e.id, 27, 10,
  'Enfrentando Objeções', 'Trabalha técnicas para lidar com objeções.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1342, e.id, 27, 11,
  'Negociação e Técnicas de Fechamento em Vendas', 'Aborda negociação e fechamento comercial.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1343, e.id, 27, 12,
  'Os Cenários de uma Negociação', 'Analisa diferentes cenários de negociação.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1344, e.id, 27, 13,
  'Estilos Comportamentais', 'Apresenta estilos de comportamento relevantes para vendas.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1345, e.id, 27, 14,
  'Identificando as Necessidades do Cliente', 'Ensina a reconhecer necessidades do cliente.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1346, e.id, 27, 15,
  'Comunicação', 'Apresenta fundamentos da comunicação profissional.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1347, e.id, 27, 16,
  'Técnicas de Oratória e de Avaliação Corporal', 'Trabalha oratória e avaliação da linguagem corporal.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1348, e.id, 27, 17,
  'Feedback', 'Aborda princípios e práticas de feedback.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1349, e.id, 27, 18,
  'Meritocracia', 'Discute meritocracia no contexto organizacional.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1350, e.id, 27, 19,
  'Organização, Formação e Treinamento de uma Força de Vendas', 'Estrutura equipes comerciais e seu treinamento.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1351, e.id, 27, 20,
  'Treinamento em Vendas', 'Trata do desenvolvimento e capacitação de vendedores.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1352, e.id, 27, 21,
  'A Importância do Planejamento Estratégico', 'Explica a relevância do planejamento estratégico.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1353, e.id, 27, 22,
  'Direcionamento das Operações de Vendas', 'Orienta a condução das operações comerciais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1354, e.id, 27, 23,
  'Apresentação de Venda Pessoal', 'Trabalha apresentações em vendas pessoais.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1355, e.id, 27, 24,
  'Marketing', 'Introduz os fundamentos de marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1356, e.id, 27, 25,
  'Marketing no Brasil', 'Contextualiza o marketing no mercado brasileiro.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1357, e.id, 27, 26,
  'Consumidor', 'Estuda o consumidor no contexto de marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1358, e.id, 27, 27,
  'O Ambiente do Marketing', 'Analisa fatores do ambiente de marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1359, e.id, 27, 28,
  'Mapa de Oportunidades', 'Orienta o mapeamento de oportunidades de mercado.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1360, e.id, 27, 29,
  'Pesquisa de Marketing', 'Apresenta fundamentos da pesquisa de marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1361, e.id, 27, 30,
  'Tipos de Marketing', 'Diferencia os principais tipos de marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1362, e.id, 27, 31,
  'Composto de Marketing ou Mix de Marketing', 'Explica os componentes do mix de marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1363, e.id, 27, 32,
  'Praça', 'Aborda distribuição e praça no mix de marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1364, e.id, 27, 33,
  'Promoção', 'Trata da promoção dentro do composto de marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1365, e.id, 27, 34,
  'Propaganda e Publicidade', 'Apresenta conceitos de propaganda e publicidade.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1366, e.id, 27, 35,
  'A Marca', 'Estuda fundamentos e valor da marca.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1367, e.id, 27, 36,
  'Processos', 'Aborda processos relacionados à atividade de marketing.'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 27 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1368, e.id, 28, 1,
  'Sistema operacional', 'Sistema operacional'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1369, e.id, 28, 2,
  'Windows Explorer', 'Windows Explorer'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1370, e.id, 28, 3,
  'Trabalhando com arquivos', 'Trabalhando com arquivos'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1371, e.id, 28, 4,
  'Funções Aero', 'Funções Aero'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1372, e.id, 28, 5,
  'Menu Iniciar', 'Menu Iniciar'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1373, e.id, 28, 6,
  'Copilot', 'Copilot'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1374, e.id, 28, 7,
  'Desinstalando programas e criando novos usuários', 'Desinstalando programas e criando novos usuários'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1375, e.id, 28, 8,
  'Notas Autoadesivas', 'Notas Autoadesivas'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1376, e.id, 28, 9,
  'Calculadora', 'Calculadora'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1377, e.id, 28, 10,
  'Área de transferência', 'Área de transferência'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1378, e.id, 28, 11,
  'Visualizador de imagens do Windows', 'Visualizador de imagens do Windows'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1379, e.id, 28, 12,
  'Paint', 'Paint'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1380, e.id, 28, 13,
  'Windows Media Player 12', 'Windows Media Player 12'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1381, e.id, 28, 14,
  'Personalização', 'Personalização'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1382, e.id, 28, 15,
  'Relógio do sistema e lixeira', 'Relógio do sistema e lixeira'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1383, e.id, 28, 16,
  'Firewall do Windows 11', 'Firewall do Windows 11'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1384, e.id, 28, 17,
  'Office 365', 'Office 365'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1385, e.id, 28, 18,
  'Formatando texto usando a Barra de Formatação', 'Formatando texto usando a Barra de Formatação'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1386, e.id, 28, 19,
  'Trabalhando com a página', 'Trabalhando com a página'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1387, e.id, 28, 20,
  'Imprimir', 'Imprimir'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1388, e.id, 28, 21,
  'Marcadores e Numeração', 'Marcadores e Numeração'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1389, e.id, 28, 22,
  'Espaçamento de caracteres, Colunas e Capitular', 'Espaçamento de caracteres, Colunas e Capitular'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1390, e.id, 28, 23,
  'Símbolos, desenho e Caixa de texto', 'Símbolos, desenho e Caixa de texto'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1391, e.id, 28, 24,
  'Trabalhando com tabelas e Bordas', 'Trabalhando com tabelas e Bordas'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1392, e.id, 28, 25,
  'Localizar, Substituir, Ir Para e Cabeçalho/Rodapé', 'Localizar, Substituir, Ir Para e Cabeçalho/Rodapé'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1393, e.id, 28, 26,
  'WordArt e Atalhos de teclado do MS Word', 'WordArt e Atalhos de teclado do MS Word'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1394, e.id, 28, 27,
  'Microsoft Excel – Introdução', 'Microsoft Excel – Introdução'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1395, e.id, 28, 28,
  'Fazendo cálculos no MS Excel', 'Fazendo cálculos no MS Excel'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1396, e.id, 28, 29,
  'Fórmula condicional', 'Fórmula condicional'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1397, e.id, 28, 30,
  'Gráficos no Excel', 'Gráficos no Excel'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1398, e.id, 28, 31,
  'Microsoft PowerPoint – Introdução', 'Microsoft PowerPoint – Introdução'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1399, e.id, 28, 32,
  'Barra de menus do PowerPoint', 'Barra de menus do PowerPoint'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1400, e.id, 28, 33,
  'Trabalhando com uma apresentação', 'Trabalhando com uma apresentação'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1401, e.id, 28, 34,
  'Gráficos no PowerPoint', 'Gráficos no PowerPoint'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1402, e.id, 28, 35,
  'Configurar página', 'Configurar página'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1403, e.id, 28, 36,
  'Animando apresentações', 'Animando apresentações'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1404, e.id, 28, 37,
  'Apresentando um arquivo criado no PowerPoint', 'Apresentando um arquivo criado no PowerPoint'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1405, e.id, 28, 38,
  'Aplicando seu conhecimento', 'Aplicando seu conhecimento'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1406, e.id, 28, 39,
  'O que é Internet – Parte 1', 'O que é Internet – Parte 1'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1407, e.id, 28, 40,
  'O que é Internet – Parte 2', 'O que é Internet – Parte 2'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1408, e.id, 28, 41,
  'Browser ou navegador e Sites', 'Browser ou navegador e Sites'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1409, e.id, 28, 42,
  'Visão geral do Microsoft Edge', 'Visão geral do Microsoft Edge'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1410, e.id, 28, 43,
  'Correio eletrônico ou e-mail', 'Correio eletrônico ou e-mail'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1411, e.id, 28, 44,
  'Serviços de Videoconferência', 'Serviços de Videoconferência'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1412, e.id, 28, 45,
  'Pesquisa na internet', 'Pesquisa na internet'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1413, e.id, 28, 46,
  'Armazenamento em nuvem', 'Armazenamento em nuvem'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1414, e.id, 28, 47,
  'Mensagens instantâneas', 'Mensagens instantâneas'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_aulas (id, empresa_id, curso_id, numero, titulo, descricao)
SELECT 1415, e.id, 28, 48,
  'Serviços de streaming', 'Serviços de streaming'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 28 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

SELECT setval('tb_aulas_id_seq', (SELECT MAX(id) FROM tb_aulas) + 1);

-- 5. Turmas
INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 1, e.id, 'Aula 6', 1,
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', 6,
  '08:00', '10:00',
  FALSE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-01T18:41:49.688000+00:00', '2026-07-06T23:28:42.345000+00:00', '2026-07-06T23:28:42.345000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 2, e.id, 'Aula 1', 4,
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', 1,
  '09:00', '11:00',
  FALSE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-01T18:45:57.759000+00:00', '2026-07-01T21:02:12.648000+00:00', '2026-07-01T21:02:12.648000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 3, e.id, 'Aula 2', 1,
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', 2,
  '14:00', '16:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-01T21:03:49.707000+00:00', '2026-07-01T21:03:49.707000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 4, e.id, 'Aula 3', 2,
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', 2,
  '18:00', '20:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-01T21:04:26.382000+00:00', '2026-07-01T21:04:26.382000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 5, e.id, 'Aula 4', 2,
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', 4,
  '14:00', '16:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-01T21:05:10.598000+00:00', '2026-07-01T21:05:10.598000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 2 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 6, e.id, 'Aula 5', 3,
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', 5,
  '16:00', '18:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-01T21:06:31.989000+00:00', '2026-07-01T21:06:31.989000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 7, e.id, 'Aula Informatica Natalia', 4,
  '8df32e22-75c0-402f-bd77-8ebf53bd86fb', 6,
  '10:00', '12:00',
  TRUE, 'fechada', 'ciclica',
  '2026-08-15T00:35:42.365000+00:00', 'Jeci finalizou o curso antes de tempo por nao seguer o ementa do curso',
  '2026-07-01T21:35:37.730000+00:00', '2026-08-15T00:35:42.365000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '8df32e22-75c0-402f-bd77-8ebf53bd86fb')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 8, e.id, 'Aula Ingles Intermediario - Gabrielly', 5,
  '61c06263-9bc6-4639-a5a4-4ad8653860fa', 3,
  '18:00', '20:00',
  FALSE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-01T21:42:13.231000+00:00', '2026-07-03T21:24:15.482000+00:00', '2026-07-03T21:24:15.482000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '61c06263-9bc6-4639-a5a4-4ad8653860fa')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 9, e.id, 'Ingles Kids Sabado', 15,
  '61c06263-9bc6-4639-a5a4-4ad8653860fa', 6,
  '10:00', '12:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-03T20:28:03.404000+00:00', '2026-07-03T20:28:03.404000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '61c06263-9bc6-4639-a5a4-4ad8653860fa')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 10, e.id, 'Ingles Basico - Sexta', 16,
  '61c06263-9bc6-4639-a5a4-4ad8653860fa', 5,
  '18:00', '20:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-03T21:23:11.486000+00:00', '2026-07-03T21:23:11.486000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '61c06263-9bc6-4639-a5a4-4ad8653860fa')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 11, e.id, 'Ingles Basico Quarta', 16,
  '61c06263-9bc6-4639-a5a4-4ad8653860fa', 3,
  '09:00', '11:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-03T21:24:48.850000+00:00', '2026-07-03T21:24:48.850000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '61c06263-9bc6-4639-a5a4-4ad8653860fa')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 16 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 12, e.id, 'Ingles Kids - Quarta', 15,
  '61c06263-9bc6-4639-a5a4-4ad8653860fa', 3,
  '16:00', '18:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-03T21:25:19.635000+00:00', '2026-07-03T21:25:19.635000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '61c06263-9bc6-4639-a5a4-4ad8653860fa')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 13, e.id, 'Aula 0', 4,
  '6edafd11-9102-4bf8-9426-99fdaf220165', 1,
  '09:00', '11:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-06T23:27:38.099000+00:00', '2026-08-22T12:33:26.154000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 4 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 14, e.id, 'Aula sabados', 1,
  '8df32e22-75c0-402f-bd77-8ebf53bd86fb', 6,
  '08:00', '10:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-06T23:28:58.031000+00:00', '2026-08-14T21:15:23.079000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '8df32e22-75c0-402f-bd77-8ebf53bd86fb')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 15, e.id, 'Roblox - Enzo', 3,
  '6edafd11-9102-4bf8-9426-99fdaf220165', 5,
  '09:00', '11:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-30T11:38:25.553000+00:00', '2026-08-22T12:36:18.863000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 16, e.id, 'Robotica Kids - Enzo', 1,
  '6edafd11-9102-4bf8-9426-99fdaf220165', 4,
  '09:00', '11:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-30T11:39:09.016000+00:00', '2026-07-30T11:39:09.016000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '6edafd11-9102-4bf8-9426-99fdaf220165')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 1 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 17, e.id, 'Ingles Kids - Luisa', 15,
  'a0639d4e-e341-4dd8-a406-5d209e17de60', 5,
  '09:00', '11:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-07-30T11:43:09.161000+00:00', '2026-07-30T11:43:09.161000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = 'a0639d4e-e341-4dd8-a406-5d209e17de60')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 15 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 18, e.id, 'Segundas Prof. Ricardo', 5,
  '204fa676-0798-417c-aaed-a04847caf0e4', 1,
  '18:00', '20:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-08-11T17:51:39.651000+00:00', '2026-08-11T17:51:39.651000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '204fa676-0798-417c-aaed-a04847caf0e4')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 5 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 19, e.id, 'ADM Junior - Teofanes', 17,
  '346810d7-d110-46a9-b38b-32efb9121ba0', 1,
  '18:00', '20:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-08-12T03:22:34.253000+00:00', '2026-08-12T03:22:34.253000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '346810d7-d110-46a9-b38b-32efb9121ba0')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 17 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 21, e.id, 'Turma Test 2', 3,
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', 2,
  '10:00', '11:00',
  FALSE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-08-22T13:03:19.404000+00:00', '2026-08-22T19:09:48.161000+00:00', '2026-08-22T19:09:48.161000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turmas
  (id, empresa_id, nome, curso_id, professor_id, dia_semana,
   horario_inicio, horario_fim, ativo, status, tipo,
   fechada_em, justificativa_fechamento, criado_em, atualizado_em, data_remocao)
SELECT 43, e.id, 'Roblox Especial', 3,
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', 4,
  '16:00', '18:00',
  TRUE, 'aberta', 'ciclica',
  NULL, NULL,
  '2026-09-10T22:14:36.701000+00:00', '2026-09-10T22:14:36.701000+00:00', NULL
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_usuarios u WHERE u.id = '02147346-b089-4ad8-bfee-cd0b0236fc9c')
  AND EXISTS (SELECT 1 FROM tb_cursos c WHERE c.id = 3 AND c.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

SELECT setval('tb_turmas_id_seq', (SELECT MAX(id) FROM tb_turmas) + 1);

-- 6. Turma_aulas
INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1, e.id, 2, 139,
  FALSE, NULL,
  NULL, '02147346-b089-4ad8-bfee-cd0b0236fc9c', '2026-07-01T20:27:35.261000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 139 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 2, e.id, 2, 140,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:58.550000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 140 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 3, e.id, 2, 141,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:58.685000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 141 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 4, e.id, 2, 142,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:58.814000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 142 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 5, e.id, 2, 143,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:58.943000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 143 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 6, e.id, 2, 144,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:59.071000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 144 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 7, e.id, 2, 145,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:59.200000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 145 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 8, e.id, 2, 146,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:59.328000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 146 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 9, e.id, 2, 147,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:59.457000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 147 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 10, e.id, 2, 148,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:59.585000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 148 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 11, e.id, 2, 149,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:59.714000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 149 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 12, e.id, 2, 150,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:59.842000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 150 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 13, e.id, 2, 151,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:45:59.970000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 151 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 14, e.id, 2, 152,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:00.098000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 152 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 15, e.id, 2, 153,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:00.227000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 153 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 16, e.id, 2, 154,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:00.355000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 154 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 17, e.id, 2, 155,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:00.483000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 155 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 18, e.id, 2, 156,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:00.611000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 156 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 19, e.id, 2, 157,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:00.740000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 157 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 20, e.id, 2, 158,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:00.868000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 158 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 21, e.id, 2, 159,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:00.996000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 159 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 22, e.id, 2, 160,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:01.125000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 160 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 23, e.id, 2, 161,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:01.253000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 161 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 24, e.id, 2, 162,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:01.381000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 162 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 25, e.id, 2, 163,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:01.509000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 163 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 26, e.id, 2, 164,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:01.638000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 164 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 27, e.id, 2, 165,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:01.766000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 165 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 28, e.id, 2, 166,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:01.895000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 166 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 29, e.id, 2, 167,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:02.023000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 167 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 30, e.id, 2, 168,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:02.151000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 168 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 31, e.id, 2, 169,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:02.279000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 169 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 32, e.id, 2, 170,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:02.407000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 170 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 33, e.id, 2, 171,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:02.536000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 171 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 34, e.id, 2, 172,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:02.664000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 172 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 35, e.id, 2, 173,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:02.792000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 173 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 36, e.id, 2, 174,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:02.920000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 174 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 37, e.id, 2, 175,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:03.049000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 175 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 38, e.id, 2, 176,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:03.177000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 176 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 39, e.id, 2, 177,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:03.306000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 177 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 40, e.id, 2, 178,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:03.434000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 178 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 41, e.id, 2, 179,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:03.563000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 179 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 42, e.id, 2, 180,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:03.691000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 180 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 43, e.id, 2, 181,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:03.819000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 181 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 44, e.id, 2, 182,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:03.948000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 182 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 45, e.id, 2, 183,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:04.077000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 183 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 46, e.id, 2, 184,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:04.205000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 184 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 47, e.id, 2, 185,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:04.333000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 185 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 48, e.id, 2, 186,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T18:46:04.461000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 2 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 186 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 49, e.id, 3, 1,
  TRUE, '2026-07-01T22:00:10.331000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:10.331000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 1 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 50, e.id, 3, 2,
  TRUE, '2026-07-01T22:00:06.982000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:06.982000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 2 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 51, e.id, 3, 3,
  TRUE, '2026-07-01T22:00:04.111000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:04.111000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 3 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 52, e.id, 3, 4,
  TRUE, '2026-07-01T22:00:01.123000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:01.123000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 4 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 53, e.id, 3, 5,
  TRUE, '2026-07-01T21:59:58.621000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T21:59:58.621000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 5 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 54, e.id, 3, 6,
  TRUE, '2026-07-01T21:59:55.562000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T21:59:55.562000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 6 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 55, e.id, 3, 7,
  TRUE, '2026-07-01T21:59:51.828000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T21:59:51.828000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 7 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 56, e.id, 3, 8,
  TRUE, '2026-07-01T21:59:47.942000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T21:59:47.942000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 8 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 57, e.id, 3, 9,
  TRUE, '2026-07-14T18:48:15.027000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-14T18:48:15.027000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 9 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 58, e.id, 3, 10,
  TRUE, '2026-07-14T18:48:19.638000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-14T18:48:19.638000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 10 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 59, e.id, 3, 11,
  TRUE, '2026-08-12T05:20:08.444000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-12T05:20:08.444000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 11 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 60, e.id, 3, 12,
  TRUE, '2026-08-12T05:20:08.444000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-12T05:20:08.444000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 12 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 61, e.id, 3, 13,
  TRUE, '2026-08-22T12:34:24.475000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-22T12:34:24.475000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 13 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 62, e.id, 3, 14,
  TRUE, '2026-09-02T19:25:53.694000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-09-02T19:25:53.694000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 14 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 63, e.id, 3, 15,
  TRUE, '2026-09-02T19:25:53.694000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-09-02T19:25:53.694000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 15 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 64, e.id, 3, 16,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:52.294000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 16 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 65, e.id, 3, 17,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:52.423000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 17 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 66, e.id, 3, 18,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:52.552000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 18 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 67, e.id, 3, 19,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:52.682000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 19 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 68, e.id, 3, 20,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:52.811000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 20 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 69, e.id, 3, 21,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:52.940000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 21 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 70, e.id, 3, 22,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:53.069000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 22 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 71, e.id, 3, 23,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:53.198000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 23 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 72, e.id, 3, 24,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:53.328000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 24 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 73, e.id, 3, 25,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:53.457000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 25 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 74, e.id, 3, 26,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:53.586000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 26 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 75, e.id, 3, 27,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:53.715000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 27 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 76, e.id, 3, 28,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:53.845000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 28 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 77, e.id, 3, 29,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:53.974000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 29 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 78, e.id, 3, 30,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:54.103000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 30 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 79, e.id, 3, 31,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:54.232000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 31 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 80, e.id, 3, 32,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:54.361000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 32 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 81, e.id, 3, 33,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:54.491000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 33 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 82, e.id, 3, 34,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:54.620000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 34 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 83, e.id, 3, 35,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:54.749000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 35 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 84, e.id, 3, 36,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:54.878000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 36 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 85, e.id, 3, 37,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:55.007000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 37 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 86, e.id, 3, 38,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:55.136000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 38 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 87, e.id, 3, 39,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:55.265000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 39 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 88, e.id, 3, 40,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:55.395000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 40 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 89, e.id, 3, 41,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:55.524000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 41 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 90, e.id, 3, 42,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:55.653000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 42 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 91, e.id, 3, 43,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:55.782000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 43 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 92, e.id, 3, 44,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:55.911000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 44 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 93, e.id, 3, 45,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:03:56.040000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 3 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 45 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 94, e.id, 4, 46,
  TRUE, '2026-07-01T21:59:09.201000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T21:59:09.201000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 46 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 95, e.id, 4, 47,
  TRUE, '2026-07-01T21:59:12.667000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T21:59:12.667000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 47 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 96, e.id, 4, 48,
  TRUE, '2026-07-06T23:42:09.763000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:42:09.763000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 48 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 97, e.id, 4, 49,
  TRUE, '2026-07-14T18:49:36.356000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-14T18:49:36.356000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 49 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 98, e.id, 4, 50,
  TRUE, '2026-08-04T16:21:23.393000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-04T16:21:23.393000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 50 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 99, e.id, 4, 51,
  TRUE, '2026-08-12T05:20:27.136000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-12T05:20:27.136000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 51 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 100, e.id, 4, 52,
  TRUE, '2026-08-22T12:34:39.202000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-22T12:34:39.202000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 52 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 101, e.id, 4, 53,
  TRUE, '2026-09-02T19:25:33.578000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-09-02T19:25:33.578000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 53 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 102, e.id, 4, 54,
  TRUE, '2026-09-02T19:25:33.578000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-09-02T19:25:33.578000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 54 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 103, e.id, 4, 55,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:28.166000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 55 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 104, e.id, 4, 56,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:28.294000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 56 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 105, e.id, 4, 57,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:28.422000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 57 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 106, e.id, 4, 58,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:28.549000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 58 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 107, e.id, 4, 59,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:28.677000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 59 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 108, e.id, 4, 60,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:28.804000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 60 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 109, e.id, 4, 61,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:28.932000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 61 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 110, e.id, 4, 62,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:29.059000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 62 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 111, e.id, 4, 63,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:29.187000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 63 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 112, e.id, 4, 64,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:29.314000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 64 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 113, e.id, 4, 65,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:29.442000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 65 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 114, e.id, 4, 66,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:29.569000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 66 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 115, e.id, 4, 67,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:29.697000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 67 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 116, e.id, 4, 68,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:29.824000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 68 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 117, e.id, 4, 69,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:29.952000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 69 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 118, e.id, 4, 70,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:30.080000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 70 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 119, e.id, 4, 71,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:30.208000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 71 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 120, e.id, 4, 72,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:30.335000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 72 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 121, e.id, 4, 73,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:30.464000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 73 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 122, e.id, 4, 74,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:30.591000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 74 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 123, e.id, 4, 75,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:30.719000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 75 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 124, e.id, 4, 76,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:30.847000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 76 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 125, e.id, 4, 77,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:30.975000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 77 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 126, e.id, 4, 78,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:31.103000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 78 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 127, e.id, 4, 79,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:31.231000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 79 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 128, e.id, 4, 80,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:31.358000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 80 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 129, e.id, 4, 81,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:31.486000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 81 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 130, e.id, 4, 82,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:31.613000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 82 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 131, e.id, 4, 83,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:31.741000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 83 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 132, e.id, 4, 84,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:31.868000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 84 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 133, e.id, 4, 85,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:31.996000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 85 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 134, e.id, 4, 86,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:32.123000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 86 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 135, e.id, 4, 87,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:32.251000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 87 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 136, e.id, 4, 88,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:32.379000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 88 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 137, e.id, 4, 89,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:32.506000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 89 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 138, e.id, 4, 90,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:04:32.634000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 4 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 90 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 139, e.id, 5, 46,
  TRUE, '2026-07-01T21:58:47.357000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T21:58:47.357000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 46 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 140, e.id, 5, 47,
  TRUE, '2026-07-01T21:58:51.163000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T21:58:51.163000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 47 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 141, e.id, 5, 48,
  TRUE, '2026-07-02T18:22:27.582000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-02T18:22:27.582000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 48 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 142, e.id, 5, 49,
  TRUE, '2026-08-12T05:21:06.297000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-12T05:21:06.297000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 49 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 143, e.id, 5, 50,
  TRUE, '2026-08-22T12:34:52.090000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-22T12:34:52.090000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 50 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 144, e.id, 5, 51,
  TRUE, '2026-08-22T12:34:52.090000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-22T12:34:52.090000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 51 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 145, e.id, 5, 52,
  TRUE, '2026-08-22T12:34:52.090000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-22T12:34:52.090000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 52 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 146, e.id, 5, 53,
  TRUE, '2026-09-02T19:25:20.873000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-09-02T19:25:20.873000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 53 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 147, e.id, 5, 54,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:12.373000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 54 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 148, e.id, 5, 55,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:12.500000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 55 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 149, e.id, 5, 56,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:12.628000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 56 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 150, e.id, 5, 57,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:12.755000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 57 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 151, e.id, 5, 58,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:12.883000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 58 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 152, e.id, 5, 59,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:13.010000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 59 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 153, e.id, 5, 60,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:13.137000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 60 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 154, e.id, 5, 61,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:13.265000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 61 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 155, e.id, 5, 62,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:13.393000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 62 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 156, e.id, 5, 63,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:13.520000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 63 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 157, e.id, 5, 64,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:13.647000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 64 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 158, e.id, 5, 65,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:13.775000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 65 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 159, e.id, 5, 66,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:13.905000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 66 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 160, e.id, 5, 67,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:14.032000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 67 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 161, e.id, 5, 68,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:14.159000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 68 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 162, e.id, 5, 69,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:14.287000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 69 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 163, e.id, 5, 70,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:14.414000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 70 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 164, e.id, 5, 71,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:14.542000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 71 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 165, e.id, 5, 72,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:14.669000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 72 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 166, e.id, 5, 73,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:14.797000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 73 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 167, e.id, 5, 74,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:14.924000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 74 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 168, e.id, 5, 75,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:15.051000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 75 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 169, e.id, 5, 76,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:15.178000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 76 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 170, e.id, 5, 77,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:15.306000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 77 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 171, e.id, 5, 78,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:15.435000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 78 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 172, e.id, 5, 79,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:15.562000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 79 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 173, e.id, 5, 80,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:15.690000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 80 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 174, e.id, 5, 81,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:15.817000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 81 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 175, e.id, 5, 82,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:15.945000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 82 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 176, e.id, 5, 83,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:16.072000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 83 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 177, e.id, 5, 84,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:16.200000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 84 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 178, e.id, 5, 85,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:16.341000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 85 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 179, e.id, 5, 86,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:16.468000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 86 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 180, e.id, 5, 87,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:16.596000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 87 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 181, e.id, 5, 88,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:16.723000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 88 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 182, e.id, 5, 89,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:16.850000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 89 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 183, e.id, 5, 90,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:05:16.978000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 5 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 90 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 184, e.id, 6, 91,
  TRUE, '2026-07-01T22:01:04.986000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:01:04.986000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 91 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 185, e.id, 6, 92,
  TRUE, '2026-07-01T22:01:01.505000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:01:01.505000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 92 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 186, e.id, 6, 93,
  TRUE, '2026-07-01T22:00:58.386000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:58.386000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 93 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 187, e.id, 6, 94,
  TRUE, '2026-07-01T22:00:54.902000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:54.902000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 94 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 188, e.id, 6, 95,
  TRUE, '2026-07-01T22:00:50.536000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:50.536000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 95 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 189, e.id, 6, 96,
  TRUE, '2026-07-01T22:00:46.362000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:46.362000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 96 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 190, e.id, 6, 97,
  TRUE, '2026-07-01T22:00:42.732000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:42.732000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 97 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 191, e.id, 6, 98,
  TRUE, '2026-07-01T22:00:39.855000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:39.855000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 98 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 192, e.id, 6, 99,
  TRUE, '2026-07-01T22:00:36.758000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-01T22:00:36.758000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 99 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 193, e.id, 6, 100,
  TRUE, '2026-07-06T23:41:03.054000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:41:03.054000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 100 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 194, e.id, 6, 101,
  TRUE, '2026-07-14T18:49:46.866000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-14T18:49:46.866000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 101 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 195, e.id, 6, 102,
  TRUE, '2026-08-12T05:21:29.054000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-12T05:21:29.054000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 102 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 196, e.id, 6, 103,
  TRUE, '2026-08-12T05:21:29.054000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-12T05:21:29.054000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 103 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 197, e.id, 6, 104,
  TRUE, '2026-08-22T12:35:11.164000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-22T12:35:11.164000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 104 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 198, e.id, 6, 105,
  TRUE, '2026-09-02T19:26:13.931000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-09-02T19:26:13.931000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 105 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 199, e.id, 6, 106,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:34.578000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 106 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 200, e.id, 6, 107,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:34.709000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 107 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 201, e.id, 6, 108,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:34.839000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 108 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 202, e.id, 6, 109,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:34.971000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 109 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 203, e.id, 6, 110,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:35.101000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 110 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 204, e.id, 6, 111,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:35.231000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 111 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 205, e.id, 6, 112,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:35.360000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 112 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 206, e.id, 6, 113,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:35.490000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 113 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 207, e.id, 6, 114,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:35.620000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 114 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 208, e.id, 6, 115,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:35.750000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 115 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 209, e.id, 6, 116,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:35.880000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 116 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 210, e.id, 6, 117,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:36.010000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 117 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 211, e.id, 6, 118,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:36.139000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 118 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 212, e.id, 6, 119,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:36.269000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 119 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 213, e.id, 6, 120,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:36.399000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 120 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 214, e.id, 6, 121,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:36.529000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 121 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 215, e.id, 6, 122,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:36.659000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 122 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 216, e.id, 6, 123,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:36.791000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 123 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 217, e.id, 6, 124,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:36.921000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 124 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 218, e.id, 6, 125,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:37.051000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 125 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 219, e.id, 6, 126,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:37.180000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 126 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 220, e.id, 6, 127,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:37.310000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 127 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 221, e.id, 6, 128,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:37.440000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 128 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 222, e.id, 6, 129,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:37.570000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 129 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 223, e.id, 6, 130,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:37.699000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 130 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 224, e.id, 6, 131,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:37.829000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 131 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 225, e.id, 6, 132,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:37.959000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 132 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 226, e.id, 6, 133,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:38.089000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 133 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 227, e.id, 6, 134,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:38.219000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 134 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 228, e.id, 6, 135,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:38.348000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 135 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 229, e.id, 6, 136,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:38.478000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 136 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 230, e.id, 6, 137,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:38.608000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 137 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 231, e.id, 6, 138,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:06:38.737000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 6 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 138 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 280, e.id, 8, 187,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:13.865000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 187 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 281, e.id, 8, 188,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:14.120000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 188 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 282, e.id, 8, 189,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:14.249000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 189 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 283, e.id, 8, 190,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:14.377000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 190 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 284, e.id, 8, 191,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:14.506000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 191 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 285, e.id, 8, 192,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:14.635000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 192 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 286, e.id, 8, 193,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:14.764000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 193 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 287, e.id, 8, 194,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:14.892000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 194 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 288, e.id, 8, 195,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:15.021000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 195 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 289, e.id, 8, 196,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:15.150000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 196 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 290, e.id, 8, 197,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:15.279000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 197 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 291, e.id, 8, 198,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:15.408000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 198 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 292, e.id, 8, 199,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:15.536000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 199 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 293, e.id, 8, 200,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:15.665000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 200 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 294, e.id, 8, 201,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:15.793000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 201 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 295, e.id, 8, 202,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:15.922000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 202 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 296, e.id, 8, 203,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:16.051000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 203 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 297, e.id, 8, 204,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:16.179000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 204 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 298, e.id, 8, 205,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:16.308000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 205 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 299, e.id, 8, 206,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:16.437000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 206 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 300, e.id, 8, 207,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:16.565000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 207 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 301, e.id, 8, 208,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:16.694000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 208 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 302, e.id, 8, 209,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:16.823000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 209 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 303, e.id, 8, 210,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:16.952000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 210 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 304, e.id, 8, 211,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:17.080000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 211 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 305, e.id, 8, 212,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:17.209000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 212 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 306, e.id, 8, 213,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:17.338000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 213 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 307, e.id, 8, 214,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:17.467000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 214 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 308, e.id, 8, 215,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:17.596000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 215 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 309, e.id, 8, 216,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:17.725000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 216 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 310, e.id, 8, 217,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:17.854000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 217 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 311, e.id, 8, 218,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:17.982000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 218 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 312, e.id, 8, 219,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:18.111000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 219 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 313, e.id, 8, 220,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:18.240000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 220 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 314, e.id, 8, 221,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:18.368000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 221 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 315, e.id, 8, 222,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:18.497000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 222 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 316, e.id, 8, 223,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:18.626000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 223 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 317, e.id, 8, 224,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:18.755000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 224 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 318, e.id, 8, 225,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:18.883000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 225 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 319, e.id, 8, 226,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:19.013000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 226 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 320, e.id, 8, 227,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:19.141000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 227 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 321, e.id, 8, 228,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:19.271000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 228 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 322, e.id, 8, 229,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:19.399000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 229 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 323, e.id, 8, 230,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:19.528000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 230 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 324, e.id, 8, 231,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:19.657000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 231 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 325, e.id, 8, 232,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:19.786000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 232 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 326, e.id, 8, 233,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:19.914000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 233 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 327, e.id, 8, 234,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:20.043000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 234 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 328, e.id, 8, 235,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:20.172000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 235 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 329, e.id, 8, 236,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:20.300000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 236 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 330, e.id, 8, 237,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:20.429000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 237 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 331, e.id, 8, 238,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:20.558000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 238 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 332, e.id, 8, 239,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:20.686000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 239 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 333, e.id, 8, 240,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:20.815000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 240 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 334, e.id, 8, 241,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:20.943000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 241 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 335, e.id, 8, 242,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:21.072000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 242 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 336, e.id, 8, 243,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:21.201000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 243 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 337, e.id, 8, 244,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:21.330000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 244 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 338, e.id, 8, 245,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:21.458000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 245 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 339, e.id, 8, 246,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:21.587000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 246 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 340, e.id, 8, 247,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:21.716000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 247 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 341, e.id, 8, 248,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:21.845000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 248 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 342, e.id, 8, 249,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:21.973000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 249 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 343, e.id, 8, 250,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:22.102000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 250 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 344, e.id, 8, 251,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:22.231000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 251 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 345, e.id, 8, 252,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:22.359000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 252 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 346, e.id, 8, 253,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:22.488000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 253 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 347, e.id, 8, 254,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:22.617000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 254 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 348, e.id, 8, 255,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:22.746000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 255 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 349, e.id, 8, 256,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:22.874000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 256 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 350, e.id, 8, 257,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:23.003000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 257 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 351, e.id, 8, 258,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:23.132000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 258 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 352, e.id, 8, 259,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:23.261000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 259 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 353, e.id, 8, 260,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:23.390000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 260 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 354, e.id, 8, 261,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:23.519000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 261 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 355, e.id, 8, 262,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:23.647000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 262 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 356, e.id, 8, 263,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:23.776000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 263 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 357, e.id, 8, 264,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:23.905000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 264 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 358, e.id, 8, 265,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:24.034000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 265 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 359, e.id, 8, 266,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:24.163000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 266 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 360, e.id, 8, 267,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:24.292000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 267 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 361, e.id, 8, 268,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:24.421000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 268 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 362, e.id, 8, 269,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:24.550000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 269 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 363, e.id, 8, 270,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:24.679000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 270 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 364, e.id, 8, 271,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:24.807000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 271 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 365, e.id, 8, 272,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:24.936000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 272 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 366, e.id, 8, 273,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:25.065000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 273 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 367, e.id, 8, 274,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:25.193000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 274 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 368, e.id, 8, 275,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:25.323000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 275 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 369, e.id, 8, 276,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:25.451000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 276 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 370, e.id, 8, 277,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:25.580000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 277 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 371, e.id, 8, 278,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:25.709000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 278 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 372, e.id, 8, 279,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:25.838000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 279 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 373, e.id, 8, 280,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:25.966000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 280 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 374, e.id, 8, 281,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:26.095000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 281 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 375, e.id, 8, 282,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:26.224000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 282 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 376, e.id, 8, 283,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:26.353000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 283 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 377, e.id, 8, 284,
  FALSE, NULL,
  NULL, NULL, '2026-07-01T21:42:26.482000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 8 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 284 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 378, e.id, 9, 502,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:04.039000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 502 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 379, e.id, 9, 503,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:04.296000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 503 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 380, e.id, 9, 504,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:04.424000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 504 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 381, e.id, 9, 505,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:04.553000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 505 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 382, e.id, 9, 506,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:04.681000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 506 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 383, e.id, 9, 507,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:04.809000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 507 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 384, e.id, 9, 508,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:04.937000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 508 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 385, e.id, 9, 509,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:05.066000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 509 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 386, e.id, 9, 510,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:05.194000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 510 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 387, e.id, 9, 511,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:05.322000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 511 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 388, e.id, 9, 512,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:05.450000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 512 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 389, e.id, 9, 513,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:05.581000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 513 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 390, e.id, 9, 514,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:05.709000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 514 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 391, e.id, 9, 515,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:05.837000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 515 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 392, e.id, 9, 516,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:05.964000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 516 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 393, e.id, 9, 517,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:06.092000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 517 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 394, e.id, 9, 518,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:06.220000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 518 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 395, e.id, 9, 519,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:06.349000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 519 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 396, e.id, 9, 520,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:06.477000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 520 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 397, e.id, 9, 521,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:06.605000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 521 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 398, e.id, 9, 522,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:06.733000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 522 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 399, e.id, 9, 523,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:06.861000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 523 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 400, e.id, 9, 524,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:06.989000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 524 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 401, e.id, 9, 525,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:07.117000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 525 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 402, e.id, 9, 526,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:07.245000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 526 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 403, e.id, 9, 527,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:07.374000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 527 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 404, e.id, 9, 528,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:07.502000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 528 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 405, e.id, 9, 529,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:07.630000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 529 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 406, e.id, 9, 530,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:07.761000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 530 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 407, e.id, 9, 531,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:07.889000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 531 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 408, e.id, 9, 532,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:08.017000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 532 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 409, e.id, 9, 533,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:08.145000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 533 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 410, e.id, 9, 534,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:08.273000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 534 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 411, e.id, 9, 535,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:08.402000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 535 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 412, e.id, 9, 536,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:08.530000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 536 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 413, e.id, 9, 537,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:08.658000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 537 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 414, e.id, 9, 538,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:08.786000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 538 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 415, e.id, 9, 539,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:08.917000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 539 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 416, e.id, 9, 540,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:09.045000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 540 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 417, e.id, 9, 541,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T20:28:09.174000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 9 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 541 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 418, e.id, 10, 542,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:12.026000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 542 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 419, e.id, 10, 543,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:12.292000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 543 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 420, e.id, 10, 544,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:12.421000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 544 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 421, e.id, 10, 545,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:12.551000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 545 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 422, e.id, 10, 546,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:12.680000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 546 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 423, e.id, 10, 547,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:12.809000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 547 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 424, e.id, 10, 548,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:12.938000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 548 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 425, e.id, 10, 549,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:13.069000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 549 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 426, e.id, 10, 550,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:13.201000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 550 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 427, e.id, 10, 551,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:13.334000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 551 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 428, e.id, 10, 552,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:13.463000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 552 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 429, e.id, 10, 553,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:13.592000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 553 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 430, e.id, 10, 554,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:13.722000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 554 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 431, e.id, 10, 555,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:13.852000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 555 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 432, e.id, 10, 556,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:13.983000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 556 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 433, e.id, 10, 557,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:14.112000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 557 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 434, e.id, 10, 558,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:14.241000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 558 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 435, e.id, 10, 559,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:14.371000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 559 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 436, e.id, 10, 560,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:14.500000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 560 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 437, e.id, 10, 561,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:14.629000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 561 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 438, e.id, 10, 562,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:14.758000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 562 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 439, e.id, 10, 563,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:14.888000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 563 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 440, e.id, 10, 564,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:15.017000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 564 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 441, e.id, 10, 565,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:15.147000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 565 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 442, e.id, 10, 566,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:15.276000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 566 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 443, e.id, 10, 567,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:15.406000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 567 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 444, e.id, 10, 568,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:15.535000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 568 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 445, e.id, 10, 569,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:15.665000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 569 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 446, e.id, 10, 570,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:15.794000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 570 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 447, e.id, 10, 571,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:15.924000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 571 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 448, e.id, 10, 572,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:16.053000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 572 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 449, e.id, 10, 573,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:16.182000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 573 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 450, e.id, 10, 574,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:16.312000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 574 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 451, e.id, 10, 575,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:16.441000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 575 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 452, e.id, 10, 576,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:16.570000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 576 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 453, e.id, 10, 577,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:16.700000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 577 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 454, e.id, 10, 578,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:16.829000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 578 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 455, e.id, 10, 579,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:16.958000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 579 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 456, e.id, 10, 580,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:17.088000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 580 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 457, e.id, 10, 581,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:17.217000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 581 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 458, e.id, 10, 582,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:17.346000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 582 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 459, e.id, 10, 583,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:17.476000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 583 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 460, e.id, 10, 584,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:17.605000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 584 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 461, e.id, 10, 585,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:17.735000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 585 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 462, e.id, 10, 586,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:17.864000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 586 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 463, e.id, 10, 587,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:17.993000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 587 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 464, e.id, 10, 588,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:18.123000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 588 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 465, e.id, 10, 589,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:18.252000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 589 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 466, e.id, 10, 590,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:18.381000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 590 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 467, e.id, 10, 591,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:23:18.522000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 10 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 591 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 468, e.id, 11, 542,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:49.348000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 542 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 469, e.id, 11, 543,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:49.597000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 543 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 470, e.id, 11, 544,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:49.723000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 544 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 471, e.id, 11, 545,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:49.849000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 545 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 472, e.id, 11, 546,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:49.975000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 546 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 473, e.id, 11, 547,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:50.100000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 547 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 474, e.id, 11, 548,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:50.226000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 548 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 475, e.id, 11, 549,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:50.353000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 549 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 476, e.id, 11, 550,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:50.479000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 550 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 477, e.id, 11, 551,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:50.605000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 551 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 478, e.id, 11, 552,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:50.731000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 552 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 479, e.id, 11, 553,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:50.856000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 553 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 480, e.id, 11, 554,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:50.982000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 554 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 481, e.id, 11, 555,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:51.107000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 555 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 482, e.id, 11, 556,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:51.233000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 556 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 483, e.id, 11, 557,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:51.358000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 557 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 484, e.id, 11, 558,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:51.484000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 558 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 485, e.id, 11, 559,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:51.609000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 559 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 486, e.id, 11, 560,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:51.735000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 560 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 487, e.id, 11, 561,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:51.860000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 561 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 488, e.id, 11, 562,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:51.986000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 562 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 489, e.id, 11, 563,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:52.112000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 563 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 490, e.id, 11, 564,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:52.238000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 564 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 491, e.id, 11, 565,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:52.363000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 565 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 492, e.id, 11, 566,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:52.489000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 566 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 493, e.id, 11, 567,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:52.614000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 567 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 494, e.id, 11, 568,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:52.741000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 568 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 495, e.id, 11, 569,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:52.866000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 569 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 496, e.id, 11, 570,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:52.992000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 570 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 497, e.id, 11, 571,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:53.118000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 571 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 498, e.id, 11, 572,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:53.243000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 572 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 499, e.id, 11, 573,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:53.369000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 573 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 500, e.id, 11, 574,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:53.495000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 574 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 501, e.id, 11, 575,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:53.621000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 575 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 502, e.id, 11, 576,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:53.747000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 576 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 503, e.id, 11, 577,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:53.872000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 577 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 504, e.id, 11, 578,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:53.998000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 578 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 505, e.id, 11, 579,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:54.124000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 579 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 506, e.id, 11, 580,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:54.250000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 580 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 507, e.id, 11, 581,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:54.376000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 581 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 508, e.id, 11, 582,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:54.502000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 582 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 509, e.id, 11, 583,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:54.627000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 583 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 510, e.id, 11, 584,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:54.753000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 584 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 511, e.id, 11, 585,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:54.879000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 585 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 512, e.id, 11, 586,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:55.004000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 586 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 513, e.id, 11, 587,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:55.130000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 587 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 514, e.id, 11, 588,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:55.256000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 588 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 515, e.id, 11, 589,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:55.382000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 589 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 516, e.id, 11, 590,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:55.507000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 590 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 517, e.id, 11, 591,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:24:55.633000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 11 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 591 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 518, e.id, 12, 502,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:20.142000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 502 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 519, e.id, 12, 503,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:20.396000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 503 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 520, e.id, 12, 504,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:20.524000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 504 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 521, e.id, 12, 505,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:20.652000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 505 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 522, e.id, 12, 506,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:20.780000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 506 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 523, e.id, 12, 507,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:20.908000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 507 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 524, e.id, 12, 508,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:21.037000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 508 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 525, e.id, 12, 509,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:21.165000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 509 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 526, e.id, 12, 510,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:21.293000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 510 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 527, e.id, 12, 511,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:21.421000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 511 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 528, e.id, 12, 512,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:21.549000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 512 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 529, e.id, 12, 513,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:21.676000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 513 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 530, e.id, 12, 514,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:21.804000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 514 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 531, e.id, 12, 515,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:21.932000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 515 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 532, e.id, 12, 516,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:22.061000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 516 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 533, e.id, 12, 517,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:22.188000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 517 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 534, e.id, 12, 518,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:22.316000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 518 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 535, e.id, 12, 519,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:22.444000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 519 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 536, e.id, 12, 520,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:22.572000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 520 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 537, e.id, 12, 521,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:22.700000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 521 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 538, e.id, 12, 522,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:22.828000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 522 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 539, e.id, 12, 523,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:22.956000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 523 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 540, e.id, 12, 524,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:23.084000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 524 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 541, e.id, 12, 525,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:23.212000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 525 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 542, e.id, 12, 526,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:23.340000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 526 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 543, e.id, 12, 527,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:23.468000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 527 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 544, e.id, 12, 528,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:23.596000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 528 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 545, e.id, 12, 529,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:23.724000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 529 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 546, e.id, 12, 530,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:23.852000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 530 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 547, e.id, 12, 531,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:23.980000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 531 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 548, e.id, 12, 532,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:24.108000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 532 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 549, e.id, 12, 533,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:24.236000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 533 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 550, e.id, 12, 534,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:24.364000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 534 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 551, e.id, 12, 535,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:24.492000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 535 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 552, e.id, 12, 536,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:24.620000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 536 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 553, e.id, 12, 537,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:24.748000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 537 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 554, e.id, 12, 538,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:24.876000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 538 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 555, e.id, 12, 539,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:25.004000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 539 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 556, e.id, 12, 540,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:25.132000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 540 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 557, e.id, 12, 541,
  FALSE, NULL,
  NULL, NULL, '2026-07-03T21:25:25.260000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 12 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 541 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 558, e.id, 13, 139,
  TRUE, '2026-07-06T23:31:12.190000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:31:12.190000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 139 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 559, e.id, 13, 140,
  TRUE, '2026-07-06T23:31:16.027000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:31:16.027000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 140 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 560, e.id, 13, 141,
  TRUE, '2026-07-06T23:31:20.183000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:31:20.183000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 141 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 561, e.id, 13, 142,
  TRUE, '2026-07-06T23:31:32.498000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:31:32.498000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 142 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 562, e.id, 13, 143,
  TRUE, '2026-07-06T23:31:29.064000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:31:29.064000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 143 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 563, e.id, 13, 144,
  TRUE, '2026-07-06T23:31:25.950000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:31:25.950000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 144 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 564, e.id, 13, 145,
  TRUE, '2026-07-14T18:48:43.280000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-14T18:48:43.280000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 145 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 565, e.id, 13, 146,
  TRUE, '2026-08-03T11:59:49.220000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-03T11:59:49.220000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 146 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 566, e.id, 13, 147,
  TRUE, '2026-08-12T05:20:43.888000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-12T05:20:43.888000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 147 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 567, e.id, 13, 148,
  TRUE, '2026-08-22T12:35:07.677000+00:00',
  '6edafd11-9102-4bf8-9426-99fdaf220165', NULL, '2026-08-22T12:35:07.677000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 148 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 568, e.id, 13, 149,
  TRUE, '2026-08-31T11:46:54.331000+00:00',
  '6edafd11-9102-4bf8-9426-99fdaf220165', NULL, '2026-08-31T11:46:54.331000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 149 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 569, e.id, 13, 150,
  TRUE, '2026-08-22T12:35:07.677000+00:00',
  '6edafd11-9102-4bf8-9426-99fdaf220165', NULL, '2026-08-22T12:35:07.677000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 150 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 570, e.id, 13, 151,
  TRUE, '2026-08-31T11:46:54.331000+00:00',
  '6edafd11-9102-4bf8-9426-99fdaf220165', NULL, '2026-08-31T11:46:54.331000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 151 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 571, e.id, 13, 152,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:40.331000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 152 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 572, e.id, 13, 153,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:40.455000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 153 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 573, e.id, 13, 154,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:40.578000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 154 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 574, e.id, 13, 155,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:40.702000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 155 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 575, e.id, 13, 156,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:40.826000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 156 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 576, e.id, 13, 157,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:40.950000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 157 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 577, e.id, 13, 158,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:41.074000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 158 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 578, e.id, 13, 159,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:41.198000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 159 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 579, e.id, 13, 160,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:41.324000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 160 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 580, e.id, 13, 161,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:41.447000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 161 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 581, e.id, 13, 162,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:41.571000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 162 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 582, e.id, 13, 163,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:41.695000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 163 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 583, e.id, 13, 164,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:41.819000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 164 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 584, e.id, 13, 165,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:41.942000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 165 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 585, e.id, 13, 166,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:42.066000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 166 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 586, e.id, 13, 167,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:42.190000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 167 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 587, e.id, 13, 168,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:42.314000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 168 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 588, e.id, 13, 169,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:42.438000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 169 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 589, e.id, 13, 170,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:42.562000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 170 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 590, e.id, 13, 171,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:42.685000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 171 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 591, e.id, 13, 172,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:42.809000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 172 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 592, e.id, 13, 173,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:42.933000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 173 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 593, e.id, 13, 174,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:43.057000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 174 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 594, e.id, 13, 175,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:43.181000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 175 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 595, e.id, 13, 176,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:43.305000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 176 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 596, e.id, 13, 177,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:43.429000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 177 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 597, e.id, 13, 178,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:43.553000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 178 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 598, e.id, 13, 179,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:43.677000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 179 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 599, e.id, 13, 180,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:43.800000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 180 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 600, e.id, 13, 181,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:43.928000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 181 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 601, e.id, 13, 182,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:44.052000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 182 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 602, e.id, 13, 183,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:44.177000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 183 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 603, e.id, 13, 184,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:44.301000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 184 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 604, e.id, 13, 185,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:44.425000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 185 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 605, e.id, 13, 186,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:27:44.549000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 13 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 186 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 606, e.id, 14, 1,
  TRUE, '2026-07-06T23:40:31.241000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:31.241000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 1 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 607, e.id, 14, 2,
  TRUE, '2026-07-06T23:40:28.396000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:28.396000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 2 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 608, e.id, 14, 3,
  TRUE, '2026-07-06T23:40:25.817000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:25.817000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 3 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 609, e.id, 14, 4,
  TRUE, '2026-07-06T23:40:22.752000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:22.752000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 4 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 610, e.id, 14, 5,
  TRUE, '2026-07-06T23:40:20.060000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:20.060000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 5 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 611, e.id, 14, 6,
  TRUE, '2026-07-06T23:40:16.859000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:16.859000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 6 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 612, e.id, 14, 7,
  TRUE, '2026-07-06T23:40:13.611000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:13.611000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 7 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 613, e.id, 14, 8,
  TRUE, '2026-07-06T23:40:10.709000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:10.709000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 8 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 614, e.id, 14, 9,
  TRUE, '2026-07-06T23:40:07.920000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:07.920000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 9 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 615, e.id, 14, 10,
  TRUE, '2026-07-06T23:40:03.996000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:03.996000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 10 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 616, e.id, 14, 11,
  TRUE, '2026-07-06T23:40:00.691000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:40:00.691000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 11 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 617, e.id, 14, 12,
  TRUE, '2026-07-06T23:39:57.023000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:39:57.023000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 12 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 618, e.id, 14, 13,
  TRUE, '2026-07-06T23:39:53.556000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:39:53.556000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 13 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 619, e.id, 14, 14,
  TRUE, '2026-07-06T23:39:46.926000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-06T23:39:46.926000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 14 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 620, e.id, 14, 15,
  TRUE, '2026-07-14T18:49:59.342000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-14T18:49:59.342000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 15 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 621, e.id, 14, 16,
  TRUE, '2026-08-12T05:21:57.136000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-08-12T05:21:57.136000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 16 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 622, e.id, 14, 17,
  TRUE, '2026-07-14T18:50:04.112000+00:00',
  '02147346-b089-4ad8-bfee-cd0b0236fc9c', NULL, '2026-07-14T18:50:04.112000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 17 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 623, e.id, 14, 18,
  TRUE, '2026-08-15T11:00:25.068000+00:00',
  '8df32e22-75c0-402f-bd77-8ebf53bd86fb', NULL, '2026-08-15T11:00:25.068000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 18 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 624, e.id, 14, 19,
  TRUE, '2026-08-22T10:54:45.492000+00:00',
  '8df32e22-75c0-402f-bd77-8ebf53bd86fb', NULL, '2026-08-22T10:54:45.492000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 19 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 625, e.id, 14, 20,
  TRUE, '2026-08-29T11:01:29.284000+00:00',
  '8df32e22-75c0-402f-bd77-8ebf53bd86fb', NULL, '2026-08-29T11:01:29.284000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 20 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 626, e.id, 14, 21,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:01.212000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 21 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 627, e.id, 14, 22,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:01.340000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 22 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 628, e.id, 14, 23,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:01.468000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 23 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 629, e.id, 14, 24,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:01.595000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 24 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 630, e.id, 14, 25,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:01.723000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 25 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 631, e.id, 14, 26,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:01.850000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 26 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 632, e.id, 14, 27,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:01.978000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 27 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 633, e.id, 14, 28,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:02.105000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 28 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 634, e.id, 14, 29,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:02.233000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 29 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 635, e.id, 14, 30,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:02.360000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 30 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 636, e.id, 14, 31,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:02.487000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 31 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 637, e.id, 14, 32,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:02.615000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 32 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 638, e.id, 14, 33,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:02.743000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 33 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 639, e.id, 14, 34,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:02.870000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 34 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 640, e.id, 14, 35,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:02.998000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 35 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 641, e.id, 14, 36,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:03.125000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 36 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 642, e.id, 14, 37,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:03.252000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 37 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 643, e.id, 14, 38,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:03.380000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 38 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 644, e.id, 14, 39,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:03.508000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 39 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 645, e.id, 14, 40,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:03.636000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 40 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 646, e.id, 14, 41,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:03.764000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 41 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 647, e.id, 14, 42,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:03.891000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 42 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 648, e.id, 14, 43,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:04.018000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 43 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 649, e.id, 14, 44,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:04.146000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 44 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 650, e.id, 14, 45,
  FALSE, NULL,
  NULL, NULL, '2026-07-06T23:29:04.273000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 14 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 45 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 651, e.id, 15, 91,
  TRUE, '2026-08-17T14:06:34.614000+00:00',
  '6edafd11-9102-4bf8-9426-99fdaf220165', NULL, '2026-08-17T14:06:34.614000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 91 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 652, e.id, 15, 92,
  TRUE, '2026-08-22T12:32:18.147000+00:00',
  '6edafd11-9102-4bf8-9426-99fdaf220165', NULL, '2026-08-22T12:32:18.147000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 92 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 653, e.id, 15, 93,
  TRUE, '2026-08-29T10:50:30.631000+00:00',
  '6edafd11-9102-4bf8-9426-99fdaf220165', NULL, '2026-08-29T10:50:30.631000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 93 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 654, e.id, 15, 94,
  TRUE, '2026-09-08T11:54:09.472000+00:00',
  '6edafd11-9102-4bf8-9426-99fdaf220165', NULL, '2026-09-08T11:54:09.472000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 94 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 655, e.id, 15, 95,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:26.695000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 95 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 656, e.id, 15, 96,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:26.823000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 96 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 657, e.id, 15, 97,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:26.950000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 97 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 658, e.id, 15, 98,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:27.076000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 98 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 659, e.id, 15, 99,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:27.203000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 99 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 660, e.id, 15, 100,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:27.330000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 100 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 661, e.id, 15, 101,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:27.457000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 101 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 662, e.id, 15, 102,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:27.585000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 102 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 663, e.id, 15, 103,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:27.712000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 103 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 664, e.id, 15, 104,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:27.839000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 104 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 665, e.id, 15, 105,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:27.966000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 105 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 666, e.id, 15, 106,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:28.093000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 106 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 667, e.id, 15, 107,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:28.219000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 107 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 668, e.id, 15, 108,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:28.346000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 108 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 669, e.id, 15, 109,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:28.473000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 109 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 670, e.id, 15, 110,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:28.600000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 110 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 671, e.id, 15, 111,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:28.727000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 111 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 672, e.id, 15, 112,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:28.854000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 112 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 673, e.id, 15, 113,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:28.981000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 113 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 674, e.id, 15, 114,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:29.108000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 114 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 675, e.id, 15, 115,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:29.239000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 115 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 676, e.id, 15, 116,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:29.366000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 116 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 677, e.id, 15, 117,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:29.494000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 117 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 678, e.id, 15, 118,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:29.621000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 118 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 679, e.id, 15, 119,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:29.748000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 119 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 680, e.id, 15, 120,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:29.875000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 120 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 681, e.id, 15, 121,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:30.002000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 121 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 682, e.id, 15, 122,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:30.129000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 122 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 683, e.id, 15, 123,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:30.256000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 123 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 684, e.id, 15, 124,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:30.383000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 124 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 685, e.id, 15, 125,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:30.512000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 125 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 686, e.id, 15, 126,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:30.639000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 126 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 687, e.id, 15, 127,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:30.769000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 127 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 688, e.id, 15, 128,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:30.896000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 128 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 689, e.id, 15, 129,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:31.023000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 129 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 690, e.id, 15, 130,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:31.150000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 130 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 691, e.id, 15, 131,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:31.277000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 131 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 692, e.id, 15, 132,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:31.404000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 132 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 693, e.id, 15, 133,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:31.531000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 133 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 694, e.id, 15, 134,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:31.658000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 134 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 695, e.id, 15, 135,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:31.785000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 135 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 696, e.id, 15, 136,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:31.912000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 136 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 697, e.id, 15, 137,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:32.039000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 137 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 698, e.id, 15, 138,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:38:32.166000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 15 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 138 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 699, e.id, 16, 1,
  FALSE, NULL,
  NULL, '6edafd11-9102-4bf8-9426-99fdaf220165', '2026-08-17T13:49:44.023000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 1 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 700, e.id, 16, 2,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:09.764000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 2 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 701, e.id, 16, 3,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:09.891000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 3 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 702, e.id, 16, 4,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:10.016000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 4 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 703, e.id, 16, 5,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:10.142000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 5 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 704, e.id, 16, 6,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:10.270000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 6 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 705, e.id, 16, 7,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:10.396000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 7 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 706, e.id, 16, 8,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:10.521000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 8 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 707, e.id, 16, 9,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:10.648000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 9 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 708, e.id, 16, 10,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:10.773000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 10 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 709, e.id, 16, 11,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:10.899000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 11 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 710, e.id, 16, 12,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:11.025000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 12 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 711, e.id, 16, 13,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:11.151000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 13 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 712, e.id, 16, 14,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:11.276000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 14 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 713, e.id, 16, 15,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:11.402000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 15 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 714, e.id, 16, 16,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:11.527000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 16 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 715, e.id, 16, 17,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:11.653000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 17 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 716, e.id, 16, 18,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:11.779000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 18 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 717, e.id, 16, 19,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:11.905000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 19 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 718, e.id, 16, 20,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:12.031000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 20 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 719, e.id, 16, 21,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:12.157000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 21 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 720, e.id, 16, 22,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:12.283000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 22 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 721, e.id, 16, 23,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:12.409000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 23 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 722, e.id, 16, 24,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:12.535000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 24 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 723, e.id, 16, 25,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:12.661000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 25 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 724, e.id, 16, 26,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:12.786000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 26 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 725, e.id, 16, 27,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:12.912000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 27 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 726, e.id, 16, 28,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:13.038000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 28 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 727, e.id, 16, 29,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:13.164000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 29 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 728, e.id, 16, 30,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:13.289000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 30 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 729, e.id, 16, 31,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:13.416000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 31 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 730, e.id, 16, 32,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:13.541000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 32 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 731, e.id, 16, 33,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:13.667000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 33 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 732, e.id, 16, 34,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:13.793000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 34 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 733, e.id, 16, 35,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:13.918000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 35 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 734, e.id, 16, 36,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:14.044000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 36 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 735, e.id, 16, 37,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:14.170000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 37 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 736, e.id, 16, 38,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:14.296000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 38 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 737, e.id, 16, 39,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:14.422000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 39 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 738, e.id, 16, 40,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:14.548000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 40 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 739, e.id, 16, 41,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:14.673000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 41 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 740, e.id, 16, 42,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:14.799000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 42 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 741, e.id, 16, 43,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:14.925000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 43 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 742, e.id, 16, 44,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:15.051000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 44 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 743, e.id, 16, 45,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:39:15.176000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 16 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 45 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 744, e.id, 17, 502,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:09.660000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 502 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 745, e.id, 17, 503,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:09.910000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 503 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 746, e.id, 17, 504,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:10.037000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 504 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 747, e.id, 17, 505,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:10.163000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 505 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 748, e.id, 17, 506,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:10.290000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 506 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 749, e.id, 17, 507,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:10.416000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 507 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 750, e.id, 17, 508,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:10.542000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 508 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 751, e.id, 17, 509,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:10.669000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 509 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 752, e.id, 17, 510,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:10.795000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 510 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 753, e.id, 17, 511,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:10.922000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 511 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 754, e.id, 17, 512,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:11.048000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 512 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 755, e.id, 17, 513,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:11.175000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 513 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 756, e.id, 17, 514,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:11.301000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 514 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 757, e.id, 17, 515,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:11.428000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 515 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 758, e.id, 17, 516,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:11.554000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 516 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 759, e.id, 17, 517,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:11.681000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 517 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 760, e.id, 17, 518,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:11.808000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 518 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 761, e.id, 17, 519,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:11.935000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 519 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 762, e.id, 17, 520,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:12.061000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 520 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 763, e.id, 17, 521,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:12.187000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 521 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 764, e.id, 17, 522,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:12.314000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 522 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 765, e.id, 17, 523,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:12.440000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 523 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 766, e.id, 17, 524,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:12.567000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 524 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 767, e.id, 17, 525,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:12.693000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 525 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 768, e.id, 17, 526,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:12.819000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 526 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 769, e.id, 17, 527,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:12.946000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 527 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 770, e.id, 17, 528,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:13.072000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 528 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 771, e.id, 17, 529,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:13.199000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 529 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 772, e.id, 17, 530,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:13.328000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 530 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 773, e.id, 17, 531,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:13.454000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 531 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 774, e.id, 17, 532,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:13.580000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 532 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 775, e.id, 17, 533,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:13.707000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 533 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 776, e.id, 17, 534,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:13.834000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 534 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 777, e.id, 17, 535,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:13.960000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 535 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 778, e.id, 17, 536,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:14.086000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 536 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 779, e.id, 17, 537,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:14.213000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 537 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 780, e.id, 17, 538,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:14.339000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 538 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 781, e.id, 17, 539,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:14.466000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 539 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 782, e.id, 17, 540,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:14.595000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 540 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 783, e.id, 17, 541,
  FALSE, NULL,
  NULL, NULL, '2026-07-30T11:43:14.722000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 17 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 541 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 784, e.id, 18, 187,
  TRUE, '2026-08-11T17:54:08.775000+00:00',
  '204fa676-0798-417c-aaed-a04847caf0e4', NULL, '2026-08-11T17:54:08.775000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 187 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 785, e.id, 18, 188,
  TRUE, '2026-08-11T17:54:05.013000+00:00',
  '204fa676-0798-417c-aaed-a04847caf0e4', NULL, '2026-08-11T17:54:05.013000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 188 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 786, e.id, 18, 189,
  TRUE, '2026-08-11T17:53:59.804000+00:00',
  '204fa676-0798-417c-aaed-a04847caf0e4', NULL, '2026-08-11T17:53:59.804000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 189 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 787, e.id, 18, 190,
  TRUE, '2026-08-11T17:53:54.817000+00:00',
  '204fa676-0798-417c-aaed-a04847caf0e4', NULL, '2026-08-11T17:53:54.817000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 190 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 788, e.id, 18, 191,
  TRUE, '2026-08-11T17:53:51.393000+00:00',
  '204fa676-0798-417c-aaed-a04847caf0e4', NULL, '2026-08-11T17:53:51.393000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 191 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 789, e.id, 18, 192,
  TRUE, '2026-08-11T17:53:47.209000+00:00',
  '204fa676-0798-417c-aaed-a04847caf0e4', NULL, '2026-08-11T17:53:47.209000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 192 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 790, e.id, 18, 193,
  TRUE, '2026-08-11T17:53:25.086000+00:00',
  '204fa676-0798-417c-aaed-a04847caf0e4', NULL, '2026-08-11T17:53:25.086000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 193 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 791, e.id, 18, 194,
  TRUE, '2026-08-11T17:53:28.670000+00:00',
  '204fa676-0798-417c-aaed-a04847caf0e4', NULL, '2026-08-11T17:53:28.670000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 194 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 792, e.id, 18, 195,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:41.444000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 195 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 793, e.id, 18, 196,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:41.572000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 196 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 794, e.id, 18, 197,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:41.699000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 197 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 795, e.id, 18, 198,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:41.826000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 198 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 796, e.id, 18, 199,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:41.953000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 199 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 797, e.id, 18, 200,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:42.080000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 200 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 798, e.id, 18, 201,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:42.206000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 201 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 799, e.id, 18, 202,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:42.333000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 202 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 800, e.id, 18, 203,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:42.460000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 203 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 801, e.id, 18, 204,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:42.587000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 204 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 802, e.id, 18, 205,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:42.715000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 205 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 803, e.id, 18, 206,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:42.845000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 206 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 804, e.id, 18, 207,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:42.972000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 207 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 805, e.id, 18, 208,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:43.099000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 208 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 806, e.id, 18, 209,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:43.226000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 209 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 807, e.id, 18, 210,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:43.352000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 210 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 808, e.id, 18, 211,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:43.479000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 211 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 809, e.id, 18, 212,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:43.606000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 212 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 810, e.id, 18, 213,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:43.733000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 213 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 811, e.id, 18, 214,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:43.860000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 214 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 812, e.id, 18, 215,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:43.986000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 215 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 813, e.id, 18, 216,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:44.114000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 216 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 814, e.id, 18, 217,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:44.241000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 217 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 815, e.id, 18, 218,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:44.368000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 218 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 816, e.id, 18, 219,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:44.495000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 219 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 817, e.id, 18, 220,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:44.622000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 220 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 818, e.id, 18, 221,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:44.749000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 221 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 819, e.id, 18, 222,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:44.876000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 222 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 820, e.id, 18, 223,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:45.003000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 223 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 821, e.id, 18, 224,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:45.130000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 224 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 822, e.id, 18, 225,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:45.258000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 225 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 823, e.id, 18, 226,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:45.384000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 226 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 824, e.id, 18, 227,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:45.511000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 227 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 825, e.id, 18, 228,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:45.649000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 228 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 826, e.id, 18, 229,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:45.776000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 229 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 827, e.id, 18, 230,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:45.903000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 230 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 828, e.id, 18, 231,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:46.030000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 231 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 829, e.id, 18, 232,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:46.157000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 232 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 830, e.id, 18, 233,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:46.284000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 233 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 831, e.id, 18, 234,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:46.411000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 234 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 832, e.id, 18, 235,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:46.538000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 235 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 833, e.id, 18, 236,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:46.665000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 236 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 834, e.id, 18, 237,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:46.792000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 237 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 835, e.id, 18, 238,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:46.919000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 238 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 836, e.id, 18, 239,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:47.047000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 239 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 837, e.id, 18, 240,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:47.174000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 240 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 838, e.id, 18, 241,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:47.315000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 241 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 839, e.id, 18, 242,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:47.442000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 242 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 840, e.id, 18, 243,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:47.570000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 243 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 841, e.id, 18, 244,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:47.697000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 244 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 842, e.id, 18, 245,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:47.824000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 245 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 843, e.id, 18, 246,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:47.951000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 246 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 844, e.id, 18, 247,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:48.078000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 247 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 845, e.id, 18, 248,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:48.205000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 248 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 846, e.id, 18, 249,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:48.332000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 249 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 847, e.id, 18, 250,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:48.459000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 250 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 848, e.id, 18, 251,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:48.586000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 251 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 849, e.id, 18, 252,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:48.714000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 252 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 850, e.id, 18, 253,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:48.841000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 253 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 851, e.id, 18, 254,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:48.976000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 254 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 852, e.id, 18, 255,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:49.103000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 255 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 853, e.id, 18, 256,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:49.230000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 256 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 854, e.id, 18, 257,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:49.356000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 257 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 855, e.id, 18, 258,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:49.483000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 258 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 856, e.id, 18, 259,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:49.610000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 259 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 857, e.id, 18, 260,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:49.738000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 260 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 858, e.id, 18, 261,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:49.864000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 261 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 859, e.id, 18, 262,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:49.991000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 262 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 860, e.id, 18, 263,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:50.118000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 263 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 861, e.id, 18, 264,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:50.245000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 264 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 862, e.id, 18, 265,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:50.372000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 265 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 863, e.id, 18, 266,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:50.499000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 266 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 864, e.id, 18, 267,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:50.626000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 267 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 865, e.id, 18, 268,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:50.753000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 268 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 866, e.id, 18, 269,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:50.880000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 269 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 867, e.id, 18, 270,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:51.007000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 270 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 868, e.id, 18, 271,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:51.134000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 271 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 869, e.id, 18, 272,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:51.261000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 272 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 870, e.id, 18, 273,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:51.388000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 273 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 871, e.id, 18, 274,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:51.514000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 274 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 872, e.id, 18, 275,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:51.641000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 275 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 873, e.id, 18, 276,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:51.768000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 276 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 874, e.id, 18, 277,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:51.895000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 277 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 875, e.id, 18, 278,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:52.022000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 278 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 876, e.id, 18, 279,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:52.149000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 279 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 877, e.id, 18, 280,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:52.276000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 280 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 878, e.id, 18, 281,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:52.403000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 281 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 879, e.id, 18, 282,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:52.530000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 282 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 880, e.id, 18, 283,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:52.657000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 283 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 881, e.id, 18, 284,
  FALSE, NULL,
  NULL, NULL, '2026-08-11T17:51:52.784000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 18 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 284 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 882, e.id, 19, 765,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:34.756000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 765 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 883, e.id, 19, 766,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:35.021000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 766 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 884, e.id, 19, 767,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:35.145000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 767 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 885, e.id, 19, 768,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:35.269000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 768 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 886, e.id, 19, 769,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:35.393000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 769 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 887, e.id, 19, 770,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:35.517000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 770 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 888, e.id, 19, 771,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:35.641000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 771 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 889, e.id, 19, 772,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:35.765000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 772 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 890, e.id, 19, 773,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:35.889000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 773 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 891, e.id, 19, 774,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:36.013000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 774 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 892, e.id, 19, 775,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:36.137000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 775 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 893, e.id, 19, 776,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:36.261000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 776 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 894, e.id, 19, 777,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:36.384000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 777 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 895, e.id, 19, 778,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:36.508000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 778 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 896, e.id, 19, 779,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:36.632000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 779 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 897, e.id, 19, 780,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:36.755000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 780 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 898, e.id, 19, 781,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:36.879000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 781 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 899, e.id, 19, 782,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:37.003000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 782 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 900, e.id, 19, 783,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:37.126000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 783 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 901, e.id, 19, 784,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:37.251000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 784 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 902, e.id, 19, 785,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:37.374000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 785 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 903, e.id, 19, 786,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:37.498000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 786 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 904, e.id, 19, 787,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:37.622000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 787 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 905, e.id, 19, 788,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:37.746000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 788 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 906, e.id, 19, 789,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:37.870000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 789 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 907, e.id, 19, 790,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:37.993000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 790 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 908, e.id, 19, 791,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:38.117000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 791 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 909, e.id, 19, 792,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:38.240000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 792 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 910, e.id, 19, 793,
  FALSE, NULL,
  NULL, NULL, '2026-08-12T03:22:38.364000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 19 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 793 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 945, e.id, 21, 91,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.529000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 91 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 946, e.id, 21, 92,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.591000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 92 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 947, e.id, 21, 93,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.606000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 93 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 948, e.id, 21, 94,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.620000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 94 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 949, e.id, 21, 95,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.635000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 95 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 950, e.id, 21, 96,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.650000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 96 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 951, e.id, 21, 97,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.665000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 97 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 952, e.id, 21, 98,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.679000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 98 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 953, e.id, 21, 99,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.693000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 99 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 954, e.id, 21, 100,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.707000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 100 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 955, e.id, 21, 101,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.722000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 101 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 956, e.id, 21, 102,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.737000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 102 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 957, e.id, 21, 103,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.751000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 103 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 958, e.id, 21, 104,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.765000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 104 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 959, e.id, 21, 105,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.777000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 105 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 960, e.id, 21, 106,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.791000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 106 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 961, e.id, 21, 107,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.805000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 107 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 962, e.id, 21, 108,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.820000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 108 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 963, e.id, 21, 109,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.836000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 109 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 964, e.id, 21, 110,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.851000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 110 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 965, e.id, 21, 111,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.865000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 111 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 966, e.id, 21, 112,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.880000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 112 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 967, e.id, 21, 113,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.895000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 113 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 968, e.id, 21, 114,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.910000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 114 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 969, e.id, 21, 115,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.924000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 115 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 970, e.id, 21, 116,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.937000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 116 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 971, e.id, 21, 117,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.950000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 117 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 972, e.id, 21, 118,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.965000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 118 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 973, e.id, 21, 119,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.979000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 119 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 974, e.id, 21, 120,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:19.992000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 120 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 975, e.id, 21, 121,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.008000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 121 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 976, e.id, 21, 122,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.021000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 122 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 977, e.id, 21, 123,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.035000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 123 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 978, e.id, 21, 124,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.048000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 124 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 979, e.id, 21, 125,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.063000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 125 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 980, e.id, 21, 126,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.076000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 126 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 981, e.id, 21, 127,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.090000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 127 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 982, e.id, 21, 128,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.105000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 128 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 983, e.id, 21, 129,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.119000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 129 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 984, e.id, 21, 130,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.134000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 130 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 985, e.id, 21, 131,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.147000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 131 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 986, e.id, 21, 132,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.161000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 132 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 987, e.id, 21, 133,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.175000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 133 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 988, e.id, 21, 134,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.190000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 134 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 989, e.id, 21, 135,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.204000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 135 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 990, e.id, 21, 136,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.219000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 136 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 991, e.id, 21, 137,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.235000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 137 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 992, e.id, 21, 138,
  FALSE, NULL,
  NULL, NULL, '2026-08-22T13:03:20.251000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 21 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 138 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1737, e.id, 43, 91,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 91 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1738, e.id, 43, 92,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 92 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1739, e.id, 43, 93,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 93 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1740, e.id, 43, 94,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 94 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1741, e.id, 43, 95,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 95 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1742, e.id, 43, 96,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 96 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1743, e.id, 43, 97,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 97 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1744, e.id, 43, 98,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 98 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1745, e.id, 43, 99,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 99 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1746, e.id, 43, 100,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 100 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1747, e.id, 43, 101,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 101 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1748, e.id, 43, 102,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 102 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1749, e.id, 43, 103,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 103 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1750, e.id, 43, 104,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 104 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1751, e.id, 43, 105,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 105 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1752, e.id, 43, 106,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 106 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1753, e.id, 43, 107,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 107 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1754, e.id, 43, 108,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 108 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1755, e.id, 43, 109,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 109 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1756, e.id, 43, 110,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 110 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1757, e.id, 43, 111,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 111 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1758, e.id, 43, 112,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 112 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1759, e.id, 43, 113,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 113 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1760, e.id, 43, 114,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 114 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1761, e.id, 43, 115,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 115 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1762, e.id, 43, 116,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 116 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1763, e.id, 43, 117,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 117 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1764, e.id, 43, 118,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 118 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1765, e.id, 43, 119,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 119 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1766, e.id, 43, 120,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 120 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1767, e.id, 43, 121,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 121 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1768, e.id, 43, 122,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 122 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1769, e.id, 43, 123,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 123 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1770, e.id, 43, 124,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 124 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1771, e.id, 43, 125,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 125 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1772, e.id, 43, 126,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 126 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1773, e.id, 43, 127,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 127 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1774, e.id, 43, 128,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 128 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1775, e.id, 43, 129,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 129 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1776, e.id, 43, 130,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 130 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1777, e.id, 43, 131,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 131 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1778, e.id, 43, 132,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 132 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1779, e.id, 43, 133,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 133 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1780, e.id, 43, 134,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 134 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1781, e.id, 43, 135,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 135 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1782, e.id, 43, 136,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 136 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1783, e.id, 43, 137,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 137 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tb_turma_aulas
  (id, empresa_id, turma_id, aula_id, concluida, data_realizacao, marcada_por, desmarcada_por, updated_at)
SELECT 1784, e.id, 43, 138,
  FALSE, NULL,
  NULL, NULL, '2026-09-10T22:14:37.222000+00:00'
FROM tb_empresas e WHERE e.slug = 'jumper-pomerode'
  AND EXISTS (SELECT 1 FROM tb_turmas t WHERE t.id = 43 AND t.empresa_id = e.id)
  AND EXISTS (SELECT 1 FROM tb_aulas a WHERE a.id = 138 AND a.empresa_id = e.id)
ON CONFLICT (id) DO NOTHING;

SELECT setval('tb_turma_aulas_id_seq', (SELECT MAX(id) FROM tb_turma_aulas) + 1);

-- REPORTE
SELECT 'CARGOS' AS section, COUNT(*) AS total FROM tb_cargos
JOIN tb_empresas e ON e.id = empresa_id WHERE e.slug = 'jumper-pomerode';
SELECT 'CURSOS' AS section, COUNT(*) AS total FROM tb_cursos
JOIN tb_empresas e ON e.id = empresa_id WHERE e.slug = 'jumper-pomerode';
SELECT 'AULAS' AS section, COUNT(*) AS total FROM tb_aulas a
JOIN tb_cursos c ON c.id = a.curso_id
JOIN tb_empresas e ON e.id = c.empresa_id WHERE e.slug = 'jumper-pomerode';
SELECT 'TURMAS' AS section, status, COUNT(*) AS total FROM tb_turmas
JOIN tb_empresas e ON e.id = empresa_id WHERE e.slug = 'jumper-pomerode' GROUP BY status;
SELECT 'TURMA_AULAS' AS section, COUNT(*) AS total FROM tb_turma_aulas ta
JOIN tb_turmas t ON t.id = ta.turma_id
JOIN tb_empresas e ON e.id = t.empresa_id WHERE e.slug = 'jumper-pomerode';

COMMIT;