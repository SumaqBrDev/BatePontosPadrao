const { Client } = require('pg');

async function restore() {
  const client = new Client({ connectionString: 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public' });
  try {
    await client.connect();
    
    // Deleta o lixo do teste dia 20
    await client.query("DELETE FROM tb_registros_ponto WHERE data_registro = '2026-03-20'");

    // Insere o registro incompleto real de hoje!
    await client.query(`
      INSERT INTO tb_registros_ponto (usuario_id, data_registro, hora_entrada, status)
      VALUES ($1, '2026-03-18', '21:00', 'incompleto')
    `, ['b0db1501-3f4d-46b1-a88c-8e9c44a83803']);
    
    console.log('Restored!');
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}
restore();
