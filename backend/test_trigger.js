const { Client } = require('pg');

async function debugPg() {
  const client = new Client({ connectionString: 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public' });
  try {
    await client.connect();
    // Limpar tb_registros_ponto para evitar erro de UNIQUE constraint
    await client.query("DELETE FROM tb_registros_ponto WHERE usuario_id = 'b0db1501-3f4d-46b1-a88c-8e9c44a83803'");
    
    console.log('Inserting with hora_entrada only...');
    await client.query(`
      INSERT INTO tb_registros_ponto (usuario_id, data_registro, hora_entrada)
      VALUES ($1, $2, $3)
    `, ['b0db1501-3f4d-46b1-a88c-8e9c44a83803', '2026-03-20', '09:00:00-03']);
    console.log('Insert OK');

  } catch (err) {
    console.error('DEBUG ERROR:', err.message);
  } finally {
    await client.end();
  }
}

debugPg();
