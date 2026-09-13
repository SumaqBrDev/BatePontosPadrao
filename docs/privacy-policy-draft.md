# Política de Privacidade — BatePontosPadrao (MINUTA PARA REVISÃO)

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
> - **Documento de produção correspondente:** `privacy` v2 (conteúdo MVP seedado
>   para teste de usuário em `tb_documentos_legais` — revisão jurídica pendente;
>   v1 placeholder de desenvolvimento permanece imutável)
> - **Dados fornecidos pelo controlador em 2026-08-18:** StratAI Consulting,
>   CNPJ 59.686.098/0001-25, Rua Bruno Fiedler 101, Bairro Ribeirão Areia,
>   Pomerode/SC; canal único de privacidade/incidentes/suporte:
>   stratai-consulting@outlook.com; telefone (48) 99183-8582.
> - **Marcadores:** `[PREENCHER]` = dado/fato a definir pelo controlador;
>   `[APROVAR]` = base legal/decisão que exige validação jurídica.
> - **Base factual:** auditoria do sistema implementado em 2026-08-18 (lista de
>   arquivos inspecionados no rodapé) e inventário em
>   `docs/privacy-data-inventory.md`. As bases legais abaixo são **propostas
>   técnicas**; nenhuma é definitiva sem aprovação do DPO.

---

## 1. Quem é o controlador

| Item | Valor | Status |
|---|---|---|
| Controlador (nome legal, CNPJ, endereço) | **StratAI Consulting** — CNPJ **59.686.098/0001-25** — Rua Bruno Fiedler 101, Bairro Ribeirão Areia, Pomerode/SC | Fornecido pelo controlador (2026-08-18) |
| E-mail de privacidade/DPO | **stratai-consulting@outlook.com** (canal único) — substitui o placeholder privacidade@batepontos.com.br | Fornecido pelo controlador (2026-08-18) |
| Telefone de privacidade/DPO | **(48) 99183-8582** | Fornecido pelo controlador (2026-08-18) |
| Canal de escalada / incidentes | **stratai-consulting@outlook.com** (mesmo canal único) + (48) 99183-8582 | Fornecido pelo controlador (2026-08-18) |
| Jurisdição e idioma | Brasil, português (pt-BR) — LGPD (Lei 13.709/2018); foro proposto da comarca de Pomerode/SC `[APROVAR]` | Definido (técnico) / foro pendente |

## 2. O que é a Plataforma e qual o papel de cada parte

2.1. O BatePontosPadrao é uma plataforma SaaS multi-empresa de controle
eletrônico de jornada de trabalho e de carga horária pedagógica, utilizada por
escolas, empresas e escritórios de contabilidade/DP para registrar e auditar a
frequência de colaboradores e professores.

2.2. **Papéis propostos (`[APROVAR]`):** em relação aos dados dos
empregados/professores cadastrados pelo Cliente (empresa contratante), o
**Cliente é o controlador** e a Plataforma atua como **operadora**; a relação
deve ser formalizada em contrato de operação (DPA) `[APROVAR: celebrar DPA]`.
Em relação aos dados de cadastro da conta empresarial, a Plataforma atua como
**controladora**. Esta qualificação deve ser confirmada pelo jurídico.

## 3. Categorias de dados pessoais processados

| Categoria | Exemplos | Origem |
|---|---|---|
| Identificação | nome completo, CPF, e-mail, telefone | cadastro (empresa ou autoatendimento) |
| Vínculo empregatício/organizacional | empresa, cargo, atribuições, vínculo professor–curso, turma | cadastro pelo administrador |
| Registros de jornada | horários de entrada, saída para almoço, retorno, saída; faltas; feriados; status diário (verde/amarelo/vermelho/incompleto) | uso do sistema (marcações) |
| Histórico de edições | snapshots anterior/novo de registros editados, justificativa, editor, data | edição com auditoria (obrigatória) |
| Sessão e autenticação | token de acesso, refresh token (persistido em `tb_sessoes`), IP, user-agent, timestamps de criação/expiração | login |
| Consentimento LGPD | eventos de concessão/revogação por finalidade, versão/hash do documento, data, origem (`signup`/`settings`/`reconsent`) | aceite/revogação na Plataforma |
| Dados financeiros (assinatura) | status da assinatura, trial, IDs de cliente/assinatura Stripe, datas de período | billing/Stripe — **sem dados de cartão** |

