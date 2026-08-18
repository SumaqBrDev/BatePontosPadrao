# Inventário de Dados e Privacidade — BatePontosPadrao (PER-18 / LGPD)

> **STATUS: DOCUMENTO DE DESENVOLVIMENTO — AGUARDANDO APROVAÇÃO LEGAL/DPO.**
> Este inventário é a base técnica do PER-18. Nenhum texto legal, base legal,
> prazo de retenção ou coleta de IP/user-agent aqui descrito é definitivo até
> aprovação do responsável legal/DPO. Itens pendentes estão marcados com
> `[PENDENTE APROVAÇÃO]`.
>
> Revisado em: 2026-08-17. Fonte: Jira PER-18 + plano de implementação
> `.hermes/plans/2026-08-17_152450-per-18-lgpd-consent.md`.

## 1. Controlador e contatos

| Item | Valor | Status |
|---|---|---|
| Controlador (nome legal) | `[PENDENTE APROVAÇÃO]` | Não definido |
| E-mail de privacidade/DPO | `[PENDENTE APROVAÇÃO] — placeholder: privacidade@batepontos.com.br` | Placeholder de desenvolvimento |
| Contato de escalada | `[PENDENTE APROVAÇÃO]` | Não definido |
| Jurisdição / idioma padrão | Brasil, pt-BR (LGPD — Lei 13.709/2018) | Definido (técnico) |
| Base de usuários | Empresas brasileiras (controle de ponto) | Definido |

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
> aprovação do DPO.** A matriz abaixo é a proposta técnica inicial.

| Finalidade (`finalidade`) | Documento associado | Obrigatória? | Base legal proposta | Retenção proposta | Status |
|---|---|---|---|---|---|
| `service` — operação da conta/acesso (auth) | `terms` | Sim | execução de contrato (Art. 7º V) | enquanto a conta existir | `[PENDENTE APROVAÇÃO]` |
| `service_privacy` — ciência da política de privacidade | `privacy` | Sim | legítimo interesse + transparência (Arts. 6º/7º) | enquanto a conta existir | `[PENDENTE APROVAÇÃO]` |
| `marketing` — comunicações comerciais | `marketing` | Não (opt-in) | consentimento (Art. 7º I) | até revogação ou 24 meses após inatividade | `[PENDENTE APROVAÇÃO]` |
| `newsletter` — informativos | `newsletter` | Não (opt-in) | consentimento (Art. 7º I) | até revogação | `[PENDENTE APROVAÇÃO]` |
| `analytics` — melhorias de produto | `cookies`/`privacy` | Não (opt-in) | consentimento (Art. 7º I) | até revogação | `[PENDENTE APROVAÇÃO]` |
| `advertising` — personalização/anúncios | `cookies` | Não (opt-in) | consentimento (Art. 7º I) | até revogação | `[PENDENTE APROVAÇÃO]` |

Decisão técnica registrada: nenhum provedor de analytics/ads está atualmente
integrado (auditoria 2026-08-17). A fronteira técnica de scripts opcionais
existe, mas nenhum script opcional é carregado hoje.

## 4. Provedores/processadores

| Provedor | Finalidade | Dados | País | Status |
|---|---|---|---|---|
| Neon (PostgreSQL) | banco de dados | todos | `[PENDENTE APROVAÇÃO]` | em uso |
| Stripe | billing/assinaturas | dados de assinatura (sem cartão) | EUA | em uso |
| Vercel/Netlify/Render | hospedagem frontend/backend | logs operacionais | `[PENDENTE APROVAÇÃO]` | em uso |
| `[futuro]` e-mail transacional | avisos | e-mail | — | não definido |

## 5. Decisões de governança (PER-18)

| Decisão | Valor atual | Status |
|---|---|---|
| Versão dos Termos de Serviço | `terms` v1 — conteúdo placeholder de desenvolvimento | `[PENDENTE APROVAÇÃO]` |
| Versão da Política de Privacidade | `privacy` v1 — conteúdo placeholder de desenvolvimento | `[PENDENTE APROVAÇÃO]` |
| Política de Cookies | `cookies` v1 — publicada como política explicativa (sem cookies não essenciais hoje) | `[PENDENTE APROVAÇÃO]` |
| Comportamento de usuários existentes | gate de re-consentimento após login (rota `/privacidade/reconsentimento`), com logout e rotas de recuperação liberadas | Decidido (técnico) |
| Escopo do primeiro export | perfil, associação à empresa, registros de ponto próprios, histórico de edição próprio, metadados de sessão permitidos, histórico de consentimento | Decidido (técnico) |
| Coleta de IP/user-agent em consentimentos | **NÃO** — colunas `ip_address`/`user_agent` ficam NULL até aprovação explícita | Decidido (técnico) |
| Revogação de consentimento obrigatório | Bloqueada tecnicamente (403) até aprovação de fluxo de encerramento de conta | Decidido (técnico) |
| Eliminação/anonimização | `[PENDENTE APROVAÇÃO]` — sem job automatizado; soft-delete existente (`deleted_at`) | Não definido |
| Retenção de exportações/tickets | `[PENDENTE APROVAÇÃO]` | Não definido |

## 6. Não conformidades conhecidas (fora de escopo do PER-18)

- Autenticação por JWT em `localStorage` (sem cookie httpOnly) — projeto de
  segurança separado; **não** alterado neste trabalho.
- Sem canal formal de requisições do titular (LGPD Art. 18) — o export
  self-service é o primeiro passo técnico; caso de gestão completo é não-goal.
