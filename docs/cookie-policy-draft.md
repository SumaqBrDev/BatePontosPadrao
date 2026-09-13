# Política de Cookies e Armazenamento no Navegador — BatePontosPadrao (MINUTA PARA REVISÃO)

> ## 🚫 MINUTA PARA REVISÃO LEGAL/DPO — NÃO APROVADA PARA PRODUÇÃO
>
> **Este documento é uma MINUTA de trabalho (draft) redigida pela engenharia
> para subsidiar a revisão do jurídico/DPO. NÃO está aprovada, NÃO é texto
> legal definitivo e NÃO pode ser publicada, seedada em produção nem descrita
> como "conforme", "certificada" ou "LGPD-proof".**
>
> - **Status:** `[BLOQUEADO — AGUARDANDO APROVAÇÃO LEGAL/DPO]` (técnico MVP
>   pronto para teste de usuário; aprovação jurídica pendente)
> - **Versão da minuta:** 0.2-draft | **Data da minuta:** 2026-08-18
> - **Documento de produção correspondente:** `cookies` v2 (conteúdo MVP seedado
>   para teste de usuário em `tb_documentos_legais` — revisão jurídica pendente;
>   v1 placeholder de desenvolvimento permanece imutável)
> - **Dados fornecidos pelo controlador em 2026-08-18:** StratAI Consulting,
>   CNPJ 59.686.098/0001-25, Pomerode/SC; canal único de privacidade/incidentes/
>   suporte: stratai-consulting@outlook.com; telefone (48) 99183-8582.
> - **Base factual:** auditoria do sistema implementado em 2026-08-18 (lista de
>   arquivos inspecionados no rodapé). O estado descrito reflete o código real.

---

## 1. O que esta política cobre

1.1. Esta política descreve o uso de cookies, armazenamento local
(`localStorage`) e mecanismos equivalentes pela Plataforma BatePontosPadrao,
bem como as preferências disponíveis ao usuário.

1.2. **Estado atual (2026-08-18):** a Plataforma **não utiliza cookies
não essenciais e não carrega nenhum script ou ferramenta opcional de
terceiros** (analytics, marketing ou publicidade). Nenhum provedor opcional
está integrado. O mecanismo de preferências existe e está ativo, mas hoje só
existem as categorias "necessárias".

1.3. **Cookies de terceiros fora do controle da Plataforma:** o checkout e o
portal de assinaturas são hospedados pelo **Stripe** em domínio próprio; as
páginas desses serviços seguem a política de cookies/cookies e privacidade do
Stripe. A Plataforma não controla nem acessa esses cookies.

## 2. Armazenamento necessário (sempre ativo)

Estas tecnologias são essenciais ao funcionamento e **não dependem de
consentimento** (categoria "necessária" sempre ativa na Central de
Privacidade):

| O quê | Tipo | Finalidade | Observação |
|---|---|---|---|
| `accessToken` | `localStorage` (navegador) | autenticação (Bearer token nas chamadas à API) | JWT de curta duração (padrão 10 min); sessão absoluta de 10 min desde o login |
| `refreshToken` | `localStorage` (navegador) | renovação do token de acesso | JWT com validade de 7 dias (padrão); o token também é persistido no servidor em `tb_sessoes` (registro de sessão) |
| Dados de sessão/usuário | `localStorage` | restauração da sessão e branding da empresa | limpos no logout |
| `batepontos:cookie-preferences:v1` | `localStorage` | registro das preferências de cookies/scripts opcionais | chave da Central de Privacidade (ver §4) |
| Registro de sessão no servidor | banco de dados (`tb_sessoes`) | rastreio de sessão (IP, user-agent, ativa/inativa, expiração) | não é cookie; citado para completude |

2.1. **Nota técnica importante:** a autenticação NÃO usa cookies `httpOnly`.
Os tokens residem no `localStorage` do navegador (limitação de segurança
conhecida e divulgada na Política de Privacidade §9.2 `[APROVAR: validação da
divulgação e cronograma de mitigação]`). O logout remove os dados de sessão do
`localStorage`.

## 3. Categorias opcionais — nenhuma ativa hoje

| Categoria | O que faria | Status atual | Consentimento |
|---|---|---|---|
| **Analytics** | métricas de uso para melhorar o produto | ❌ Nenhum provedor integrado | opt-in (finalidade `analytics`) |
| **Marketing** | comunicações e ofertas personalizadas | ❌ Nenhum provedor integrado | opt-in (finalidade `marketing`) |
| **Publicidade** | anúncios e personalização de campanhas | ❌ Nenhum provedor integrado | opt-in (finalidade `advertising`) |

3.1. **Fronteira técnica:** a Plataforma possui um ponto único de carregamento
de scripts opcionais (`carregarScriptOpcional`) que só executa após a
preferência do usuário na categoria correspondente. Como nenhuma ferramenta
está integrada, **nenhum script opcional é carregado em nenhuma hipótese
hoje**, independentemente das preferências salvas.

3.2. **Política de versão:** decisões antigas são invalidadas quando a versão
da política muda (`policyVersion`); o usuário é então convidado a decidir
novamente (o banner reaparece).

## 4. Como o usuário controla as preferências

4.1. **Banner de cookies:** ao visitar a Plataforma sem decisão registrada,
um banner oferece: "Aceitar todos", "Apenas necessários" ou "Personalizar"
(categorias opcionais começam **desativadas**; aceite começa desmarcado).

4.2. **Central de Privacidade:** usuários autenticados podem rever e alterar
as preferências a qualquer momento (página `ConsentimentosPage`), incluindo os
consentimentos LGPD (marketing, newsletter) registrados no servidor.

