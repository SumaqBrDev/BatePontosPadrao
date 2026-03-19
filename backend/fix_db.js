const { Client } = require('pg');

async function fix() {
  const client = new Client({ connectionString: 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public' });
  try {
    await client.connect();

    // 1. Drop trigger function so we can modify table
    await client.query(`DROP TRIGGER IF EXISTS tr_calcular_ponto ON tb_registros_ponto;`);

    // 2. Alter column types to VARCHAR(10) for Prisma compatibility
    await client.query(`ALTER TABLE tb_registros_ponto ALTER COLUMN tempo_almoco TYPE VARCHAR(10) USING tempo_almoco::text;`);
    await client.query(`ALTER TABLE tb_registros_ponto ALTER COLUMN total_trabalhado TYPE VARCHAR(10) USING total_trabalhado::text;`);

    // 3. Recreate function with explicit VARCHAR casting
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
        -- Horários base default
        SELECT carga_horaria_diaria, tempo_almoco_maximo 
        INTO v_carga_diaria, v_almoco_max 
        FROM tb_configuracoes 
        ORDER BY id DESC LIMIT 1;

        v_dow := EXTRACT(DOW FROM NEW.data_registro);

        -- Calculando tempo de almoço (interval virando varchar)
        IF NEW.saida_almoco IS NOT NULL AND NEW.retorno_almoco IS NOT NULL THEN
            NEW.tempo_almoco := (date_trunc('minute', NEW.retorno_almoco - NEW.saida_almoco))::text;
            -- extract epoch from interval is tricky if it's text, we cast back
            v_almoco_min := EXTRACT(EPOCH FROM (NEW.tempo_almoco::interval)) / 60;
        END IF;

        IF NEW.hora_entrada IS NULL OR NEW.hora_saida IS NULL THEN
            NEW.status := 'incompleto';
            RETURN NEW;
        END IF;

        IF NEW.saida_almoco IS NULL THEN
            NEW.total_trabalhado := (date_trunc('minute', NEW.hora_saida - NEW.hora_entrada))::text;
        ELSE
            NEW.total_trabalhado := (date_trunc('minute', (NEW.hora_saida - NEW.hora_entrada) - (NEW.tempo_almoco::interval)))::text;
        END IF;

        v_total_min := EXTRACT(EPOCH FROM (NEW.total_trabalhado::interval)) / 60;

        IF v_dow = 6 THEN
            v_carga_diaria := 240; 
            v_almoco_max := 0;     
        ELSIF v_dow = 0 THEN
            v_carga_diaria := 0; 
        END IF;

        IF v_dow = 6 THEN
            IF v_total_min >= v_carga_diaria THEN
                NEW.status := 'verde';
            ELSE
                NEW.status := 'amarelo';
            END IF;
        ELSE
            IF v_total_min >= v_carga_diaria AND v_almoco_min <= v_almoco_max THEN
                NEW.status := 'verde';
            ELSIF v_total_min < v_carga_diaria THEN
                NEW.status := 'amarelo';
            ELSE
                NEW.status := 'vermelho';
            END IF;
        END IF;

        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
    `);

    // 4. Recreate trigger
    await client.query(`
    CREATE TRIGGER tr_calcular_ponto
    BEFORE INSERT OR UPDATE ON tb_registros_ponto
    FOR EACH ROW
    EXECUTE FUNCTION fn_calcular_ponto();
    `);

    console.log('Database Schema Migrated from INTERVAL to VARCHAR(10)!');

  } catch (err) {
    console.error('Erro:', err);
  } finally {
    await client.end();
  }
}
fix();
