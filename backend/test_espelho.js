const { Client } = require('pg');

async function test() {
  const client = new Client({ connectionString: 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public' });
  try {
    await client.connect();
    const res = await client.query("SELECT data_registro, hora_entrada, hora_saida FROM tb_registros_ponto WHERE usuario_id = 'b0db1501-3f4d-46b1-a88c-8e9c44a83803' ORDER BY data_registro DESC LIMIT 5;");
    console.log('Registros:', res.rows);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}
test();
