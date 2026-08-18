# Registro de Aprovação Legal/DPO — BatePontosPadrao (PER-18 / LGPD)

> **STATUS: BLOQUEADO PARA PRODUÇÃO.**
> A implementação técnica do PER-18 está concluída em modo de desenvolvimento,
> mas **não** pode ser liberada para produção nem descrita como "conforme",
> "certificada" ou "LGPD-proof" enquanto os itens abaixo não forem aprovados
> pelo responsável legal/DPO. Este arquivo é o registro formal dessa espera.

## 1. Documentos legais versionados

| Tipo | Versão | Título atual (placeholder) | Hash SHA-256 (do conteúdo armazenado) | Aprovado? |
|---|---|---|---|---|
| `terms` | 1 | Termos de Serviço — [PLACEHOLDER DE DESENVOLVIMENTO] | computado no seed (`seedLegalDocs.ts`) | ❌ `[PENDENTE APROVAÇÃO]` |
| `privacy` | 1 | Política de Privacidade — [PLACEHOLDER DE DESENVOLVIMENTO] | computado no seed (`seedLegalDocs.ts`) | ❌ `[PENDENTE APROVAÇÃO]` |
| `cookies` | 1 | Política de Cookies — [PLACEHOLDER DE DESENVOLVIMENTO] | computado no seed (`seedLegalDocs.ts`) | ❌ `[PENDENTE APROVAÇÃO]` |

> Os placeholders contêm marcações visíveis `[PENDENTE APROVAÇÃO LEGAL/DPO]` e
> declaram explicitamente que não são texto legal definitivo. Nenhum texto
> jurídico foi inventado.

## 2. Decisões obrigatórias (Fase 0 do plano) — status

| # | Decisão | Status |
|---|---|---|
| 1 | Controlador (nome legal) | ⏳ pendente |
| 2 | Contato de privacidade/DPO | ⏳ pendente (placeholder técnico em uso) |
| 3 | Jurisdição/locale | ✅ decidido tecnicamente: Brasil, pt-BR |
| 4 | Texto dos Termos aprovado + versão | ⏳ pendente |
| 5 | Texto da Política de Privacidade aprovado + versão | ⏳ pendente |
| 6 | Política de Cookies necessária agora | ✅ decidido tecnicamente: sim, explicativa (v1) |
| 7 | Matriz de finalidades e bases legais | ⏳ pendente (proposta técnica no inventário) |
| 8 | Prazos de retenção | ⏳ pendente |
| 9 | Coleta de IP/user-agent em consentimento | ✅ decidido tecnicamente: NÃO (colunas nulas) |
| 10 | Comportamento de usuários existentes | ✅ decidido tecnicamente: gate pós-login |
| 11 | Escopo do primeiro export | ✅ decidido tecnicamente (ver inventário §5) |
| 12 | Fluxo de revogação de documento obrigatório | ✅ decidido tecnicamente: bloqueado (403) até aprovação |

## 3. Migração e identificadores

- Migração: `20260817000001_lgpd_consentimento` (aditiva: `CREATE TABLE` de
  `tb_documentos_legais` e `tb_consentimentos`, índices e FKs).
- Modelos Prisma: `DocumentoLegal`, `Consentimento` (append-only por convenção
  de código: concessão e revogação são eventos separados; nenhum `update` de
  histórico).

## 4. Itens em aberto / follow-up para produção

1. Substituir os placeholders por textos legais aprovados (nova versão de cada
   documento — nunca editar a v1 já seedada).
2. Definir prazos de retenção e política de eliminação/anonimização.
3. Decidir se IP/user-agent podem ser coletados (hoje: não).
4. Aprovar fluxo de revogação de consentimento obrigatório (hoje: bloqueado).
5. Revisar a matriz de bases legais (hoje: proposta técnica).
6. Revisão final do DPO antes do release em produção.