3.1. **IP e user-agent em consentimentos:** os campos `ip_address` e
`user_agent` do ledger de consentimento **permanecem vazios** por decisão
técnica até aprovação legal explícita para sua coleta `[APROVAR]`.

## 4. Fontes de dados

4.1. Fornecidos pelo próprio titular (cadastro, marcações); fornecidos pelo
Cliente/administrador (cadastro de colaboradores, professores, cargos, turmas,
edições com justificativa); gerados pelo uso (sessões, trilha de auditoria,
eventos de consentimento, dados de assinatura via Stripe). Não há coleta
automatizada de navegação/analytics hoje (ver Política de Cookies §2).

## 5. Finalidades e bases legais — **PROPOSTA TÉCNICA**

> A matriz abaixo é a proposta técnica registrada no inventário
> (`docs/privacy-data-inventory.md §3`). **Nenhuma base legal é definitiva sem
> aprovação do DPO.** Identificadores curtos são os gravados no ledger
> (`tb_consentimentos.base_legal`).

| Finalidade (identificador) | O que cobre | Obrigatória? | Base legal proposta | Status |
|---|---|---|---|---|
| `service` | operação da conta, autenticação, ponto, relatórios, auditoria, suporte | Sim | execução de contrato (Art. 7º, V, LGPD) | `[APROVAR]` |
| `service_privacy` | ciência da Política de Privacidade | Sim | legítimo interesse + transparência (Arts. 6º e 7º, LGPD) | `[APROVAR]` |
| `marketing` | comunicações comerciais | Não (opt-in) | consentimento (Art. 7º, I, LGPD) | `[APROVAR]` |
| `newsletter` | informativos | Não (opt-in) | consentimento (Art. 7º, I, LGPD) | `[APROVAR]` |
| `analytics` | métricas de uso/melhoria de produto | Não (opt-in) | consentimento (Art. 7º, I, LGPD) | `[APROVAR]` |

5.1. **Decisões implementadas que limitam o processamento:** nenhum provedor
de analytics/marketing/publicidade está integrado; a fronteira técnica para
scripts opcionais existe (`carregarScriptOpcional`) mas **nenhum script
opcional é carregado hoje**; a revogação das finalidades obrigatórias é
bloqueada (403) até aprovação do fluxo de encerramento de conta.

## 6. Como o consentimento é coletado, registrado e revogado

6.1. **Registro imutável.** Cada decisão (concessão OU revogação) gera um novo
evento no ledger `tb_consentimentos` (append-only; histórico nunca é alterado
ou apagado). O estado atual é o último evento por (usuário, finalidade). O
documento aceito é identificado por tipo, versão e hash SHA-256 do conteúdo
exato armazenado em `tb_documentos_legais` (imutável; nova versão = novo
registro).

6.2. **Obrigatórios.** `terms` (finalidade `service`) e `privacy` (finalidade
`service_privacy`) são exigidos para operar a conta: no cadastro
(autoatendimento, validado no servidor) e via **re-consentimento** quando nova
versão é publicada (gate pós-login; rotas de recuperação — logout, troca de
senha, páginas legais e a própria rota de re-consentimento — permanecem
acessíveis). O aceite começa desmarcado e só é registrado com ação explícita.

6.3. **Opcionais e revogáveis.** `marketing`, `newsletter` e `analytics`
podem ser concedidos e revogados a qualquer momento pela Central de
Privacidade, sem impacto no acesso ao serviço. A revogação registra novo evento
(`concedido = false`).

6.4. **Revogação de obrigatórios (encerramento de conta).** Atualmente
bloqueada na interface. O titular que desejar encerrar a conta deve contatar o
canal único **stratai-consulting@outlook.com** (telefone (48) 99183-8582)
`[APROVAR: fluxo de encerramento e prazos]`.

6.5. **Exportação (portabilidade/consulta).** O titular autenticado pode
exportar seus próprios dados via `GET /api/auth/consentimentos/export`
(inclui perfil sem segredos, empresa, registros de ponto, histórico de
edições, metadados de sessão **sem tokens**, e histórico de consentimento).
Nunca exporta senhas, hashes, tokens ou dados de outros usuários.

## 7. Processamento, armazenamento e provedores

