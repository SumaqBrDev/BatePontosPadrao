const { Client } = require('pg');

async function fixTrigger() {
  const client = new Client({ connectionString: 'postgresql://postgres:P4ssw0rd1@localhost:5432/postgres?schema=public' });
  try {
    await client.connect();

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
        SELECT carga_horaria_diaria, tempo_almoco_maximo
          INTO v_carga_diaria, v_almoco_max
          FROM tb_configuracoes ORDER BY id DESC LIMIT 1;

        v_dow := EXTRACT(DOW FROM NEW.data_registro);

        -- Carga de sábado = 4h (240 min); Domingo = 0
        IF v_dow = 6 THEN
            v_carga_diaria := 240;
            v_almoco_max   := 0;
        ELSIF v_dow = 0 THEN
            v_carga_diaria := 0;
        END IF;

        -- Calcular tempo de almoço
        IF NEW.saida_almoco IS NOT NULL AND NEW.retorno_almoco IS NOT NULL THEN
            NEW.tempo_almoco := to_char(
                date_trunc('minute', NEW.retorno_almoco::time - NEW.saida_almoco::time),
                'HH24:MI'
            );
            v_almoco_min := EXTRACT(EPOCH FROM (NEW.retorno_almoco::time - NEW.saida_almoco::time)) / 60;
        END IF;

        -- Se ainda não tem entrada ou saída, fica incompleto
        IF NEW.hora_entrada IS NULL OR NEW.hora_saida IS NULL THEN
            NEW.status := 'incompleto';
            RETURN NEW;
        END IF;

        -- Calcular total trabalhado
        IF NEW.saida_almoco IS NULL OR NEW.retorno_almoco IS NULL THEN
            -- Sem almoço registrado: saída - entrada
            NEW.total_trabalhado := to_char(
                date_trunc('minute', NEW.hora_saida::time - NEW.hora_entrada::time),
                'HH24:MI'
            );
        ELSE
            -- Com almoço: (saída - entrada) - tempo_almoço
            NEW.total_trabalhado := to_char(
                date_trunc('minute',
                    (NEW.hora_saida::time - NEW.hora_entrada::time)
                    - (NEW.retorno_almoco::time - NEW.saida_almoco::time)
                ),
                'HH24:MI'
            );
        END IF;

        v_total_min := EXTRACT(EPOCH FROM (NEW.total_trabalhado::interval)) / 60;

        -- Classificar status:
        --   vermelho = horas extras (> carga) OU almoço excedido
        --   verde    = dentro do esperado (= carga ± 0) e almoço OK
        --   amarelo  = menos do que a carga esperada
        IF v_dow = 0 THEN
            -- Domingo não deve ter registro, marca como irregular
            NEW.status := 'vermelho';
        ELSIF v_total_min > v_carga_diaria THEN
            -- MAIS HORAS DO QUE O ESPERADO = Irregular (horas extras)
            NEW.status := 'vermelho';
        ELSIF v_almoco_min > v_almoco_max AND v_almoco_max > 0 THEN
            -- Almoço excedeu o limite = Irregular
            NEW.status := 'vermelho';
        ELSIF v_total_min = v_carga_diaria THEN
            NEW.status := 'verde';
        ELSIF v_total_min >= v_carga_diaria - 5 THEN
            -- Até 5 minutos abaixo = verde (tolerância mínima de registro)
            NEW.status := 'verde';
        ELSE
            NEW.status := 'amarelo';
        END IF;

        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
    `);

    console.log('Trigger updated!');

    // Recalcular todos os registros existentes reaplicando o trigger simulando um update
    await client.query(`
      UPDATE tb_registros_ponto
      SET hora_entrada = hora_entrada
      WHERE hora_entrada IS NOT NULL OR hora_saida IS NOT NULL;
    `);

    console.log('All existing records recalculated.');
  } catch (err) {
    console.error('Erro:', err);
  } finally {
    await client.end();
  }
}
fixTrigger();
