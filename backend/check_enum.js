const { Client } = require('pg');

const DATABASE_URL = "postgresql://neondb_owner:npg_xZpyiETVeb93@ep-summer-mouse-acykjeoc-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function main() {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();
  
  // Check enum values
  const enumVals = await client.query(`
    SELECT enumlabel FROM pg_enum 
    WHERE enumtypid = 'tp_usuario'::regtype 
    ORDER BY enumsortorder
  `);
  
  console.log('=== tp_usuario enum values ===');
  enumVals.rows.forEach(r => console.log(' -', r.enumlabel));
  
  const enumVals2 = await client.query(`
    SELECT enumlabel FROM pg_enum 
    WHERE enumtypid = 'tp_status_ponto'::regtype 
    ORDER BY enumsortorder
  `);
  
  console.log('\n=== tp_status_ponto enum values ===');
  enumVals2.rows.forEach(r => console.log(' -', r.enumlabel));
  
  // Check empresas
  const empresas = await client.query('SELECT * FROM tb_empresas');
  console.log('\n=== Empresas ===');
  empresas.rows.forEach(e => console.log(e));
  
  // Check configuracoes_empresa
  const configs = await client.query('SELECT * FROM tb_configuracoes_empresa');
  console.log('\n=== Configuracoes Empresa ===');
  configs.rows.forEach(c => console.log(c));
  
  await client.end();
}

main().catch(e => { console.error(e); process.exit(1); });