| Provedor/processador | Finalidade | Dados | Localização | Status |
|---|---|---|---|---|
| Neon (PostgreSQL) | banco de dados da Plataforma | todas as categorias acima | **aws-sa-east-1 (Brasil)** — verificado 2026-08-18 | em uso; contrato/DPA `[APROVAR]` |
| Stripe | assinaturas, checkout, portal, webhooks | dados de assinatura e faturamento (sem cartão) | EUA | em uso; contrato/DPA `[APROVAR]` |
| Render | hospedagem do backend | logs operacionais | **sa-east-1 (Brasil)** — `render.yaml` | em uso; contrato/DPA `[APROVAR]` |
| Netlify | hospedagem do frontend (CDN) | assets estáticos; build | CDN global; build na região padrão da Netlify (EUA) `[APROVAR: confirmar]` | em uso; contrato/DPA `[APROVAR]` |
| E-mail transacional | avisos (não implementado) | e-mail | — | não definido `[PREENCHER]` |

7.1. **Transferências internacionais.** Avaliação verificada em 2026-08-18:
banco de dados (Neon) e backend (Render) em **regiões no Brasil**
(aws-sa-east-1 / sa-east-1). O Stripe está sediado nos EUA; o build do Netlify
também processa nos EUA. Mecanismo de transferência a adotar (cláusulas-padrão
contratuais, decisão de adequação etc.): `[APROVAR: definir e documentar]`.
"Nenhuma transferência planejada" não é prova de que nenhuma ocorra — a
divulgação acima reflete as regiões efetivamente verificadas.

7.2. **Retenção (proposta operacional MVP — `[APROVAR]`).** Prazos abaixo são
propostas para o MVP; nenhum prazo é definitivo sem aprovação legal. **Não há
job automatizado de eliminação/anônimização** — a eliminação sob demanda será
tratada pelo canal único de privacidade. Realidade técnica atual: (a) usuários
desativados são soft-deleted (`deleted_at`); (b) exclusão permanente de empresa
existe apenas por ação administrativa manual (`super_admin`, delete em cascata);
(c) o ledger de consentimento é mantido como evidência enquanto a conta existir
e conforme prazo pós-rescisão; (d) exportações realizadas pelo titular são
mantidas nos registros de atendimento.

| Categoria | Retenção proposta | Gatilho |
|---|---|---|
| Conta e perfil | enquanto a conta existir + 30 dias após encerramento solicitado | encerramento |
| Registros de ponto e auditoria | 5 anos (prazo prescricional trabalhista — proposta) | registro |
| Histórico de edições | 5 anos após a edição | edição |
| Ledger de consentimento | enquanto a conta existir + 5 anos após encerramento | encerramento |
| Sessões e logs | 180 dias após o evento | evento |
| Billing/Stripe | 5 anos (obrigações fiscais/tributárias) | fatura |
| Atendimentos e exportações | 2 anos após o atendimento | atendimento |

## 8. Compartilhamento de dados

8.1. A Plataforma não vende dados pessoais e não compartilha dados com
terceiros para publicidade. Compartilhamentos atuais: provedores da §7
(necessários à operação) e autoridades, quando exigido por lei/ordem judicial
`[APROVAR: redação sobre requisições governamentais]`.

8.2. **Acesso administrativo do Cliente.** Administradores da empresa veem os
registros de ponto, edições e dados de seus usuários dentro do escopo da
empresa (isolamento por `empresa_id`). O `super_admin` da Plataforma acessa
dados de todas as empresas para operação e suporte `[APROVAR: definir registro
de acesso e notificação]`.

8.3. **DPA — compromissos mínimos (`[APROVAR: celebrar contrato de operação de
dados]`).** Partes, papéis (Cliente controlador / Fornecedor operador),
categorias de dados e instruções documentadas; confidencialidade e acesso
mínimo; notificação de incidentes pelo canal único; assistência em requisições
de titulares; subprocessadores (Neon, Stripe, Netlify, Render) com aviso de
mudança; salvaguardas de transferência internacional; eliminação ou retorno dos
dados ao término (ressalvadas obrigações legais de retenção); proibição de
venda ou reutilização não autorizada dos dados do Cliente.

## 9. Segurança da informação — medidas e limitações honestas

9.1. **Medidas implementadas (verificadas no código):** senhas com hash bcrypt
(custo 12); JWT com segredos separados de acesso/refresh; sessão absoluta de
10 minutos desde o login (D1); expiração de access token curta (padrão 10
min) e refresh de 7 dias; rate limiting (200 req/15 min global; 10
tentativas/15 min por IP no login); Helmet (CSP, HSTS, X-Frame-Options); CORS
restrito; escopo rígido por usuário/empresa nos controllers de consentimento e
export; isolamento por `empresa_id` nas consultas + RLS no PostgreSQL como
camada extra; trilha de auditoria imutável de edições; webhooks Stripe
idempotentes; validação de entrada (Zod); uploads de logo limitados
(base64, máx 2MB).

