const { Client } = require('pg');

// Simulates what the fixed backend now does
async function testQuery() {
  const client = new Client({ connectionString: 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public' });
  try {
    await client.connect();

    // Simulate: hoje = '2026-03-18', dataHoje = new Date('2026-03-18T12:00:00Z')
    const today = '2026-03-18';
    const inicio = new Date(`${today.substring(0,7)}-01T12:00:00Z`); // 2026-03-01T12:00:00Z
    const fim = new Date(`${today.substring(0,7)}-31T12:00:00Z`);    // 2026-03-31T12:00:00Z
    const dataHoje = new Date(today + 'T12:00:00Z');

    console.log('Range:', inicio.toISOString(), 'to', fim.toISOString());
    console.log('Hoje:', dataHoje.toISOString());

    const res = await client.query(`
      SELECT data_registro, hora_entrada, status FROM tb_registros_ponto 
      WHERE usuario_id = 'b0db1501-3f4d-46b1-a88c-8e9c44a83803'
        AND data_registro >= $1 AND data_registro <= $2
    `, [inicio.toISOString(), fim.toISOString()]);
    console.log('Registros encontrados na faixa do mês:', res.rows);

    const hoje_res = await client.query(`
      SELECT data_registro, hora_entrada, status FROM tb_registros_ponto 
      WHERE usuario_id = 'b0db1501-3f4d-46b1-a88c-8e9c44a83803'
        AND data_registro = $1
    `, [dataHoje.toISOString()]);
    console.log('Registro de hoje:', hoje_res.rows);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}
testQuery();
