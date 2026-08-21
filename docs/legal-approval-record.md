# Registro de Aprovação Legal/DPO — BatePontosPadrao (PER-18 / LGPD)

> **STATUS: TÉCNICO MVP PRONTO PARA TESTE DE USUÁRIO — PRODUÇÃO E TEXTO LEGAL
> BLOQUEADOS ATÉ APROVAÇÃO LEGAL/DPO.**
> A implementação técnica do PER-18 está concluída e o conteúdo MVP (v2) está
> seedado para teste de usuário, mas **nada pode ser liberado em produção nem
> descrito como "conforme", "certificada" ou "LGPD-proof"** enquanto os itens
> abaixo não forem aprovados pelo responsável legal/DPO. Este arquivo é o
> registro formal dessa espera.

## 1. Documentos legais versionados

| Tipo | Versão | Título atual | Hash SHA-256 (do conteúdo armazenado) | Aprovado? |
|---|---|---|---|---|
| `terms` | 1 | Termos de Serviço — [PLACEHOLDER DE DESENVOLVIMENTO] | computado no seed (`seedLegalDocs.ts`) | ❌ imutável (nunca editar) |
| `privacy` | 1 | Política de Privacidade — [PLACEHOLDER DE DESENVOLVIMENTO] | computado no seed (`seedLegalDocs.ts`) | ❌ imutável (nunca editar) |
| `cookies` | 1 | Política de Cookies — [PLACEHOLDER DE DESENVOLVIMENTO] | computado no seed (`seedLegalDocs.ts`) | ❌ imutável (nunca editar) |
| `terms` | 2 | Termos de Serviço — conteúdo MVP (StratAI Consulting; retenção; DPA; SLA melhores esforços; foro Pomerode/SC) | computado no seed (`seedLegalDocsMvp`) | ❌ `[PENDENTE APROVAÇÃO]` — seedado para teste de usuário |
| `privacy` | 2 | Política de Privacidade — conteúdo MVP (controlador; bases propostas; transferências verificadas; DPA mínimo) | computado no seed (`seedLegalDocsMvp`) | ❌ `[PENDENTE APROVAÇÃO]` — seedado para teste de usuário |
| `cookies` | 2 | Política de Cookies — conteúdo MVP (sem opcionais ativos; controlador/contato) | computado no seed (`seedLegalDocsMvp`) | ❌ `[PENDENTE APROVAÇÃO]` — seedado para teste de usuário |

> Os placeholders v1 contêm marcações visíveis `[PENDENTE APROVAÇÃO LEGAL/DPO]`
> e declaram explicitamente que não são texto legal definitivo. O conteúdo v2
> (MVP) contém aviso visível **"MVP — revisão jurídica pendente"** e itens
> `[APROVAR]`. Nenhum texto jurídico foi inventado como definitivo.

## 2. Decisões obrigatórias — status (atualizado 2026-08-18)

| # | Decisão | Status |
|---|---|---|
| 1 | Controlador (nome legal) | ✅ **StratAI Consulting, CNPJ 59.686.098/0001-25, Rua Bruno Fiedler 101, Pomerode/SC** (fornecido pelo controlador 2026-08-18) |
| 2 | Contato de privacidade/DPO | ✅ **stratai-consulting@outlook.com** + **(48) 99183-8582** (canal único, fornecido pelo controlador) |
| 3 | Jurisdição/locale | ✅ decidido tecnicamente: Brasil, pt-BR |
| 4 | Texto dos Termos aprovado + versão | ⏳ v2 MVP seedado (teste de usuário) — aprovação pendente |
| 5 | Texto da Política de Privacidade aprovado + versão | ⏳ v2 MVP seedado (teste de usuário) — aprovação pendente |
| 6 | Política de Cookies necessária agora | ✅ decidido tecnicamente: sim, explicativa (v2 MVP) |
| 7 | Matriz de finalidades e bases legais | ⏳ proposta técnica no inventário — aprovação pendente |
| 8 | Prazos de retenção | ⏳ proposta operacional MVP (inventário §3) — aprovação pendente |
| 9 | Coleta de IP/user-agent em consentimento | ✅ decidido tecnicamente: NÃO (colunas nulas) |
| 10 | Comportamento de usuários existentes | ✅ decidido tecnicamente: gate pós-login |
| 11 | Escopo do primeiro export | ✅ decidido tecnicamente (ver inventário §5) |
| 12 | Fluxo de revogação de documento obrigatório | ✅ decidido tecnicamente: bloqueado (403) até aprovação |
| 13 | Menores | ✅ política fornecida: sem auto-registro; Cliente detém base legal e comunica o Fornecedor — redação `[APROVAR]` |
| 14 | Incidentes | ✅ canal único definido (stratai-consulting@outlook.com) — procedimento/prazos `[APROVAR]` |
| 15 | Transferências internacionais | ✅ regiões verificadas 2026-08-18 (Neon/Render Brasil; Stripe EUA; Netlify CDN/build EUA) — mecanismo `[APROVAR]` |
| 16 | SLA/suporte | ✅ melhores esforços, sem SLA garantido; suporte pelo canal único — `[APROVAR]` |
| 17 | Foro | ⏳ proposto: comarca de Pomerode/SC — `[APROVAR]` |

## 3. Migração e identificadores

- Migração: `20260817000001_lgpd_consentimento` (aditiva: `CREATE TABLE` de
  `tb_documentos_legais` e `tb_consentimentos`, índices e FKs).
- **Sem nova migração nesta rodada** (nenhuma alteração de schema): a v2 é
  apenas novo conteúdo seedado na tabela existente. A migração **não foi
  aplicada ao Neon nesta rodada** (ver §5).
- Modelos Prisma: `DocumentoLegal`, `Consentimento` (append-only por convenção
  de código: concessão e revogação são eventos separados; nenhum `update` de
  histórico).

## 4. Itens em aberto / follow-up para produção

1. Aprovar juridicamente os textos v2 (MVP) e registrar aprovação por
   versão/hash; **nunca editar** v1 nem v2 já seedadas — nova mudança exige v3.
2. Aprovar prazos de retenção e política de eliminação/anonimização (hoje:
   proposta operacional; sem job automatizado).
3. Decidir se IP/user-agent podem ser coletados (hoje: não).
4. Aprovar fluxo de revogação de consentimento obrigatório (hoje: bloqueado).
5. Revisar a matriz de bases legais (hoje: proposta técnica).
6. Documentar mecanismo de transferência internacional (Stripe EUA; build
   Netlify EUA) — cláusulas-padrão contratuais etc.
7. Celebrar DPA formal com subprocessadores (Neon, Stripe, Netlify, Render).
8. Revisão final do DPO antes do release em produção.

## 5. Status do MVP (separação técnica x legal)

| Camada | Status |
|---|---|
| Controles técnicos PER-18 | ✅ implementado (dd7cff8) |
| Seed v2 (MVP) — `seedLegalDocsMvp` chamado pelo seed normal (`seed.ts`) | ✅ pronto; testes passam; conteúdo imutável por hash |
| Páginas públicas | ✅ exibem a versão vigente (v2) via `GET /api/public/legal-docs/:tipo` (maior versão ativa) |
| Aprovação legal/DPO | ❌ **PENDENTE** — release em produção bloqueado |
| Migração `20260817000001_lgpd_consentimento` aplicada ao Neon | ⏳ **não aplicada nesta rodada** — aguarda liberação |
