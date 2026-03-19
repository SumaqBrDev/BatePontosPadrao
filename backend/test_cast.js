const { Client } = require('pg');

async function test() {
  const client = new Client({ connectionString: 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public' });
  try {
    await client.connect();
    const res = await client.query(`SELECT (hora_entrada AT TIME ZONE 'America/Sao_Paulo')::time::varchar(5) as val FROM tb_registros_ponto LIMIT 1;`);
    console.log(res.rows);
  } catch (err) {
    console.error(err.message);
  } finally {
    await client.end();
  }
}
test();
