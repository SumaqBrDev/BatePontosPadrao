const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function run() {
  const connectionString = 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public';
  const client = new Client({ connectionString });

  try {
    await client.connect();
    console.log('Conectado ao PostgreSQL!');

    const scriptBase = fs.readFileSync(path.join(__dirname, '../database_init.sql'), 'utf-8');
    console.log('Executando database_init.sql...');
    await client.query(scriptBase);
    console.log('database_init.sql executado com sucesso.');

    const scriptPatch = fs.readFileSync(path.join(__dirname, '../patch_v2_producao.sql'), 'utf-8');
    console.log('Executando patch_v2_producao.sql...');
    await client.query(scriptPatch);
    console.log('patch_v2_producao.sql executado com sucesso.');

  } catch (error) {
    console.error('Erro ao executar scripts SQL:', error);
  } finally {
    await client.end();
    console.log('Desconectado.');
  }
}

run();
