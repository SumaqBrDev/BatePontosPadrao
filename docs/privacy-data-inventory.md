# Inventário de Dados e Privacidade — BatePontosPadrao (PER-18 / LGPD)

> **STATUS: TÉCNICO MVP PRONTO PARA TESTE DE USUÁRIO — APROVAÇÃO LEGAL/DPO
> AINDA PENDENTE.**
> Este inventário é a base técnica do PER-18. A implementação técnica e o
> conteúdo MVP (v2) estão prontos para teste de usuário, mas **nenhum texto
> legal, base legal, prazo de retenção ou coleta de IP/user-agent aqui descrito
> é definitivo até aprovação do responsável legal/DPO**. Itens pendentes estão
> marcados com `[PENDENTE APROVAÇÃO]` / `[APROVAR]`.
>
> Revisado em: 2026-08-18. Fonte: Jira PER-18 + plano de implementação
> `.hermes/plans/2026-08-17_152450-per-18-lgpd-consent.md` + dados fornecidos
> pelo controlador em 2026-08-18.

## 1. Controlador e contatos

| Item | Valor | Status |
|---|---|---|
| Controlador (nome legal) | **StratAI Consulting** — CNPJ **59.686.098/0001-25** — Rua Bruno Fiedler 101, Bairro Ribeirão Areia, Pomerode/SC | Fornecido pelo controlador (2026-08-18) |
| E-mail de privacidade/DPO | **stratai-consulting@outlook.com** (canal único) — substitui o placeholder privacidade@batepontos.com.br | Fornecido pelo controlador (2026-08-18) |
| Telefone de privacidade/DPO | **(48) 99183-8582** | Fornecido pelo controlador (2026-08-18) |
| Contato de escalada / incidentes | **stratai-consulting@outlook.com** (mesmo canal único) + (48) 99183-8582 | Fornecido pelo controlador (2026-08-18) |
| Jurisdição / idioma padrão | Brasil, pt-BR (LGPD — Lei 13.709/2018); foro proposto da comarca de Pomerode/SC `[APROVAR]` | Definido (técnico) / foro pendente |
| Base de usuários | Empresas brasileiras (controle de ponto) — sem auto-registro de menores | Definido |

## 2. Categorias de dados pessoais processadas

| Categoria | Exemplos | Origem |
|---|---|---|
| Identificação | nome completo, CPF, e-mail, telefone | cadastro/assinatura |
| Vínculo empregatício | empresa, cargos, atribuições | cadastro/admin |
| Registros de ponto | horários de entrada/saída/intervalos, faltas, feriados | uso do sistema |
| Histórico de edição | snapshots de edições de ponto (editor) | auditoria de ponto |
| Sessão | refresh token, timestamps, `ip_address`, `user_agent` (tabela `tb_sessoes` já existente) | login |
| Consentimento LGPD | eventos de concessão/revogação por finalidade | PER-18 |
| Dados financeiros | assinatura/trial, IDs de cliente Stripe (sem cartão) | billing |

## 3. Finalidades, bases legais e retenção

> Bases legais conforme Art. 7º LGPD. **Nenhuma base legal é definitiva sem
> aprovação do DPO.** A matriz abaixo é a proposta técnica (identificadores
> curtos = gravados no ledger `tb_consentimentos.base_legal`).

| Finalidade (`finalidade`) | Documento associado | Obrigatória? | Base legal proposta | Retenção proposta (MVP) | Status |
|---|---|---|---|---|---|
| `service` — operação da conta/acesso (auth) | `terms` | Sim | execução de contrato (Art. 7º V) | enquanto a conta existir + 30 dias após encerramento | `[APROVAR]` |
| `service_privacy` — ciência da política de privacidade | `privacy` | Sim | legítimo interesse + transparência (Arts. 6º/7º) | enquanto a conta existir + 30 dias após encerramento | `[APROVAR]` |
| `marketing` — comunicações comerciais | `marketing` | Não (opt-in) | consentimento (Art. 7º I) | até revogação ou 24 meses após inatividade | `[APROVAR]` |
| `newsletter` — informativos | `newsletter` | Não (opt-in) | consentimento (Art. 7º I) | até revogação | `[APROVAR]` |
| `analytics` — melhorias de produto | `cookies`/`privacy` | Não (opt-in) | consentimento (Art. 7º I) | até revogação | `[APROVAR]` |
| `advertising` — personalização/anúncios | `cookies` | Não (opt-in) | consentimento (Art. 7º I) | até revogação | `[APROVAR]` |

### Retenção por categoria (proposta operacional MVP — `[APROVAR]`)

> Propostas para o MVP; nenhum prazo é definitivo sem aprovação legal. **Não há
> job automatizado de eliminação/anônimização** — a eliminação sob demanda será
> tratada pelo canal único de privacidade (stratai-consulting@outlook.com).

