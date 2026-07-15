const { Client } = require('pg');

const DATABASE_URL = "postgresql://neondb_owner:npg_xZpyiETVeb93@ep-summer-mouse-acykjeoc-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function main() {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();
  
  // Check sample data
  const tables = [
    'tb_usuarios', 'tb_cursos', 'tb_turmas', 'tb_aulas', 
    'tb_cargos', 'tb_funcionario_cargos', 'tb_professor_cursos', 'tb_turma_aulas'
  ];
  
  for (const table of tables) {
    const res = await client.query(`SELECT empresa_id, count(*) as cnt FROM ${table} GROUP BY empresa_id`);
    console.log(`\n=== ${table} ===`);
    res.rows.forEach(r => console.log(`  empresa_id: ${r.empresa_id || 'NULL'} - count: ${r.cnt}`));
  }
  
  await client.end();
}

main().catch(e => { console.error(e); process.exit(1); });