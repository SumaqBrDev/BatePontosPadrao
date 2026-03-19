const { Client } = require('pg');

async function run() {
  const connectionString = 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public';
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query('SELECT id, email, ativo, deleted_at FROM tb_usuarios');
    console.log('Usuarios no banco:', result.rows);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

run();