4.3. **Onde fica salvo:** a decisão fica no `localStorage` do navegador
(chave `batepontos:cookie-preferences:v1`), em conjunto com os eventos de
consentimento das finalidades opcionais registrados no servidor
(`tb_consentimentos`) quando aplicável.

4.4. **Como apagar/alterar manualmente:** (a) pelo banner ou Central de
Privacidade; (b) limpando os dados do site no navegador (configurações →
cookies/dados de sites → BatePontosPadrao), o que remove as chaves de
`localStorage` e faz o banner reaparecer; (c) alterando o bloqueio de cookies
nas configurações do navegador. Observação: limpar o `localStorage` também
encerra a sessão (tokens são removidos) — o usuário precisará fazer login
novamente.

## 5. Futuro: inventário de provedores opcionais

> Se a Plataforma integrar provedores opcionais, esta política será atualizada
> (nova versão) **antes** da ativação, com o inventário abaixo preenchido e
> novo fluxo de decisão para os usuários.

| Categoria | Provedor previsto | Finalidade | Link da política do provedor | Ativo? |
|---|---|---|---|---|
| Analytics | `[PREENCHER]` | `[PREENCHER]` | `[PREENCHER]` | ❌ |
| Marketing | `[PREENCHER]` | `[PREENCHER]` | `[PREENCHER]` | ❌ |
| Publicidade | `[PREENCHER]` | `[PREENCHER]` | `[PREENCHER]` | ❌ |

5.1. Nenhum provedor será carregado sem (a) atualização desta política,
(b) preferência do usuário registrada na categoria correspondente e
(c) aprovação legal/DPO.

## 6. Versão, vigência e histórico de alterações

| Versão | Data | Alterações |
|---|---|---|
| 0.1-draft | 2026-08-18 | Minuta inicial de engenharia para revisão legal/DPO (não publicável) |
| 0.2-draft | 2026-08-18 | Adicionados controlador e canal único de contato (§7); demais fatos inalterados |
| v2 (MVP) | 2026-08-18 | Conteúdo MVP seedado em `tb_documentos_legais` para teste de usuário — revisão jurídica pendente (nunca editar após seed; v1 imutável) |
| v1 (placeholder de desenvolvimento) | 2026-08-17 | Conteúdo placeholder seedado em `tb_documentos_legais` — substituir por versão aprovada |

6.1. Nova versão publicada na Plataforma entra em vigor na data de
`vigenteDesde` e invalida decisões anteriores (banner reaparece).

## 7. Controlador e contato

| Item | Valor |
|---|---|
| Controlador | **StratAI Consulting** — CNPJ **59.686.098/0001-25** — Rua Bruno Fiedler 101, Bairro Ribeirão Areia, Pomerode/SC |
| Canal único de privacidade/incidentes/suporte | **stratai-consulting@outlook.com** — telefone **(48) 99183-8582** |

7.1. Dúvidas sobre esta política e pedidos de esclarecimento devem ser
encaminhados ao canal único acima (substitui o placeholder de desenvolvimento
privacidade@batepontos.com.br).

---

## 📋 Checklist de revisão (jurídico/DPO)

- [ ] Confirmar que nenhum cookie/provedor opcional está ativo antes da publicação (§1.2, §3)
- [ ] Referência à política de cookies/privacy do Stripe revisada `[APROVAR]` (§1.3)
- [ ] Texto sobre `localStorage`/tokens e limitação de segurança validado (§2, §2.1)
- [ ] Inventário de provedores futuros e gatilho de atualização aprovados (§5)
- [ ] Instruções de alteração/remoção de preferências validadas (§4.4)
- [ ] Texto final incorporado como NOVA versão do documento `cookies` (nunca editar v1) — **v2 MVP seedado como versão nova; substituir por versão aprovada**
- [ ] Registro de aprovação atualizado em `docs/legal-approval-record.md` (v2 MVP registrado como pendente)

---

## 🔎 Base de evidências do sistema (fontes inspecionadas — 2026-08-18)

Esta política descreve o sistema **como implementado**, com base na auditoria
dos seguintes arquivos (nenhuma referência a texto legal externo foi citada
como se fosse lei):

- `frontend/src/contexts/cookieConsentStore.ts` — chave `batepontos:cookie-preferences:v1`, `policyVersion`, estado inicial (opcionais desativados), invalidação por versão
- `frontend/src/components/CookieBanner.tsx` — banner, painel de categorias, "Aceitar todos"/"Apenas necessários"/"Personalizar"; texto "nenhuma ferramenta opcional está integrada"
- `frontend/src/contexts/CookieConsentContext.tsx` — fronteira única `carregarScriptOpcional` (nenhum script ativo)
- `frontend/src/pages/ConsentimentosPage.tsx` — Central de Privacidade (cookies + consentimentos LGPD)
- `frontend/src/services/api.ts` — tokens `accessToken`/`refreshToken` em `localStorage`, limpeza no logout
- `backend/src/controllers/auth.controller.ts` — emissão de tokens, persistência de refresh em `tb_sessoes` (7 dias), IP/user-agent de sessão
- `backend/src/middlewares/auth.ts` — sessão absoluta de 10 min (`SESSAO_MAX_MS`), expiração do access token
- `backend/prisma/schema.prisma` — modelo `Sessao` (token, ipAddress, userAgent, isActive, expiraEm)
- `backend/src/utils/legalDocs.ts` — finalidade `analytics` vinculada ao tipo `cookies`; bases legais propostas (consentimento)
- `backend/src/controllers/stripe.controller.ts` — checkout/portal Stripe (domínio externo)
- `docs/privacy-data-inventory.md` — §3/§4: nenhum provedor de analytics/ads integrado (auditoria 2026-08-17)

> **Aviso:** esta minuta é um artefato de engenharia para revisão. Não constitui
> parecer jurídico nem garante conformidade com a LGPD ou qualquer outra norma.
