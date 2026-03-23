/*
  =============================================================================
  PROJETO: Bate Pontos Jumper
  VERSÃO: 2.0 (Produção)
  DESCRIÇÃO: Script SQL completo com soft delete, refresh tokens e índices.
  DBA: Antigravity Senior DBA
  ATUALIZADO: 2026-03-18
  =============================================================================
*/

-- 1. Limpeza do ambiente
-- CUIDADO: O comando abaixo remove todo o schema public e recria.
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

-- 2. Criação de TIPOS CUSTOMIZADOS (ENUMs)
CREATE TYPE tp_usuario AS ENUM ('administrador', 'colaborador');
CREATE TYPE tp_status_ponto AS ENUM ('verde', 'amarelo', 'vermelho', 'incompleto');

-- 3. Criação de TABELAS

-- [TABELA: tb_configuracoes]
-- Armazena os parâmetros globais do sistema.
CREATE TABLE tb_configuracoes (
    id SERIAL PRIMARY KEY,
    carga_horaria_diaria INTEGER DEFAULT 480, -- Minutos (8h)
    tempo_almoco_maximo INTEGER DEFAULT 60,   -- Minutos (1h)
    fuso_horario TEXT DEFAULT 'America/Sao_Paulo',
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- [TABELA: tb_usuarios]
-- Cadastro central de usuários.
CREATE TABLE tb_usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome_completo TEXT NOT NULL,
    cpf VARCHAR(11) UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha_hash TEXT NOT NULL, -- Esperado: hash bcrypt
    tipo tp_usuario DEFAULT 'colaborador',
    ativo BOOLEAN DEFAULT TRUE,
    trocar_senha BOOLEAN DEFAULT FALSE,
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL -- Soft delete: NULL = ativo
);

-- [TABELA: tb_registros_ponto]
-- Diário de horários.
CREATE TABLE tb_registros_ponto (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES tb_usuarios(id) ON DELETE RESTRICT,
    data_registro DATE NOT NULL,
    hora_entrada TIMETZ,
    saida_almoco TIMETZ,
    retorno_almoco TIMETZ,
    hora_saida TIMETZ,
    total_trabalhado INTERVAL,
    tempo_almoco INTERVAL,
    status tp_status_ponto DEFAULT 'incompleto',
    editado BOOLEAN DEFAULT FALSE,
    
    -- Não permite registros duplicados para o mesmo dia e usuário
    CONSTRAINT unq_usuario_data UNIQUE (usuario_id, data_registro)
);

-- [TABELA: tb_historico_edicoes]
-- Auditoria de alterações manuais.
CREATE TABLE tb_historico_edicoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ponto_id UUID NOT NULL REFERENCES tb_registros_ponto(id) ON DELETE CASCADE,
    editor_id UUID NOT NULL REFERENCES tb_usuarios(id) ON DELETE RESTRICT,
    snapshot_anterior JSONB,
    snapshot_novo JSONB,
    justificativa TEXT NOT NULL,
    data_edicao TIMESTAMPTZ DEFAULT NOW()
);

-- [TABELA: tb_sessoes]
-- Gerenciamento de refresh tokens. Access tokens são stateless (JWT).
CREATE TABLE tb_sessoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES tb_usuarios(id) ON DELETE CASCADE,
    token TEXT UNIQUE NOT NULL,
    token_type TEXT DEFAULT 'refresh' CHECK (token_type IN ('access', 'refresh')),
    ip_address INET,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    expira_em TIMESTAMPTZ NOT NULL
);

-- 4. ÍNDICES PARA PERFORMANCE
CREATE INDEX idx_usuarios_cpf ON tb_usuarios(cpf);
CREATE INDEX idx_usuarios_email ON tb_usuarios(email);
CREATE INDEX idx_ponto_data_usuario ON tb_registros_ponto(usuario_id, data_registro);
CREATE INDEX idx_sessoes_token ON tb_sessoes(token);
CREATE INDEX idx_sessoes_usuario_id ON tb_sessoes(usuario_id);
CREATE INDEX idx_sessoes_expira_em ON tb_sessoes(expira_em);
CREATE INDEX idx_ponto_status ON tb_registros_ponto(status);
CREATE INDEX idx_usuarios_deleted_at ON tb_usuarios(deleted_at) WHERE deleted_at IS NULL;

-- 5. FUNCTIONS E TRIGGERS

-- [FUNCTION: fn_atualizar_timestamp]
-- Atualiza automaticamente o campo atualizado_em.
CREATE OR REPLACE FUNCTION fn_atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_usuarios_update
    BEFORE UPDATE ON tb_usuarios
    FOR EACH ROW EXECUTE FUNCTION fn_atualizar_timestamp();

CREATE TRIGGER trg_config_update
    BEFORE UPDATE ON tb_configuracoes
    FOR EACH ROW EXECUTE FUNCTION fn_atualizar_timestamp();

-- [FUNCTION: fn_calcular_ponto]
-- Lógica principal de cálculo de horas e status.
CREATE OR REPLACE FUNCTION fn_calcular_ponto()
RETURNS TRIGGER AS $$
DECLARE
    v_carga_diaria INTEGER;
    v_almoco_max INTEGER;
    v_total_min INTEGER;
    v_almoco_min INTEGER := 0;
    v_dow INTEGER;