| Categoria | Retenção proposta | Gatilho | Status |
|---|---|---|---|
| Conta e perfil | enquanto a conta existir + 30 dias após encerramento solicitado | encerramento | `[APROVAR]` |
| Registros de ponto e auditoria | 5 anos (prazo prescricional trabalhista — proposta) | registro | `[APROVAR]` |
| Histórico de edições | 5 anos após a edição | edição | `[APROVAR]` |
| Ledger de consentimento | enquanto a conta existir + 5 anos após encerramento | encerramento | `[APROVAR]` |
| Sessões e logs | 180 dias após o evento | evento | `[APROVAR]` |
| Billing/Stripe | 5 anos (obrigações fiscais/tributárias) | fatura | `[APROVAR]` |
| Atendimentos e exportações | 2 anos após o atendimento | atendimento | `[APROVAR]` |

Decisão técnica registrada: nenhum provedor de analytics/ads está atualmente
integrado (auditoria 2026-08-17). A fronteira técnica de scripts opcionais
existe, mas nenhum script opcional é carregado hoje.

## 4. Provedores/processadores (regiões verificadas em 2026-08-18)

| Provedor | Finalidade | Dados | País/Região | Status |
|---|---|---|---|---|
| Neon (PostgreSQL) | banco de dados | todos | **aws-sa-east-1 (Brasil)** — verificado via API Neon em 2026-08-18 | em uso |
| Stripe | billing/assinaturas | dados de assinatura (sem cartão) | EUA | em uso |
| Render | hospedagem backend | logs operacionais | **sa-east-1 (Brasil)** — `render.yaml` | em uso |
| Netlify | hospedagem frontend (CDN) | assets estáticos; build | CDN global; build região padrão da Netlify (EUA) `[APROVAR: confirmar]` | em uso |
| `[futuro]` e-mail transacional | avisos | e-mail | — | não definido |

Transferências internacionais: dados processados nos EUA no Stripe e no build
Netlify; mecanismo de transferência (ex.: cláusulas-padrão contratuais) a
documentar `[APROVAR]`.

## 5. Decisões de governança (PER-18)

| Decisão | Valor atual | Status |
|---|---|---|
| Versão dos Termos de Serviço | `terms` v2 — conteúdo MVP seedado (teste de usuário) | Técnico pronto; `[PENDENTE APROVAÇÃO]` legal |
| Versão da Política de Privacidade | `privacy` v2 — conteúdo MVP seedado (teste de usuário) | Técnico pronto; `[PENDENTE APROVAÇÃO]` legal |
| Política de Cookies | `cookies` v2 — política explicativa (sem cookies não essenciais hoje) | Técnico pronto; `[PENDENTE APROVAÇÃO]` legal |
| v1 (placeholders de desenvolvimento) | `terms`/`privacy`/`cookies` v1 — imutáveis; permanecem no registro | Imutável (nunca editar) |
| Comportamento de usuários existentes | gate de re-consentimento após login (rota `/privacidade/reconsentimento`), com logout e rotas de recuperação liberadas | Decidido (técnico) |
| Escopo do primeiro export | perfil, associação à empresa, registros de ponto próprios, histórico de edição próprio, metadados de sessão permitidos, histórico de consentimento | Decidido (técnico) |
| Coleta de IP/user-agent em consentimentos | **NÃO** — colunas `ip_address`/`user_agent` ficam NULL até aprovação explícita | Decidido (técnico) |
| Revogação de consentimento obrigatório | Bloqueada tecnicamente (403) até aprovação de fluxo de encerramento de conta | Decidido (técnico) |
| Eliminação/anonimização | Sem job automatizado; soft-delete existente (`deleted_at`); eliminação sob demanda pelo canal único | `[PENDENTE APROVAÇÃO]` |
| Retenção de exportações/tickets | 2 anos após o atendimento (proposta MVP) | `[APROVAR]` |
| Menores | Sem auto-registro; Cliente detém base legal própria e comunica o Fornecedor (canal único) | Fornecido pelo controlador; `[APROVAR]` redação |
| Incidentes | Canal único stratai-consulting@outlook.com + (48) 99183-8582 | Fornecido pelo controlador; procedimento `[APROVAR]` |
| SLA/suporte | Melhores esforços; sem SLA garantido; suporte pelo canal único | `[APROVAR]` |
| Foro | Comarca de Pomerode/SC | `[APROVAR]` |

## 6. Status do MVP (técnico x legal)

| Camada | Status |
|---|---|
| Controles técnicos (registro versionado, ledger, signup, re-consent, export, revogação, fronteira de scripts) | ✅ Implementado (commit dd7cff8) |
| Conteúdo público MVP (v2: controlador, contatos, retenção, bases, DPA, transferências, SLA) | ✅ Seedado para teste de usuário (v2 imutável; v1 intacta) |
| Documentação (minutas, inventário, registro de aprovação) | ✅ Atualizada (2026-08-18) |
| Aprovação legal/DPO dos textos e decisões | ❌ **PENDENTE** — ver `docs/legal-approval-record.md` |
| Migração em Neon | ⚠️ Não aplicada nesta rodada (sem alteração de schema) — pendente de liberação |

## 7. Não conformidades conhecidas (fora de escopo do PER-18)

- Autenticação por JWT em `localStorage` (sem cookie httpOnly) — projeto de
  segurança separado; **não** alterado neste trabalho.
- Sem canal formal de requisições do titular (LGPD Art. 18) — o export
  self-service é o primeiro passo técnico; canal único por e-mail definido;
  caso de gestão completo é não-goal.
