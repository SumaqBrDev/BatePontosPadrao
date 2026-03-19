const { Client } = require('pg');

async function fixTimes() {
  const client = new Client({ connectionString: 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public' });
  try {
    await client.connect();
    console.log('Migrating timetz to VARCHAR(5)...');
    
    // Convert all TIMETZ columns to VARCHAR(5) capturing only HH:MM under GMT-3
    // Since existing data is in UTC (+00), we cast it with timezone AT TIME ZONE 'America/Sao_Paulo'
    const stmts = [
      `ALTER TABLE tb_registros_ponto ALTER COLUMN hora_entrada TYPE VARCHAR(5) USING (hora_entrada AT TIME ZONE 'America/Sao_Paulo')::time::varchar(5);`,
      `ALTER TABLE tb_registros_ponto ALTER COLUMN saida_almoco TYPE VARCHAR(5) USING (saida_almoco AT TIME ZONE 'America/Sao_Paulo')::time::varchar(5);`,
      `ALTER TABLE tb_registros_ponto ALTER COLUMN retorno_almoco TYPE VARCHAR(5) USING (retorno_almoco AT TIME ZONE 'America/Sao_Paulo')::time::varchar(5);`,
      `ALTER TABLE tb_registros_ponto ALTER COLUMN hora_saida TYPE VARCHAR(5) USING (hora_saida AT TIME ZONE 'America/Sao_Paulo')::time::varchar(5);`
    ];

    for (const stmt of stmts) {
      await client.query(stmt);
    }

    console.log('Updating trigger function casting to use TIME instead of TIMETZ where applicable...');
    await client.query(`
    CREATE OR REPLACE FUNCTION fn_calcular_ponto()
    RETURNS TRIGGER AS $$
    DECLARE
        v_carga_diaria INTEGER;
        v_almoco_max INTEGER;
        v_total_min INTEGER;
        v_almoco_min INTEGER := 0;
        v_dow INTEGER;
    BEGIN
        SELECT carga_horaria_diaria, tempo_almoco_maximo INTO v_carga_diaria, v_almoco_max  FROM tb_configuracoes ORDER BY id DESC LIMIT 1;
        v_dow := EXTRACT(DOW FROM NEW.data_registro);

        IF NEW.saida_almoco IS NOT NULL AND NEW.retorno_almoco IS NOT NULL THEN
            NEW.tempo_almoco := to_char(date_trunc('minute', NEW.retorno_almoco::time - NEW.saida_almoco::time), 'HH24:MI');
            v_almoco_min := EXTRACT(EPOCH FROM (NEW.tempo_almoco::interval)) / 60;
        END IF;

        IF NEW.hora_entrada IS NULL OR NEW.hora_saida IS NULL THEN
            NEW.status := 'incompleto';
            RETURN NEW;
        END IF;

        IF NEW.saida_almoco IS NULL THEN
            NEW.total_trabalhado := to_char(date_trunc('minute', NEW.hora_saida::time - NEW.hora_entrada::time), 'HH24:MI');
        ELSE
            NEW.total_trabalhado := to_char(date_trunc('minute', (NEW.hora_saida::time - NEW.hora_entrada::time) - (NEW.tempo_almoco::interval)), 'HH24:MI');
        END IF;

        v_total_min := EXTRACT(EPOCH FROM (NEW.total_trabalhado::interval)) / 60;

        IF v_dow = 6 THEN
            v_carga_diaria := 240; v_almoco_max := 0;     
        ELSIF v_dow = 0 THEN
            v_carga_diaria := 0; 
        END IF;

        IF v_dow = 6 THEN
            IF v_total_min >= v_carga_diaria THEN NEW.status := 'verde'; ELSE NEW.status := 'amarelo'; END IF;
        ELSE
            IF v_total_min >= v_carga_diaria AND v_almoco_min <= v_almoco_max THEN NEW.status := 'verde';
            ELSIF v_total_min < v_carga_diaria THEN NEW.status := 'amarelo';
            ELSE NEW.status := 'vermelho'; END IF;
        END IF;

        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
    `);

    console.log('Database Schema Migrated!');
  } catch (err) {
    console.error('Erro:', err);
  } finally {
    await client.end();
  }
}
fixTimes();
