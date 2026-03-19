/*
  =============================================================================
  PROJETO: Bate Pontos Jumper
  SCRIPT: patch_v2_producao.sql
  DESCRIÇÃO: Correções incrementais para banco de dados já inicializado.
             Execute este script UMA VEZ no banco existente.
  DATA: 2026-03-18
  =============================================================================
*/

-- =========================================================================
-- CORREÇÃO 1: Soft Delete em tb_usuarios
-- Permite "excluir" um usuário sem remover seu histórico de ponto.
-- =========================================================================

ALTER TABLE tb_usuarios 
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

COMMENT ON COLUMN tb_usuarios.deleted_at IS 
    'Soft delete: quando preenchido, o usuário é tratado como inativo/excluído.';

-- =========================================================================
-- CORREÇÃO 2: Suporte a Refresh Tokens na tabela tb_sessoes
-- A tabela tb_sessoes existente será reaproveitada com novos campos para
-- suportar o modelo de Access Token (curtas) + Refresh Token (longas).
-- =========================================================================

-- Adiciona coluna para identificar o tipo de token armazenado
ALTER TABLE tb_sessoes
    ADD COLUMN IF NOT EXISTS token_type TEXT DEFAULT 'refresh' 
    CHECK (token_type IN ('access', 'refresh'));

COMMENT ON COLUMN tb_sessoes.token_type IS 
    'Tipo do token: refresh (longa duração) ou access (curta duração, geralmente não armazenado).';

-- =========================================================================
-- CORREÇÃO 3: Índices de Performance Adicionais
-- =========================================================================

CREATE INDEX IF NOT EXISTS idx_sessoes_usuario_id 
    ON tb_sessoes(usuario_id);

CREATE INDEX IF NOT EXISTS idx_sessoes_expira_em 
    ON tb_sessoes(expira_em);

CREATE INDEX IF NOT EXISTS idx_usuarios_deleted_at 
    ON tb_usuarios(deleted_at) 
    WHERE deleted_at IS NULL; -- Índice parcial: só indexa usuários ativos

CREATE INDEX IF NOT EXISTS idx_ponto_status 
    ON tb_registros_ponto(status);

-- =========================================================================
-- VERIFICAÇÃO: Confirmar que tudo foi aplicado corretamente
-- =========================================================================

-- Verifica presença das novas colunas
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'tb_usuarios' AND column_name = 'deleted_at'
    ) THEN
        RAISE NOTICE '✅ Coluna deleted_at adicionada com sucesso em tb_usuarios.';
    ELSE
        RAISE WARNING '❌ FALHA ao adicionar deleted_at em tb_usuarios.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'tb_sessoes' AND column_name = 'token_type'
    ) THEN
        RAISE NOTICE '✅ Coluna token_type adicionada com sucesso em tb_sessoes.';
    ELSE
        RAISE WARNING '❌ FALHA ao adicionar token_type em tb_sessoes.';
    END IF;
END;
$$;

RAISE NOTICE '🚀 Patch v2 aplicado com sucesso. Banco pronto para o backend.';