9.2. **Limitações conhecidas (divulgação honesta):**
- Tokens de autenticação armazenados no `localStorage` do navegador (sem
  cookie `httpOnly`) — mitigação/projeto de melhoria `[PREENCHER: prazo]`.
- Refresh token **sem rotação** no reuso (replay aceito — BUG-004).
- O gate de assinatura ativa é aplicado principalmente na interface
  (frontend), com cobertura parcial no backend.
- Sem processo formal/automatizado de eliminação de dados (ver §7.2).
- RLS é camada de defesa; a aplicação depende de escopo correto nas queries
  Prisma.

9.3. A Plataforma adota medidas técnicas e organizacionais proporcionais ao
risco, mas **nenhum sistema é 100% seguro**. `[APROVAR: redação de
responsabilidade por incidentes e limites]`.

## 10. Menores de idade

10.1. **Política de menores (fornecida pelo controlador 2026-08-18):** a
Plataforma **não oferece auto-registro de menores** e destina-se ao controle de
jornada de empregados adultos. **Não** coleta intencionalmente dados de menores
de 16 anos. Caso um Cliente processe dados de menores por meio da Plataforma
(ex.: empregado legalmente menor de idade), é responsabilidade do Cliente
assegurar base legal própria e **comunicar o Fornecedor** pelo canal único de
privacidade (stratai-consulting@outlook.com) `[APROVAR: redação final]`.

## 11. Direitos do titular (LGPD, Art. 18)

| Direito | Como exercer hoje | Status |
|---|---|---|
| Confirmação e acesso | Export self-service (`/api/auth/consentimentos/export`) + histórico de consentimento | Implementado (autenticado) |
| Correção | Edição de perfil (`PATCH /api/auth/profile`); edições de ponto exigem justificativa e geram auditoria | Implementado |
| Portabilidade | Export self-service (JSON) | Implementado; formato/periodicidade `[APROVAR]` |
| Revogação do consentimento | Central de Privacidade (opcionais); obrigatórios bloqueados até fluxo de encerramento | Parcial `[APROVAR]` |
| Eliminação | Sem fluxo self-service; soft-delete por admin; exclusão permanente só por `super_admin` | Pendente `[PREENCHER: fluxo e prazos]` |
| Anonimização | Não implementada | Pendente `[PREENCHER]` |
| Oposição / revisão de decisões automatizadas | Sem decisões exclusivamente automatizadas com efeitos jurídicos identificadas; canal único stratai-consulting@outlook.com | A definir |
| Informação sobre compartilhamento | Esta Política (§8) | Aprovar versão final |

11.1. Requisições de titular devem ser encaminhadas ao canal único
**stratai-consulting@outlook.com** — telefone **(48) 99183-8582** — e serão
respondidas conforme prazo legal `[APROVAR: prazo — ver LGPD Art. 19]`. Canal
formal de requisições (formulário/processo): **não implementado** — pendente
`[PREENCHER]`.

## 12. Incidentes de segurança

12.1. Em caso de incidente com risco a titulares, o Fornecedor notificará a
ANPD e os titulares conforme a LGPD `[APROVAR: prazos e redação]`. Suspeitas e
incidentes devem ser reportados imediatamente ao canal único
**stratai-consulting@outlook.com** — telefone **(48) 99183-8582**.

## 13. Versão, vigência e histórico de alterações

| Versão | Data | Alterações |
|---|---|---|
| 0.1-draft | 2026-08-18 | Minuta inicial de engenharia para revisão legal/DPO (não publicável) |
| 0.2-draft | 2026-08-18 | Preenchidos dados do controlador/contatos fornecidos (StratAI Consulting, canal único); regiões dos provedores verificadas (Neon/Render Brasil, Stripe EUA, Netlify CDN); retenção MVP; DPA mínimo; menores; incidentes (§§1, 6, 7, 8.3, 10, 11, 12) |
| v2 (MVP) | 2026-08-18 | Conteúdo MVP seedado em `tb_documentos_legais` para teste de usuário — revisão jurídica pendente (nunca editar após seed; v1 imutável) |
| v1 (placeholder de desenvolvimento) | 2026-08-17 | Conteúdo placeholder seedado em `tb_documentos_legais` — substituir por versão aprovada |

