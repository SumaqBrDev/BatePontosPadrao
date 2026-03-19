const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function run() {
  const connectionString = 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public';
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const hash = bcrypt.hashSync('admin123', 10);
    const result = await client.query('UPDATE tb_usuarios SET senha_hash = $1 WHERE email = $2', [hash, 'admin@escola.com.br']);
    console.log('Update result:', result.rowCount);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

run();
