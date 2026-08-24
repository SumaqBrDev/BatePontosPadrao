require('dotenv').config();
const { Client } = require('pg');
const client = new Client({connectionString: process.env.DATABASE_URL});
client.connect().then(async () => {
  await client.query("UPDATE tb_empresas SET nome = 'Educore360', slug = 'bate-pontos-app' WHERE slug = 'bate-pontos-app'");
  const r = await client.query('SELECT id, nome, slug FROM tb_empresas');
  console.log('Empresas:', JSON.stringify(r.rows, null, 2));
  await client.end();
}).catch(e => console.error(e));