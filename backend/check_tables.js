const { Client } = require('pg');

const DATABASE_URL = "postgresql://neondb_owner:npg_xZpyiETVeb93@ep-summer-mouse-acykjeoc-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function main() {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();
  
  // Get all tables
  const tables = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name
  `);
  
  console.log('=== TABELAS NO NEON ===');
  tables.rows.forEach(r => console.log(r.table_name));
  
  // Get columns for each table
  for (const row of tables.rows) {
    const cols = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
      ORDER BY ordinal_position
    `, [row.table_name]);
    
    console.log(`\n--- ${row.table_name} ---`);
    cols.rows.forEach(c => console.log(`  ${c.column_name}: ${c.data_type} ${c.is_nullable === 'NO' ? 'NOT NULL' : ''} ${c.column_default ? 'DEFAULT ' + c.column_default : ''}`));
  }
  
  await client.end();
}

main().catch(e => { console.error(e); process.exit(1); });