13.1. Nova versão publicada na Plataforma entra em vigor na data de
`vigenteDesde` e aciona re-consentimento dos usuários existentes (documento
obrigatório). Alterações relevantes serão comunicadas por
`[PREENCHER: canal]`.

---

## 📋 Checklist de revisão (jurídico/DPO)

- [x] Controlador: nome legal, CNPJ, endereço, DPO e canais preenchidos (§1) — **StratAI Consulting, CNPJ 59.686.098/0001-25, Pomerode/SC; canal único stratai-consulting@outlook.com + (48) 99183-8582 (fornecido pelo controlador 2026-08-18)**
- [ ] Papéis controlador/operador e DPA celebrado (§2.2, §7, §8.3)
- [ ] Matriz de finalidades/bases legais aprovada (§5) e refletida no ledger
- [x] Prazos de retenção propostos (MVP) — pendentes de `[APROVAR]` (§7.2)
- [ ] Mecanismo de transferência internacional definido (§7.1) — regiões verificadas 2026-08-18
- [ ] Decisão sobre coleta de IP/user-agent em consentimentos (§3.1)
- [ ] Fluxo de encerramento de conta e revogação de obrigatórios aprovado (§6.4)
- [x] Política de menores definida pelo controlador (§10) — redação final `[APROVAR]`
- [ ] Canal formal de requisições de titular (Art. 18) implementado/definido (§11)
- [x] Canal único de incidentes definido (§12) — procedimento/prazos `[APROVAR]`
- [ ] Texto final incorporado como NOVA versão do documento `privacy` (nunca editar v1) — **v2 MVP seedado como versão nova; substituir por versão aprovada**
- [ ] Registro de aprovação atualizado em `docs/legal-approval-record.md` (v2 MVP registrado como pendente)

---

## 🔎 Base de evidências do sistema (fontes inspecionadas — 2026-08-18)

Esta minuta descreve o sistema **como implementado**, com base na auditoria dos
seguintes arquivos (nenhuma referência a texto legal externo foi citada como
se fosse lei; as bases legais citadas são propostas técnicas):

- `docs/privacy-data-inventory.md` — inventário de dados, matriz de finalidades/bases (proposta)
- `docs/legal-approval-record.md` — registro de bloqueio de produção
- `docs/PRODUCT.md` — visão do produto e regras (verificadas contra o código)
- `backend/prisma/schema.prisma` — modelos `Usuario`, `Empresa`, `Sessao`, `RegistroPonto`, `HistoricoEdicao`, `Assinatura`, `StripeEvent`, `DocumentoLegal`, `Consentimento`
- `backend/prisma/seedLegalDocs.ts` — imutabilidade de versões/hash; v1 placeholders + **v2 conteúdo MVP (revisão jurídica pendente)**
- `backend/src/middlewares/auth.ts` — bcrypt/JWT, sessão absoluta 10 min, `exigirHabilitado`
- `backend/src/middlewares/consentimento.ts` — gate `CONSENT_REQUIRED` (super_admin isento)
- `backend/src/services/consent.service.ts` — ledger append-only, idempotência, bloqueio de revogação de obrigatórios
- `backend/src/utils/legalDocs.ts` — finalidades, `BASE_LEGAL_POR_FINALIDADE` (proposta), revogáveis
- `backend/src/controllers/consent.controller.ts` — endpoints e escopo do export LGPD (sem segredos)
- `backend/src/controllers/legal-document.controller.ts` — rotas públicas de documentos
- `backend/src/controllers/public.controller.ts` — signup com consentimentos validados no servidor (`origem: 'signup'`)
- `backend/src/routes/consent.routes.ts` — rotas autenticadas (`/api/auth/consentimentos/*`)
- `frontend/src/services/api.ts` — tokens em `localStorage`
- `frontend/src/contexts/cookieConsentStore.ts` — preferências opcionais (nenhum provedor ativo)
- `frontend/src/components/{CookieBanner,ProtectedRoute,LegalDocViewer}.tsx` e `frontend/src/pages/{Reconsentimento,Consentimentos,Termos,Privacidade,Cookies}Page.tsx`

> **Aviso:** esta minuta é um artefato de engenharia para revisão. Não constitui
> parecer jurídico nem garante conformidade com a LGPD ou qualquer outra norma.
