const { Client } = require('pg');

const DATABASE_URL = "postgresql://neondb_owner:npg_xZpyiETVeb93@ep-summer-mouse-acykjeoc-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function main() {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();
  
  const empresaId = 'efece811-b240-4d6a-a869-d8ef55f35141';
  
  // 1. Copy config from tb_configuracoes to tb_configuracoes_empresa
  console.log('1. Migrando configuracoes...');
  const config = await client.query('SELECT * FROM tb_configuracoes ORDER BY id ASC LIMIT 1');
  if (config.rows.length > 0) {
    const c = config.rows[0];
    await client.query(`
      INSERT INTO tb_configuracoes_empresa (empresa_id, carga_horaria_diaria, tempo_almoco_maximo, fuso_horario, criado_em, atualizado_em)
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      ON CONFLICT (empresa_id) DO UPDATE SET
        carga_horaria_diaria = EXCLUDED.carga_horaria_diaria,
        tempo_almoco_maximo = EXCLUDED.tempo_almoco_maximo,
        fuso_horario = EXCLUDED.fuso_horario,
        atualizado_em = NOW()
    `, [empresaId, c.carga_horaria_diaria, c.tempo_almoco_maximo, c.fuso_horario]);
    console.log('   Config migrada para empresa');
  }
  
  // 2. Update usuarios with empresa_id
  console.log('2. Atualizando usuarios...');
  const usuarios = await client.query('SELECT id FROM tb_usuarios WHERE empresa_id IS NULL');
  for (const u of usuarios.rows) {
    await client.query('UPDATE tb_usuarios SET empresa_id = $1 WHERE id = $2', [empresaId, u.id]);
  }
  console.log(`   ${usuarios.rows.length} usuarios atualizados`);
  
  // 3. Update cursos with empresa_id
  console.log('3. Atualizando cursos...');
  const cursos = await client.query('SELECT id FROM tb_cursos WHERE empresa_id IS NULL');
  for (const c of cursos.rows) {
    await client.query('UPDATE tb_cursos SET empresa_id = $1 WHERE id = $2', [empresaId, c.id]);
  }
  console.log(`   ${cursos.rows.length} cursos atualizados`);
  
  // 4. Update turmas with empresa_id
  console.log('4. Atualizando turmas...');
  const turmas = await client.query('SELECT id FROM tb_turmas WHERE empresa_id IS NULL');
  for (const t of turmas.rows) {
    await client.query('UPDATE tb_turmas SET empresa_id = $1 WHERE id = $2', [empresaId, t.id]);
  }
  console.log(`   ${turmas.rows.length} turmas atualizados`);
  
  // 5. Update aulas with empresa_id
  console.log('5. Atualizando aulas...');
  const aulas = await client.query('SELECT id FROM tb_aulas WHERE empresa_id IS NULL');
  for (const a of aulas.rows) {
    await client.query('UPDATE tb_aulas SET empresa_id = $1 WHERE id = $2', [empresaId, a.id]);
  }
  console.log(`   ${aulas.rows.length} aulas atualizados`);
  
  // 6. Update cargos with empresa_id
  console.log('6. Atualizando cargos...');
  const cargos = await client.query('SELECT id FROM tb_cargos WHERE empresa_id IS NULL');
  for (const c of cargos.rows) {
    await client.query('UPDATE tb_cargos SET empresa_id = $1 WHERE id = $2', [empresaId, c.id]);
  }
  console.log(`   ${cargos.rows.length} cargos atualizados`);
  
  // 7. Update funcionario_cargos with empresa_id
  console.log('7. Atualizando funcionario_cargos...');
  const fc = await client.query('SELECT id FROM tb_funcionario_cargos WHERE empresa_id IS NULL');
  for (const f of fc.rows) {
    await client.query('UPDATE tb_funcionario_cargos SET empresa_id = $1 WHERE id = $2', [empresaId, f.id]);
  }
  console.log(`   ${fc.rows.length} funcionario_cargos atualizados`);
  
  // 8. Update professor_cursos with empresa_id
  console.log('8. Atualizando professor_cursos...');
  const pc = await client.query('SELECT id FROM tb_professor_cursos WHERE empresa_id IS NULL');
  for (const p of pc.rows) {
    await client.query('UPDATE tb_professor_cursos SET empresa_id = $1 WHERE id = $2', [empresaId, p.id]);
  }
  console.log(`   ${pc.rows.length} professor_cursos atualizados`);
  
  // 9. Update turma_aulas with empresa_id
  console.log('9. Atualizando turma_aulas...');
  const ta = await client.query('SELECT id FROM tb_turma_aulas WHERE empresa_id IS NULL');
  for (const t of ta.rows) {
    await client.query('UPDATE tb_turma_aulas SET empresa_id = $1 WHERE id = $2', [empresaId, t.id]);
  }
  console.log(`   ${ta.rows.length} turma_aulas atualizados`);
  
  console.log('\n✅ Migração de dados concluída!');
  
  await client.end();
}

main().catch(e => { console.error(e); process.exit(1); });