BEGIN
    -- Identifica o dia da semana (0=Dom, 1=Seg, ..., 6=Sab)
    v_dow := EXTRACT(DOW FROM NEW.data_registro);

    -- Busca configurações padrão
    SELECT carga_horaria_diaria, tempo_almoco_maximo 
    INTO v_carga_diaria, v_almoco_max 
    FROM tb_configuracoes 
    ORDER BY id ASC LIMIT 1;

    -- Ajusta regras para o Sábado (DOW 6)
    IF v_dow = 6 THEN
        v_carga_diaria := 240; -- 4 horas
        v_almoco_max := 0;     -- Sem descanso
    END IF;

    -- REGRA DE VALIDAÇÃO DE CAMPOS OBRIGATÓRIOS
    IF v_dow BETWEEN 1 AND 5 THEN
        -- Segunda a Sexta: Exige 4 batidas
        IF NEW.hora_entrada IS NULL OR NEW.saida_almoco IS NULL OR 
           NEW.retorno_almoco IS NULL OR NEW.hora_saida IS NULL THEN
            NEW.status := 'incompleto';
            RETURN NEW;
        END IF;
    ELSIF v_dow = 6 THEN
        -- Sábado: Exige apenas Entrada e Saída
        IF NEW.hora_entrada IS NULL OR NEW.hora_saida IS NULL THEN
            NEW.status := 'incompleto';
            RETURN NEW;
        END IF;
    ELSE
        -- Domingo ou outros: Marcar como vermelho por padrão se houver registro sem config
        NEW.status := 'vermelho';
        RETURN NEW;
    END IF;

    -- CÁLCULOS
    
    -- Tempo de Almoço (Se houver batidas de almoço)
    IF NEW.saida_almoco IS NOT NULL AND NEW.retorno_almoco IS NOT NULL THEN
        NEW.tempo_almoco := date_trunc('minute', (NEW.retorno_almoco - NEW.saida_almoco)::INTERVAL);
        v_almoco_min := floor(EXTRACT(EPOCH FROM NEW.tempo_almoco) / 60);
    ELSE
        NEW.tempo_almoco := '00:00:00'::INTERVAL;
        v_almoco_min := 0;
    END IF;

    -- Total Trabalhado
    NEW.total_trabalhado := date_trunc('minute', ((NEW.hora_saida::time - NEW.hora_entrada::time) - NEW.tempo_almoco::INTERVAL));
    v_total_min := floor(EXTRACT(EPOCH FROM NEW.total_trabalhado::INTERVAL) / 60);

    -- STATUS (Verde se estiver dentro da carga com tolerância)
    -- Para Sábado, tolerância maior para aceitar o dia como OK se houver entrada/saída (mínimo 230 min)
    IF v_dow = 6 THEN
        IF v_total_min >= 230 THEN
            NEW.status := 'verde';
        ELSE
            NEW.status := 'amarelo';
        END IF;
    ELSE
        -- Seg-Sex: Tolerância de 5 min
        IF v_total_min BETWEEN (v_carga_diaria - 5) AND (v_carga_diaria + 5) 
           AND v_almoco_min <= (v_almoco_max + 2) THEN
            NEW.status := 'verde';
        ELSIF v_total_min < (v_carga_diaria - 5) THEN
            NEW.status := 'amarelo';
        ELSE
            NEW.status := 'vermelho';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ponto_calc_before
    BEFORE INSERT OR UPDATE ON tb_registros_ponto
    FOR EACH ROW EXECUTE FUNCTION fn_calcular_ponto();

-- 6. DADOS INICIAIS (SEED)

-- Configuração Padrão (8h dia, 1h almoço)
INSERT INTO tb_configuracoes (carga_horaria_diaria, tempo_almoco_maximo) 
VALUES (480, 60);

-- Administrador Padrão
-- Senha: Admin@2025 (Hash placeholder de 60 caracteres similar ao bcrypt)
-- Recomenda-se gerar um hash real via aplicação antes de rodar em produção.
INSERT INTO tb_usuarios (nome_completo, cpf, email, senha_hash, tipo)
VALUES (
    'Administrador do Sistema', 
    '00000000000', 
    'admin@escola.com.br', 
    '$2a$12$KPh.p1O9nO.k9S.k9S.k9S.k9S.k9S.k9S.k9S.k9S.k9S.k9S.k9S',
    'administrador'
);

-- 7. COMENTÁRIOS DE TABELA
COMMENT ON TABLE tb_usuarios IS 'Gestão central de usuários do sistema.';
COMMENT ON TABLE tb_registros_ponto IS 'Espelho de ponto diário dos colaboradores.';
COMMENT ON TABLE tb_historico_edicoes IS 'Log de auditoria para todas as alterações em registros de ponto.';
COMMENT ON TABLE tb_configuracoes IS 'Parametrização de carga horária e regras de negócio.';
COMMENT ON TABLE tb_sessoes IS 'Refresh tokens para autenticação JWT. Access tokens são stateless.';
COMMENT ON COLUMN tb_usuarios.deleted_at IS 'Soft delete: NULL=ativo, preenchido=excluído logicamente.';
