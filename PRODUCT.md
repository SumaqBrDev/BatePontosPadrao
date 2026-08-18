# PRODUCT.md — Bate Pontos Padrão
## Documento de Produto — Especificação Funcional Completa

> **Propósito:** Documento oficial com TODAS as funcionalidades planejadas e implementadas do sistema **Bate Pontos Padrão**.
> Versão consolidada a partir de: código-fonte (backend/src, frontend/src), schema Prisma, docs/ e testes de regressão.
>
> **Versão:** 2.2.0 | **Última atualização:** 2026-08-17
> **Origem:** Nasceu do projeto **BatePontos** (Jumper Escola) e evoluiu para SaaS multi-empresa com Stripe.

### Legenda de Status

| Símbolo | Significado |
|---|---|
| ✅ | Implementado e funcional (verificado no código-fonte) |
| ⚠️ | Parcial / limitado — funciona com restrições documentadas |
| ⏳ | Planejado — ainda não implementado |

---

## Índice

1. [Visão Geral do Produto](#1-visão-geral-do-produto)
2. [Arquitetura do Sistema](#2-arquitetura-do-sistema)
3. [Usuários e Papéis](#3-usuários-e-papéis)
4. [Módulos do Sistema](#4-módulos-do-sistema)
5. [Fluxos Principais](#5-fluxos-principais)
6. [Telas e Funcionalidades Detalhadas](#6-telas-e-funcionalidades-detalhadas)
7. [Sistema de Tematização (3 Capas CSS)](#7-sistema-de-tematização-3-capas-css)
8. [Regras de Negócio Críticas](#8-regras-de-negócio-críticas)
9. [API — Endpoints Completos](#9-api--endpoints-completos)
10. [Modelo de Dados](#10-modelo-de-dados)
11. [Segurança](#11-segurança)
12. [Pagamentos (Stripe)](#12-pagamentos-stripe)
13. [Módulo Pedagógico](#13-módulo-pedagógico)
14. [Funcionalidades Planejadas (Próximas Versões)](#14-funcionalidades-planejadas-próximas-versões)
15. [Edge Cases](#15-edge-cases)
16. [Bugs Conhecidos e Limitações](#16-bugs-conhecidos-e-limitações)
17. [Glossário](#17-glossário)

---

## 1. Visão Geral do Produto

### O que é
**Bate Pontos Padrão** é um sistema web completo de controle de ponto eletrônico com arquitetura multi-empresa (SaaS), desenvolvido para:

- **Escolas e instituições de ensino** — controle de ponto de professores + módulo pedagógico (cursos, turmas, aulas, cargos)
- **Empresas de médio/grande porte** — múltiplas filiais, cargos, jornadas flexíveis
- **Escritórios de contabilidade/RH** — auditar e exportar espelhos de ponto em Excel

### Diferenciais Competitivos
- Multi-tenancy nativo (dados 100% isolados por empresa)
- Branding dinâmico por empresa (logo, cor primária)
- Super Admin para gestão centralizada de múltiplas empresas
- Stripe integrado (1º mês grátis via trial de 30 dias + planos mensal R$ 450,00 ou anual R$ 5.100,00)
- Self-service de criação de empresa (`/solicitar-assinatura`) — cria empresa + admin + trial automaticamente
- Dashboard financeiro para Super Admin (MRR, churn, trials, timeline de eventos Stripe)
- Tema neutro na página de login (BatePontosApp) + tema da empresa pós-autenticação
- Auditoria completa de edições (tb_historico_edicoes com snapshot antes/depois)

### Stack Tecnológico

| Camada | Tecnologia | Status |
|---|---|---|
| **Frontend** | React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + React Hook Form 7 + Zod 4 + React Router 7 + Lucide + xlsx | ✅ |
| **Backend** | Node.js 20 + Express 4 + TypeScript + Prisma ORM 5 + Zod 3 + ExcelJS + Stripe SDK | ✅ |
| **Banco de dados** | PostgreSQL (Neon) + RLS policies (safety net) | ✅ |
| **Auth** | JWT — sessão absoluta de 10 min, refresh persistido em `tb_sessoes`; **sem rotação** — ver RN-07 | ⚠️ |
| **Deploy** | Netlify (Frontend) + Render/Ubuntu+Nginx+PM2 (Backend) | ✅ |
| **Pagamentos** | Stripe (Checkout subscription, 1º mês grátis via trial de 30 dias, R$ 450,00/mês ou R$ 5.100,00/ano) | ✅ |
| **CI** | GitHub Actions | ⏳ — `.github/workflows/` não existe |

---

## 2. Arquitetura do Sistema

### 2.1 Multi-tenancy (Isolamento por Empresa)

O sistema utiliza **multi-tenancy no nível de aplicação** com defesa em profundidade via RLS (Row-Level Security) no PostgreSQL (políticas criadas nas migrations `20250716000000_rls_empresa_policies` e `20250716000002_update_rls_functions`).

**Mecanismo de isolamento:**
1. **JWT contém `empresaId`** — extraído no middleware `autenticar()`
2. **Controllers filtram por `empresaId`** — `where: { empresaId: req.usuario!.empresaId }`
3. **Super Admin** — `empresaId = null` no JWT, bypass de filtro nos controllers de admin/relatórios
4. **RLS (safety net)** — `fn_usuario_empresa_id()` + `fn_usuario_eh_super_admin()` nas policies
5. **Admin de empresa** vê apenas dados da própria empresa

**Exceções conhecidas do isolamento:**
- `POST /api/auth/admin/reset-password/:userId` **não** verifica se o usuário pertence à empresa do admin (ver BUG-005)
- Módulo pedagógico (`/api/admin/cursos|turmas|cargos|aulas|professores|funcionarios`) **não** aceita super_admin: o helper `getEmpresaId()` responde 403 (ver RN-16)

### 2.2 Camadas de Tematização (Branding)

O sistema possui **3 camadas de variáveis CSS** para garantir isolamento visual (ver §7):

| Camada | Nome | Ativação | Descrição |
|---|---|---|---|
| Layer 1 | Default | Sempre (CSS base) | Cor azul **#1e4fd6** — fallback global (tokens "Stitch light") |
| Layer 2 | LoginPage | Ao montar /login | Força tema neutro BatePontosApp (reset + override) com logo padrão |
| Layer 3 | Empresa | Pós-autenticação | Aplica cor e logo da empresa via `applyPalette()` |

### 2.3 Decisões Arquiteturais (ADRs)

| ID | Decisão | Rationale |
|---|---|---|
| ADR-01 | `empresa_id = null` para super_admin | Evita tabela separada `tb_super_admins`; usa enum existente `tp_usuario` |
| ADR-02 | LoginPage sempre neutra | Segurança visual: nenhum branding de empresa antes do login |
| ADR-03 | RLS como safety net, não camada primária | Prisma usa connection pooling; session vars não persistem entre queries |
| ADR-04 | Soft delete como padrão | Dados preservados para auditoria e LGPD |
| ADR-05 | Stripe webhooks para status de assinatura | Processamento assíncrono sem travar o fluxo do usuário; eventos logados em `tb_stripe_events` com idempotência |
| ADR-06 | Restrição de assinatura no frontend (ProtectedRoute) | Middleware `exigirAssinaturaAtiva` existe no backend, mas só é aplicado nas rotas `/api/stripe/*` — rotas de ponto e admin **não** são bloqueadas por assinatura (ver BUG-007) |

---

## 3. Usuários e Papéis

### 3.1 Lista de Papéis

| Papel | Enum | empresaId | Acesso |
|---|---|---|---|
| **Super Admin** | `super_admin` | `null` | Global — todas as empresas |
| **Administrador** | `administrador` | UUID da empresa | Restrito à própria empresa |
| **Colaborador** | `colaborador` | UUID da empresa | Apenas próprio usuário |
| **Professor** | derivado no JWT | UUID da empresa | Diário das próprias turmas; leitura/exportação quando inabilitado |

### 3.2 Matriz de Permissões

> ✅ = permitido | ❌ = bloqueado (403/redirect) | ⚠️ = permitido com restrição

#### Autenticação

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `POST /api/auth/login` | ✅ | ✅ | ✅ |
| `POST /api/auth/logout` | ✅ | ✅ | ✅ |
| `POST /api/auth/refresh` | ✅ | ✅ | ✅ |
| `PATCH /api/auth/password` | ✅ | ✅ | ✅ |
| `POST /api/auth/admin/reset-password/:userId` | ❌ | ✅ ⚠️ (sem scope de empresa — BUG-005) | ✅ |

#### Ponto

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `POST /api/ponto/marcar` | ✅ | ✅ | ✅ |
| `POST /api/ponto/adicionar-dia` | ✅ (mês atual) | ✅ (via preencher-faltantes) | ✅ |
| `GET /api/ponto/hoje` | ✅ (próprio) | ✅ (próprio) | ✅ (próprio) |
| `GET /api/ponto/espelho` | ✅ (próprio) | ✅ (próprio) | ✅ (próprio) |
| `GET /api/ponto/exportar` | ✅ (JSON) | ✅ | ✅ |
| `PATCH /api/ponto/faltou/:id` | ❌ | ✅ | ✅ |
| `GET /api/ponto/exportar-excel` | ✅ (próprio) | ✅ (próprio) | ✅ |
| `PATCH /api/ponto/editar/:id` | ✅ (próprio) | ✅ (da empresa) | ✅ (qualquer) |

#### Admin (Empresa) — Usuários e Relatórios

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `GET /api/admin/relatorio/geral` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `GET /api/admin/relatorio/detalhado` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `GET /api/admin/relatorio/exportar-excel` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `POST /api/admin/relatorio/preencher-faltantes` | ❌ | ✅ (meses passados) | ✅ |
| `GET /api/admin/usuarios` | ❌ | ✅ (da empresa) | ✅ (todas) |
| `POST /api/admin/usuarios` | ❌ | ✅ (da empresa) | ⚠️ (cria sem `empresaId` — BUG-010) |
| `PATCH /api/admin/usuarios/:id` | ❌ | ✅ (da empresa) | ✅ (qualquer) |
| `DELETE /api/admin/usuarios/:id` | ❌ | ✅ (soft delete) | ✅ (soft delete) |
| `PATCH /api/admin/usuarios/:id/inhabilitado` | ❌ | ✅ | ✅ |
| `GET /api/admin/empresa` | ❌ | ✅ (própria) | ❌ (403 — usar `/api/super/empresas/:id`) |
| `PATCH /api/admin/empresa` | ❌ | ✅ (logo, cor, carga horária, almoço) | ❌ (403) |

> **Obs.:** não existe endpoint `/api/admin/dashboard` — os KPIs do Dashboard Admin vêm de `GET /api/admin/relatorio/geral` + `GET /api/admin/empresa` + `GET /api/stripe/status`.

#### Pedagógico

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `GET/POST /api/admin/cursos` | ❌ | ✅ (da empresa) | ❌ (403 — sem empresa) |
| `GET/PATCH/DELETE /api/admin/cursos/:id` | ❌ | ✅ (da empresa) | ❌ (403) |
| `GET/POST /api/admin/cursos/:cursoId/aulas` | ❌ | ✅ (da empresa) | ❌ (403) |
| `PATCH/DELETE /api/admin/aulas/:id` | ❌ | ✅ (da empresa) | ❌ (403) |
| `GET/POST /api/admin/turmas` · `GET/PATCH/DELETE /api/admin/turmas/:id` | ❌ | ✅ (da empresa) | ❌ (403) |
| `GET/POST /api/admin/cargos` · `PATCH/DELETE /api/admin/cargos/:id` | ❌ | ✅ (da empresa) | ❌ (403) |
| `GET /api/admin/professores` | ❌ | ✅ (da empresa) | ❌ (403) |
| `POST/DELETE /api/admin/professores/:funcionarioId/cursos/:cursoId` | ❌ | ✅ (da empresa) | ❌ (403) |
| `GET /api/admin/funcionarios/:funcionarioId/cargos` | ❌ | ✅ (da empresa) | ❌ (403) |
| `POST/DELETE /api/admin/funcionarios/:funcionarioId/cargos/:cargoId` | ❌ | ✅ (da empresa) | ❌ (403) |

#### Super Admin (Gestão Global)

| Endpoint | Colaborador | Administrador | Super Admin |
|---|---|---|---|
| `GET /api/super/empresas?ativo=` | ❌ | ❌ | ✅ |
| `POST /api/super/empresas` | ❌ | ❌ | ✅ |
| `GET /api/super/empresas/financiero` | ❌ | ❌ | ✅ |
| `GET /api/super/empresas/financiero/export` | ❌ | ❌ | ✅ |
| `GET /api/super/empresas/financiero/metrics` | ❌ | ❌ | ✅ |
| `GET /api/super/empresas/financiero/:id/timeline` | ❌ | ❌ | ✅ |
| `GET /api/super/empresas/:id` | ❌ | ❌ | ✅ |
| `PATCH /api/super/empresas/:id` | ❌ | ❌ | ✅ |
| `DELETE /api/super/empresas/:id` | ❌ | ❌ | ✅ (soft) |
| `DELETE /api/super/empresas/:id/permanente` | ❌ | ❌ | ✅ (hard + cascade) |
| `GET/POST /api/super/empresas/:id/admins` | ❌ | ❌ | ✅ |
| `PATCH/DELETE /api/super/empresas/:id/admins/:userId` | ❌ | ❌ | ✅ |

#### Stripe e Públicas

| Endpoint | Colaborador | Administrador | Super Admin | Público |
|---|---|---|---|---|
| `POST /api/stripe/checkout` | ❌ | ✅ | ❌ | — |
| `GET /api/stripe/portal` | ❌ | ✅ | ❌ | — |
| `GET /api/stripe/status` | ❌ | ✅ | ✅ (`?empresaId=`) | — |
| `PATCH /api/stripe/cancel` | ❌ | ✅ | ❌ | — |
| `POST /api/stripe/webhook` | — | — | — | ✅ |
| `POST /api/public/solicitar-assinatura` | — | — | — | ✅ |
| `GET /api/empresa/config?slug=` | — | — | — | ✅ |

---

## 4. Módulos do Sistema

```
BATE PONTOS PADRÃO
├── 4.1 Auth (JWT)
│   ├── Login, Logout, Refresh Token (sessão persistida; sem rotação)
│   ├── Troca de senha (própria + reset pelo admin)
│   ├── Rate limit (10 tentativas/15min/IP no login; 200 req/15min/IP global)
│   └── Forçar troca de senha no primeiro acesso (trocarSenha)
│
├── 4.2 Ponto Eletrônico
│   ├── 4 marcações sequenciais (Entrada, Saída Almoço, Retorno, Saída)
│   ├── Sábado: 2 marcações (Entrada, Saída)
│   ├── Domingo: bloqueado
│   ├── Espelho mensal com status (verde/amarelo/vermelho/incompleto)
│   ├── Edição com justificativa (mín. 10 chars) + auditoria (tb_historico_edicoes)
│   ├── Adicionar dia faltante (mês atual, não futuro, exceto domingo)
│   └── Exportar Excel (.xlsx via template) e exportar JSON
│
├── 4.3 Dashboard Colaborador
│   ├── Relógio ao vivo (BRT)
│   ├── Botões de marcação sequenciais
│   ├── Card do dia com horários
│   └── Header com logo e cor da empresa
│
├── 4.4 Admin (Gestão da Empresa)
│   ├── Dashboard com KPIs (colaboradores, dias completos, parciais, irregulares)
│   ├── Banner de assinatura (trial ativo/expirado/pagamento pendente) → /admin/assinatura
│   ├── CRUD de usuários (colaboradores + admins)
│   ├── Relatório geral por mês
│   ├── Relatório detalhado por colaborador
│   ├── Preencher dias faltantes (meses passados)
│   ├── Exportar Excel por colaborador
│   └── Configurações da empresa (logo, cor, carga horária, almoço)
│
├── 4.5 Configurações da Empresa
│   ├── Logo (upload ou URL, máx 5MB — validação backend)
│   ├── Cor primária (color picker, hex #RRGGBB)
│   ├── Carga horária diária (backend: inteiro ≥ 1; UI: slider 2h–10h step 30min)
│   └── Tempo máximo de almoço (backend: inteiro ≥ 0; UI: slider 0–3h step 15min)
│
├── 4.6 Módulo Pedagógico (admin de empresa — super admin recebe 403)
│   ├── Cursos (CRUD + aulas ordenadas por número)
│   ├── Aulas (CRUD scoped por curso: /cursos/:cursoId/aulas e /aulas/:id)
│   ├── Turmas (nome, curso, professor, dia da semana, horário)
│   ├── Cargos (CRUD + cargos protegidos isProtegido)
│   ├── Professores (atribuição/remoção professor ↔ curso)
│   └── Cargos de funcionários (atribuição/remoção cargo ↔ funcionário)
│       └── ⏳ tb_turma_aulas existe no schema, mas sem endpoints de API
│
├── 4.7 Super Admin (Gestão Global)
│   ├── Dashboard com lista de empresas + cards KPI
│   ├── Criar empresa + admin inicial (transação atômica)
│   ├── Detalhe da empresa com gestão de admins
│   ├── Editar dados cadastrais (nome, slug, ativo)
│   ├── Desativar/reativar empresa (soft delete)
│   ├── Excluir permanentemente (hard delete + cascade)
│   └── Dashboard financeiro (ver 4.11)
│
├── 4.8 Pagamentos (Stripe)
│   ├── 1º mês grátis: trial de 30 dias (assinatura `trialing` criada no auto-signup ou no 1º checkout; `trial_period_days: 30` no Stripe)
│   ├── Checkout session (modo subscription, R$ 450/mês ou R$ 5.100/ano, `STRIPE_MONTHLY_PRICE_ID`/`STRIPE_ANNUAL_PRICE_ID`)
│   ├── Status: trialing, active, past_due, canceled, incomplete, incomplete_expired, unpaid, none
│   ├── Cancelar assinatura (cancelAtPeriodEnd)
│   ├── Reativar (remove cancel_at_period_end — mesmo endpoint PATCH /cancel)
│   ├── Portal Stripe para gestão de pagamento (GET /api/stripe/portal)
│   └── Webhook com idempotência (tb_stripe_events) — ver §12.2
│
├── 4.9 Auto-signup (Solicitar Assinatura)
│   ├── Rota pública /solicitar-assinatura (email, nome, CPF)
│   ├── Cria empresa + admin + config + assinatura trialing em transação
│   └── ⚠️ Senha aleatória gerada sem envio de e-mail (BUG-006)
│
├── 4.10 Branding Dinâmico
│   ├── Layer 1: Default (azul #1e4fd6 — tokens Stitch light)
│   ├── Layer 2: LoginPage neutra (reset + forçar defaults + logo BatePontosApp)
│   ├── Layer 3: Empresa pós-auth (applyPalette)
│   ├── Logo visível apenas pós-autenticação
│   └── Super Admin sempre com tema neutro
│
├── 4.11 Dashboard Financeiro (Super Admin)
│   ├── Lista paginada de empresas com status de assinatura (filtros por status/data)
│   ├── Métricas agregadas: MRR (ativas × R$450/mês), churn, trials ativos/expirados/7 dias
│   ├── Timeline de eventos Stripe por empresa (tb_stripe_events)
│   └── Exportar relatório financeiro em CSV
│
└── 4.12 Auditoria
    ├── tb_historico_edicoes (snapshot antes/depois)
    ├── Justificativa obrigatória (min 10 chars)
    └── Expansível por registro no espelho
```

---

## 5. Fluxos Principais

### 5.1 Fluxo de Login

```
[Usuário acessa /login]
    ↓ Tema BatePontosApp neutro (Layer 2 — azul #1e4fd6 + logo padrão)
    ↓ Preenche email + senha
    ↓ Backend valida credenciais
    ├── ERRO: credenciais inválidas → "E-mail ou senha inválidos"
    ├── ERRO: usuário inativo (ativo=false ou deletedAt) → 401
    ├── ERRO: rate limit → 429 (RATE_LIMIT)
    └── OK: retorna accessToken + refreshToken + dados
            ↓ AuthContext armazena tokens (localStorage)
            ↓ Se trocarSenha=true → /trocar-senha
            ↓ Se tipo !== super_admin → loadEmpresaBranding() → applyPalette()
            ↓ Se tipo === super_admin → resetarBranding() (neutro)
            ├── colaborador → /dashboard
            ├── administrador → /admin
            └── super_admin → /super
```

> **Nota:** o backend **não** verifica se a empresa está ativa no login (ver BUG-008). A checagem de assinatura é feita apenas no frontend (ProtectedRoute) para administradores.

### 5.2 Fluxo de Marcação de Ponto

```
[Colaborador acessa /dashboard]
    ↓ GET /ponto/hoje carrega registro do dia
    ↓ Botão disponível conforme sequência:

Sequência NORMAL (Segunda a Sexta):
  1. ENTRADA → hora_entrada registrada
  2. SAÍDA ALMOÇO → saida_almoco registrada
  3. RETORNO ALMOÇO → retorno_almoco registrada
  4. SAÍDA → hora_saida → DIA COMPLETO (verde)

Sequência SÁBADO:
  1. ENTRADA → hora_entrada
  2. SAÍDA → hora_saida → DIA COMPLETO (verde)

Bloqueios:
  ❌ DOMINGO → 400 proibido
  ❌ Marcar 2x mesmo tipo → 400 (próxima marcação é derivada dos campos nulos)
  ✅ Dia completo → "Todas as marcações do dia já foram registradas."

Cálculo de status:
  - calcularTotaisERegistro(registro, dow) → status, totalTrabalhado, tempoAlmoco
  - Recalculado em: marcarPonto, editarPonto, obterEspelho
  - Dias marcados como `feriado` ou `faltou` ficam bloqueados para novas marcações; somente fluxos administrativos podem alterar esses estados
```

### 5.3 Fluxo de Edição de Ponto

```
[Usuário acessa /espelho]
    ↓ Clica em registro para editar
    ↓ Preenche justificativa (min 10 chars)
    ↓ Preenche horários (HH:mm) — campos null limpam a marcação
    ↓ Salva
    ├── ERRO: horários fora de sequência → validação (entrada < saída almoço < retorno < saída)
    ├── ERRO: justificativa < 10 chars → validação
    └── OK: atualizado + entrada em tb_historico_edicoes (snapshot antes/depois)
              ↓ Status recalculado (calcularTotaisERegistro)
              ↓ editado=true → ícone "editado" aparece no espelho
```

### 5.4 Fluxo de Criação de Empresa (Super Admin)

```
[Super Admin acessa /super/empresas/nova]
    ↓ Formulário completo (dados, admin inicial, marca, jornada)
    ↓ Backend VALIDA em sequência:
      1. Slug único? Se não → 409
      2. Email admin único? Se não → 409
    ↓ Backend CRIA em TRANSAÇÃO ATÔMICA ($transaction):
      → tb_empresas
      → tb_configuracoes_empresa (carga horária, almoço)
      → tb_usuarios (admin com trocarSenha=true, bcrypt cost 12)
    ↓ Se falha em qualquer passo → ROLLBACK total
    ↓ Redireciona para detalhe da empresa
```

> **Nota:** a criação via Super Admin **não** cria registro de assinatura. O status fica `none` (acesso liberado pelo frontend) até o 1º checkout, quando `getOrCreateAssinatura()` cria o registro `trialing` com `trialEndsAt = criadoEm + 30 dias`.

### 5.5 Fluxo de Criação de Admin por Empresa

```
[Super Admin em /super/empresas/:id/admins]
    ↓ Clica "Novo Administrador"
    ↓ Preenche: nome, email, CPF, senha
    ↓ Backend:
      1. Verifica empresa existe e está ativa
      2. Verifica email único globalmente
      3. Cria usuário com tipo='administrador', empresaId=:id
      4. trocarSenha=true (admin deve trocar no primeiro acesso)
    ↓ Admin aparece na lista + pode logar imediatamente
```

### 5.6 Fluxo de Assinatura (Stripe)

```
[Admin acessa /admin/assinatura]
    ↓ Visualiza status atual (GET /stripe/status)
    ├── trialing → badge "Trial (1º mês grátis)" + dias restantes
    ├── active → badge "Ativa"
    ├── past_due → badge "Pagamento pendente" + alerta
    ├── canceled → badge "Cancelada" + acesso mantido até o fim do período
    ├── incomplete / incomplete_expired → "Incompleta / Expirada (incompleta)"
    ├── unpaid → "Não paga"
    └── none → "Sem assinatura"
    ↓ Ações disponíveis:
      ├── Assinar (R$ 450/mês ou R$ 5.100/ano — seleção de plano na UI) → POST /stripe/checkout { plan } → redireciona ao Stripe Checkout
      ├── Cancelar → PATCH /stripe/cancel { cancelAtPeriodEnd: true } (com confirmação)
      ├── Reativar → PATCH /stripe/cancel { cancelAtPeriodEnd: false } (se cancelada)
      └── Portal → GET /stripe/portal ✅ (frontend usa GET — BUG-002 resolvido)
```

> **Nota:** o middleware `exigirAssinaturaAtiva` existe no backend, mas só protege as rotas `/api/stripe/*`. O bloqueio de acesso por assinatura vencida é feito **apenas no frontend** (ProtectedRoute redireciona para `/admin/assinatura`). Endpoints `/api/ponto/*` e `/api/admin/*` continuam acessíveis sem assinatura ativa (ver BUG-007).

### 5.7 Fluxo de Auto-signup (Solicitar Assinatura)

```
[Visitante acessa /solicitar-assinatura (público)]
    ↓ Preenche: email, nome completo, CPF
    ↓ POST /api/public/solicitar-assinatura
    ↓ Backend VALIDA: email único, CPF único (dígitos verificadores), slug único gerado
    ↓ Backend CRIA em TRANSAÇÃO:
      → tb_empresas (nome = "<primeiro nome> - Bate Pontos", slug com sufixo aleatório)
      → tb_configuracoes_empresa (480 min / 60 min)
      → tb_usuarios (admin, trocarSenha=true, senha ALEATÓRIA)
      → tb_assinaturas (status trialing, 30 dias — 1º mês grátis)
    ↓ Resposta: "Empresa criada com sucesso! Verifique seu e-mail para acessar."
    ↓ Frontend mostra sucesso e redireciona para /login?subscription=created
    ⚠️ Nenhum e-mail é enviado com a senha — o admin criado não consegue logar
       até que o Super Admin redefina a senha (ver BUG-006)
```

### 5.8 Fluxo do Dashboard Financeiro (Super Admin)

```
[Super Admin acessa /super/financiero]
    ↓ GET /super/empresas/financiero?page=&limit=&status= → tabela paginada
    ↓ GET /super/empresas/financiero/metrics → cards (MRR, churn, trials, empresas)
    ↓ Filtros (status/data) — ⚠️ filtros de data/search/sort enviados pelo frontend
       são ignorados pelo backend (nomes de parâmetros divergem — ver BUG-003)
    ↓ Clica numa empresa → GET /super/empresas/financiero/:id/timeline (modal)
    ↓ Botão exportar → GET /super/empresas/financiero/export (CSV)
```

---

## 6. Telas e Funcionalidades Detalhadas

> Rotas reais do frontend (App.tsx). Áreas de admin são exclusivas de `administrador`; super_admin é redirecionado pelo ProtectedRoute para `/super`.

### 6.1 Login (`/login`)
**Componente:** `LoginPage.tsx` | **Auth:** Público | **Tema:** Layer 2 (sempre neutro)

| Campo | Tipo | Validação | Obrigatório |
|---|---|---|---|
| Email | email | formato válido, máximo 50 caracteres | ✅ |
| Senha | password | min 6 e máximo 25 caracteres | ✅ |

**Comportamentos:**
- Tema SEMPRE neutro BatePontosApp (**azul #1e4fd6**) — NUNCA exibe logo/cor de empresa
- `resetPalette()` + `forceBatePontosDefaults()` no useEffect de montagem
- Remove qualquer CSS variable de empresa anterior
- Botão desabilitado durante loading
- Rate limit: 10 tentativas / 15 min / IP → 429 (mensagem dedicada de bloqueio)
- Usuário já autenticado → redireciona conforme role
- Se `trocarSenha=true` → redireciona para `/trocar-senha` antes do dashboard
- Landing visual rebranded ("Novo sistema visual" / identidade Educore)

### 6.2 Trocar Senha (`/trocar-senha`)
**Componente:** `TrocaSenhaPage.tsx` | **Roles:** todos

| Campo | Validação |
|---|---|
| Senha atual | Obrigatório |
| Nova senha | Mín 8 chars, 1 maiúscula, 1 número |
| Confirmar nova senha | Idêntica à nova |

**Redirecionamento pós-troca:** admin → `/admin` · super_admin → `/super` · colaborador → `/dashboard`

### 6.3 Dashboard Colaborador (`/dashboard`)
**Componente:** `DashboardColaborador.tsx` | **Roles:** colaborador, administrador

**Estados dos botões:**

| Estado do dia | Botão habilitado |
|---|---|
| Sem registros (seg-sex) | ENTRADA |
| Após entrada | SAÍDA ALMOÇO |
| Após saída almoço | RETORNO ALMOÇO |
| Após retorno | SAÍDA |
| Dia completo | Nenhum |
| Sábado sem registros | ENTRADA |
| Sábado após entrada | SAÍDA |
| Domingo | Nenhum (bloqueado) |

**Header:** Logo da empresa + nome (via `empresaBranding`)
**Tema:** Layer 3 (cores da empresa via `applyPalette()`)

### 6.4 Espelho de Ponto (`/espelho`)
**Componente:** `EspelhoPage.tsx` | **Roles:** colaborador, administrador

**Status por dia (calculados no backend):**

| Status | Regra | Label na UI |
|---|---|---|
| 🟢 verde | 4/4 marcações (seg–sex) ou entrada+saída (sábado) | "OK" |
| 🟡 amarelo | exatamente 3 marcações (1 falta) | "Parcial" |
| 🔴 vermelho | 1 a 2 marcações | "Irregular" |
| ⬜ incompleto | nenhuma marcação | "Pendente" |

**Regras de edição:**
- Sequência: Entrada < Saída Almoço < Retorno < Saída
- Justificativa: mínimo 10 caracteres (requisito legal CLT/LGPD)
- Campo null → limpa a marcação
- Status recalculado via `calcularTotaisERegistro()`
- Histórico expansível: editor, data, justificativa, snapshot antes/depois
- Exportar Excel próprio (`GET /ponto/exportar-excel`) e adicionar dia faltante (mês atual)

### 6.5 Dashboard Admin (`/admin`)
**Componente:** `DashboardAdmin.tsx` | **Roles:** administrador

**Cards KPI** (dados de `GET /admin/relatorio/geral`):
- Total de colaboradores ativos
- Dias completos no mês (soma de status verde)
- Dias parciais/incompletos
- Dias irregulares (status vermelho)

**Banner de assinatura** (de `GET /stripe/status`):
- Trial ativo → banner âmbar com dias restantes + botão "Assinar R$ 450/mês"
- Trial expirado → banner vermelho
- canceled/past_due/incomplete/unpaid → banner de pagamento pendente

**Ações rápidas (sidebar AppShell):**
- Dashboard · Equipe (`/admin/usuarios`) · Relatórios (`/admin/relatorio`) · Configurações (`/admin/empresa/config`)
- Perfil (`/trocar-senha`) · Cursos (`/admin/cursos`) · Turmas (`/admin/turmas`) · Cargos (`/admin/cargos`) · Assinatura (`/admin/assinatura`)

**Tabela da equipe:** clicar em linha abre relatório detalhado.

### 6.6 Gestão de Usuários (`/admin/usuarios`)
**Componente:** `GestaoUsuariosPage.tsx` | **Roles:** administrador

**Campos de criação:**

| Campo | Validação | Obrigatório |
|---|---|---|
| Nome Completo | min 3 chars | ✅ |
| CPF | 11 dígitos + dígitos verificadores | ✅ |
| Email | formato + único | ✅ |
| Perfil | colaborador ou administrador | ✅ |
| Senha Inicial | min 8 chars | ✅ |

**Funcionalidades:**
- Lista filtrada por empresa
- Busca em tempo real por nome/email
- CPF com validação de dígitos verificadores (frontend + backend)
- Usuário criado → badge "Troca de Senha" (trocarSenha=true)
- Reset senha (`POST /auth/admin/reset-password/:id`) → trocarSenha=true novamente
- Inativar → soft delete (deletedAt + ativo=false)

### 6.7 Relatório Detalhado (`/admin/relatorio?userId=...`)
**Componente:** `RelatorioDetalhadoPage.tsx` | **Roles:** administrador

- Visão mensal com navegação entre meses
- Status pills por dia (🟢🟡🔴⬜)
- "Preencher Faltantes": apenas meses PASSADOS (mês atual/futuro → bloqueado com mensagem)
- Exportar Excel do colaborador específico (`GET /admin/relatorio/exportar-excel`)

### 6.8 Configurações da Empresa (`/admin/empresa/config`)
**Componente:** `EmpresaConfigPage.tsx` | **Roles:** administrador

| Campo | Tipo | Validação | Editável por |
|---|---|---|---|
| Nome | texto (read-only) | — | Apenas super_admin (via /api/super) |
| Slug | texto (read-only) | — | Apenas super_admin |
| Logo | Upload (JPEG/PNG/GIF/WebP/SVG, máx 5MB no backend) ou URL | Opcional | Admin |
| Cor primária | Color picker + hex | Opcional (#RRGGBB) | Admin |
| Carga horária diária | Slider 2h–10h, step 30min | Obrigatório | Admin |
| Tempo máx. de almoço | Slider 0–3h, step 15min | Obrigatório | Admin |

**Preview ao vivo:** cor/logo atualizam no header imediatamente.

### 6.9 Páginas do Super Admin

#### Dashboard (`/super`)
**Componente:** `SuperAdminDashboard.tsx` | **Roles:** super_admin

- **Tema:** Layer 1 (neutro BatePontosApp, sem logo de empresa)
- Lista de empresas com cards: nome, slug, status (ativo/inativo), logo, cor, total de colaboradores + admins
- Botão "Nova Empresa" → `/super/empresas/nova`
- Clique no card → `/super/empresas/:id`
- Filtro por empresas ativas/inativas

#### Nova Empresa (`/super/empresas/nova`)
**Componente:** `SuperAdminEmpresaForm.tsx` | **Roles:** super_admin

| Seção | Campos |
|---|---|
| Dados | Nome, Slug (gerado automático do nome) |
| Admin Inicial | Nome, Email, CPF, Senha |
| Marca | Logo (upload/URL), Cor Primária |
| Jornada | Carga Horária Diária, Tempo Máx. Almoço |

**Validações:** slug único, email único, CPF válido, criação em transação atômica.

#### Detalhe da Empresa (`/super/empresas/:id`)
**Componente:** `SuperAdminEmpresaDetail.tsx` | **Roles:** super_admin

1. **Dados:** nome, slug, status (editar PATCH)
2. **Configurações:** carga horária, almoço, cor, logo
3. **Administradores:** lista + criar/editar/desativar admins
4. **Danger Zone:** desativar (soft), reativar, excluir permanentemente (hard + cascade, DUPLA confirmação)

#### Financeiro (`/super/financiero`)
**Componente:** `FinancialDashboardPage.tsx` | **Roles:** super_admin

- Tabela paginada de empresas com: status da assinatura, trial/period end, admin email, links Stripe
- Cards de métricas: MRR, churn rate, trials ativos/expirados/terminando em 7 dias, past_due, total de empresas
- Filtro por status (data/search/sort ignorados pelo backend — BUG-003)
- Modal de timeline de eventos Stripe por empresa
- Exportar CSV (`/super/empresas/financiero/export`)
- **Estado atual em produção:** endpoint retorna 200 e as métricas carregam; atualmente **0 assinaturas ativas** (nenhuma empresa assinou ainda)

### 6.10 Páginas de Assinatura

#### Solicitar Assinatura (`/solicitar-assinatura`) — PÚBLICO
**Componente:** `SolicitarAssinaturaPage.tsx` | **Auth:** Público

- Formulário: e-mail, nome completo, CPF (máscara)
- Envia `POST /api/public/solicitar-assinatura`
- Sucesso → "Empresa criada com sucesso! Você tem 30 dias de teste grátis (primeiro mês grátis)" → redireciona para `/login?subscription=created`
- ⚠️ O admin criado recebe senha aleatória que **não é entregue** (sem e-mail — BUG-006)

#### Subscription (`/admin/assinatura`)
**Componente:** `SubscriptionPage.tsx` | **Roles:** administrador

| Status Stripe | Label | Cor |
|---|---|---|
| trialing | Trial (1º mês grátis) | Âmbar |
| active | Ativa | Verde |
| past_due | Pagamento pendente | Vermelho |
| canceled | Cancelada | Cinza |
| incomplete / incomplete_expired | Incompleta / Expirada (incompleta) | Âmbar / Vermelho |
| unpaid | Não paga | Vermelho |
| none | Sem assinatura | Cinza |

**Ações:** Assinar (checkout Stripe, R$ 450/mês ou R$ 5.100/ano — seleção de plano), Cancelar (confirmação), Reativar (remove cancelamento), Portal Stripe.

### 6.11 Módulo Pedagógico (admin de empresa apenas)

#### Cursos (`/admin/cursos`)
**Componente:** `CursosPage.tsx` | **Roles:** administrador

- CRUD completo de cursos
- Lista apenas cursos da empresa
- Clique no curso → `/admin/cursos/:id` (aulas do curso)
- Desativar curso → some da lista ativa

#### Aulas (`/admin/cursos/:id`)
**Componente:** `AulasPage.tsx` | **Roles:** administrador

- Lista de aulas do curso ordenadas por número
- CRUD completo de aulas
- Isolamento por empresa

#### Turmas (`/admin/turmas`)
**Componente:** `TurmasPage.tsx` | **Roles:** administrador

**Campos:** Nome, Curso (select), Professor (select), Dia (0=Dom,6=Sáb), Horário Início, Horário Fim
- Selects filtrados por empresa
- Dia 0 = Domingo no UI

#### Cargos (`/admin/cargos`)
**Componente:** `CargosPage.tsx` | **Roles:** administrador

- CRUD completo de cargos
- Cargos protegidos (`isProtegido=true`) → editar/excluir bloqueados (403)

#### Professores e Cargos de Funcionários
- Atribuição professor ↔ curso (`/api/admin/professores/...`)
- Atribuição cargo ↔ funcionário (`/api/admin/funcionarios/:id/cargos/...`)
- ⏳ `tb_turma_aulas` (marcar aula como realizada/concluída) existe no banco, mas **não** há endpoints nem telas

---

## 7. Sistema de Tematização (3 Capas CSS)

### 7.1 Arquitetura

```
Layer 1 — Default (global.css @theme / :root)
  ├── Cor: #1e4fd6 (azul BatePontosApp)
  ├── Ativação: sempre — fallback global
  └── Tokens "Stitch light": canvas #f4f6f9, surface #ffffff, ink #111827,
      ink-muted #6b7280, ink-faint #9ca3af, border-subtle #e5e7eb, border-strong #d1d5db

Layer 2 — LoginPage (forced override)
  ├── Cor: #1e4fd6 (forçada explicitamente)
  ├── Ativação: useEffect na montagem da LoginPage
  ├── resetPalette() + forceBatePontosDefaults()
  ├── Aplica --logo-url do BatePontosApp (brand/svg/logo-horizontal-dark-bg.svg)
  └── Remove qualquer --logo-url de empresa anterior

Layer 3 — Empresa (pós-auth)
  ├── Cor: corPrimária da empresa (fallback #1e4fd6)
  ├── Ativação: loadEmpresaBranding() → applyPalette()
  ├── Apenas para admin/colaborador (NUNCA super_admin)
  └── Logo via --logo-url (removida no logout/login)
```

### 7.2 Estados da Máquina de Tematização

| Estado | Usuário | Tema | Logo |
|---|---|---|---|
| Login | Ninguém | #1e4fd6 (Layer 2) | ✅ Logo BatePontosApp |
| Dashboard Admin | admin | Cor da empresa (Layer 3) | ✅ Sim |
| Dashboard Colab | colaborador | Cor da empresa (Layer 3) | ✅ Sim |
| Super Admin | super_admin | #1e4fd6 (Layer 1) | ❌ Não |
| Logout | — | #1e4fd6 (Layer 1) | ❌ Não |

### 7.3 CSS Variables Gerenciadas

```css
/* Paleta dinâmica (applyPalette/resetPalette) */
--color-primary           /* #1e4fd6 ou cor da empresa */
--color-primary-rgb       /* 30, 79, 214 */
--color-primary-bg        /* fundo com opacidade (rgba 0.12–0.15) */
--color-primary-hover     /* hover */
--color-primary-ring      /* foco */
--color-primary-text      /* branco ou preto (segundo luminosidade) */
--color-primary-border    /* bordas */
--logo-url                /* URL da logo (removida no login/logout) */

/* Tokens do sistema Stitch light (global.css) */
--color-canvas            /* #f4f6f9 — fundo da aplicação */
--color-surface           /* #ffffff — cards/superfícies */
--color-ink               /* #111827 — texto primário */
--color-ink-muted         /* #6b7280 — texto secundário */
--color-ink-faint         /* #9ca3af — texto terciário */
--color-border-subtle     /* #e5e7eb */
--color-border-strong     /* #d1d5db */
```

---

## 8. Regras de Negócio Críticas

### RN-01: Sequência Obrigatória do Ponto
- **Ordem:** `hora_entrada` → `saida_almoco` → `retorno_almoco` → `hora_saida`
- A próxima marcação é derivada dos campos nulos do registro (não é possível pular etapa)
- **Sábado:** apenas `hora_entrada` + `hora_saida`
- **Domingo:** zero registros → 400

### RN-02: Um Registro por Usuário por Dia
- Índice único: `UNIQUE(usuario_id, data_registro)` (constraint `unq_usuario_data`)
- Segundo POST no mesmo dia → 400

### RN-03: Isolamento por Empresa — CRÍTICO
- Nenhum usuário de empresa A pode ver dados de empresa B
- `empresaId` injetado pelo middleware em TODAS as queries
- Super Admin é a única exceção (acesso global, empresaId=null)
- **Exceções:** reset de senha não valida empresa (BUG-005); pedagógico rejeita super admin (RN-16)

### RN-04: Timezone por Empresa
- Cada empresa usa `ConfiguracaoEmpresa.fusoHorario`; o padrão é `America/Sao_Paulo` (GMT-3)
- Horário do servidor é confiável, não do cliente
- Relógio no dashboard reflete BRT

### RN-05: Auditoria Imutável
- Toda edição cria entrada em `tb_historico_edicoes`
- Snapshot completo antes + depois (JSON)
- Justificativa mínima: 10 caracteres (requisito legal CLT/LGPD)

### RN-06: Soft Delete vs Hard Delete
- **Usuários:** soft (`deletedAt` + `ativo=false`)
- **Empresas:** soft padrão (`ativo=false`), hard via `/permanente` (cascade total com DUPLA confirmação)
- **Turmas:** soft (`ativo=false` + `dataRemocao`)

### RN-07: Sessão JWT absoluta (SEM rotação)
- A sessão absoluta expira em 10 minutos a partir de `loginAt`; o limite é validado no backend e no frontend
- Access Token: 10 min; a sessão absoluta é ancorada em `loginAt` e não desliza com refresh
- Refresh Token: persistido em `tb_sessoes` (tokenType='refresh'), revogado no logout
- 401 → interceptor Axios faz refresh (gera novo access token) → se falhar → logout automático
- ⚠️ **Não há rotação:** o refresh token não é trocado a cada uso e continua válido até expirar; reuso do mesmo refresh (replay) é aceito enquanto a sessão estiver ativa (ver BUG-004)

### RN-17: Usuário Inabilitado — Somente Leitura
- `inhabilitado=true` bloqueia todas as operações de escrita por `exigirHabilitado`
- Leituras e exportações de ponto permanecem disponíveis
- O diário do professor pode ser consultado, mas não alterado

### RN-18: Diário e Ciclo de Vida de Turmas
- O papel `professor` é derivado exclusivamente em claim JWT e não é persistido como enum de usuário
- Criar uma turma inicializa uma linha `tb_turma_aulas` por aula do curso
- Fechar turma exige justificativa e não permite reabertura direta
- Reiniciar ciclo só é permitido quando não há aulas concluídas; o progresso é resetado de forma idempotente
- Alterações do diário em lote são validadas integralmente antes de qualquer escrita

### RN-08: Branding Dinâmico
- Admin/colaborador → cor primária + logo da empresa (Layer 3)
- Super Admin → sempre #1e4fd6 independente da empresa (Layer 1)
- Login → sempre neutro BatePontosApp (Layer 2)

### RN-09: Trocar Senha no Primeiro Acesso
- Criado pelo admin → `trocarSenha=true`
- DEVE ir para `/trocar-senha` antes do dashboard
- Protegido no AuthContext (login) + ProtectedRoute (navegação)
- Após trocar → `trocarSenha=false`

### RN-10: Cargos Protegidos
- `isProtegido=true` → não edita, não exclui (403 ForbiddenError)
- Tentativa → 403

### RN-11: Admin Não Edita Nome da Empresa
- `PATCH /api/admin/empresa` rejeita `nome` se não for super_admin (403)
- Super admin também é rejeitado em `/api/admin/empresa` (deve usar `/api/super/empresas/:id`)

### RN-12: Empresa_id Nullable para Super Admin
- `empresa_id = NULL` em `tb_usuarios` para super_admin
- `empresaId = null` no JWT = acesso irrestrito nos controllers de admin/relatórios
- RLS trata via `fn_usuario_eh_super_admin()` = bypass

### RN-13: Cálculo de Status do Ponto
- `calcularTotaisERegistro(registro, dow)` recalcula:
  - `status`: `verde` | `amarelo` | `vermelho` | `incompleto`
  - `totalTrabalhado`: minutos trabalhados no dia (HH:mm)
  - `tempoAlmoco`: minutos de almoço (HH:mm)
- **Regras de status (seg–sex):** 4/4 marcações → `verde`; 3/4 → `amarelo`; 1–2 → `vermelho`; 0 → `incompleto`
- **Sábado:** entrada+saída → `verde`; caso contrário `incompleto`
- **Domingo:** sempre `incompleto`
- Recalculado em: marcarPonto, editarPonto, obterEspelho

### RN-14: Preencher Faltantes
- Apenas meses PASSADOS (mês atual e futuro → 400)
- Admin pode preencher faltantes de colaboradores da empresa
- Exclui domingos; cria registros com status `incompleto` para dias sem marcação

### RN-15: Restrição de Assinatura (parcial)
- Middleware `exigirAssinaturaAtiva`: permite `active`, `past_due` e `trialing` válido; bloqueia `canceled`, `incomplete*`, `unpaid` e trial expirado
- **Aplicado apenas nas rotas `/api/stripe/*`** — ponto/admin não são bloqueados no backend (BUG-007)
- Frontend: ProtectedRoute redireciona admin sem assinatura válida para `/admin/assinatura`

### RN-16: Módulo Pedagógico Restrito a Admin de Empresa
- Todos os controllers pedagógicos usam `getEmpresaId(req)` que lança 403 para super_admin ("Super admin não tem empresa associada")
- Na prática, o módulo pedagógico só é utilizável por `administrador` de empresa

---

## 9. API — Endpoints Completos

> Base URL: `/api`. Todas as rotas exigem `Authorization: Bearer <accessToken>` exceto as marcadas como Público.

### 9.1 Autenticação

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| POST | `/api/auth/login` | Público | — | Login com email+senha (rate limit 10/15min/IP) |
| POST | `/api/auth/logout` | Token | todos | Invalida refresh token (sessão isActive=false) |
| POST | `/api/auth/refresh` | — | — | Renova access token (body: refreshToken) |
| PATCH | `/api/auth/password` | Token | todos | Troca a própria senha |
| PATCH | `/api/auth/profile` | Token | todos habilitados | Atualiza o próprio perfil, incluindo telefone |
| POST | `/api/auth/admin/reset-password/:userId` | Token | admin, super_admin | Admin reseta senha de usuário (trocarSenha=true) |

### 9.2 Ponto

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| POST | `/api/ponto/marcar` | Token | todos | Próxima marcação sequencial (BRT) |
| POST | `/api/ponto/adicionar-dia` | Token | todos | Dia faltante do mês atual (não futuro, exceto domingo) |
| GET | `/api/ponto/hoje` | Token | todos | Registro de hoje |
| GET | `/api/ponto/espelho?mes=&ano=` | Token | todos | Espelho mensal (status recalculado) |
| GET | `/api/ponto/exportar?mes=&ano=` | Token | todos | JSON do espelho |
| GET | `/api/ponto/exportar-excel?mes=&ano=` | Token | todos | Download .xlsx (template Folha Bate Pontos) |
| PATCH | `/api/ponto/editar/:id` | Token | owner/admin | Editar com auditoria (justificativa ≥ 10 chars) |

### 9.3 Admin (Empresa) — Usuários e Relatórios

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| GET | `/api/admin/relatorio/geral?mes=&ano=` | Token | admin, super_admin | Resumo mensal da empresa (só colaboradores) |
| GET | `/api/admin/relatorio/detalhado?userId=&mes=&ano=` | Token | admin, super_admin | Detalhe colaborador + histórico |
| GET | `/api/admin/relatorio/exportar-excel?userId=&mes=&ano=` | Token | admin, super_admin | Excel do colaborador |
| POST | `/api/admin/relatorio/preencher-faltantes` | Token | admin, super_admin | Criar dias faltantes (meses passados) |
| GET | `/api/admin/usuarios` | Token | admin, super_admin | Listar usuários da empresa |
| POST | `/api/admin/usuarios` | Token | admin, super_admin | Criar usuário (trocarSenha=true) |
| PATCH | `/api/admin/usuarios/:id` | Token | admin, super_admin | Editar usuário (nome, email, tipo, ativo) |
| DELETE | `/api/admin/usuarios/:id` | Token | admin, super_admin | Desativar (soft) |
| GET | `/api/admin/empresa` | Token | admin | Ver config da empresa (super admin → 403) |
| PATCH | `/api/admin/empresa` | Token | admin | Atualizar config (logo, cor, carga, almoço) |

### 9.4 Pedagógico (admin de empresa apenas — super admin recebe 403)

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| GET | `/api/admin/cursos` | Token | admin | Listar cursos da empresa |
| POST | `/api/admin/cursos` | Token | admin | Criar curso |
| GET | `/api/admin/cursos/:id` | Token | admin | Detalhe curso (aulas + turmas) |
| PATCH | `/api/admin/cursos/:id` | Token | admin | Editar curso (inclui ativo) |
| DELETE | `/api/admin/cursos/:id` | Token | admin | Desativar curso |
| GET | `/api/admin/cursos/:cursoId/aulas` | Token | admin | Listar aulas do curso |
| POST | `/api/admin/cursos/:cursoId/aulas` | Token | admin | Criar aula |
| PATCH | `/api/admin/aulas/:id` | Token | admin | Editar aula |
| DELETE | `/api/admin/aulas/:id` | Token | admin | Remover aula (hard delete) |
| GET | `/api/admin/turmas` | Token | admin | Listar turmas |
| POST | `/api/admin/turmas` | Token | admin | Criar turma (valida curso+professor da empresa) |
| GET | `/api/admin/turmas/:id` | Token | admin | Detalhe turma (com aulas) |
| PATCH | `/api/admin/turmas/:id` | Token | admin | Editar turma |
| DELETE | `/api/admin/turmas/:id` | Token | admin | Desativar turma (soft, dataRemocao) |
| GET | `/api/admin/cargos` | Token | admin | Listar cargos (com nº de funcionários) |
| POST | `/api/admin/cargos` | Token | admin | Criar cargo |
| PATCH | `/api/admin/cargos/:id` | Token | admin | Editar cargo (protegido → 403) |
| DELETE | `/api/admin/cargos/:id` | Token | admin | Excluir cargo (protegido → 403) |
| GET | `/api/admin/professores` | Token | admin | Listar candidatos a professor da empresa |
| POST | `/api/admin/professores/:funcionarioId/cursos/:cursoId` | Token | admin | Atribuir professor ao curso |
| DELETE | `/api/admin/professores/:funcionarioId/cursos/:cursoId` | Token | admin | Remover professor do curso |
| GET | `/api/admin/funcionarios/:funcionarioId/cargos` | Token | admin | Listar cargos do funcionário |
| POST | `/api/admin/funcionarios/:funcionarioId/cargos/:cargoId` | Token | admin | Atribuir cargo ao funcionário |
| DELETE | `/api/admin/funcionarios/:funcionarioId/cargos/:cargoId` | Token | admin | Remover cargo do funcionário |

### 9.5 Professor — Diário

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| GET | `/api/professor/turmas` | Token | professor | Listar turmas abertas atribuídas ao professor |
| GET | `/api/professor/turmas/:id` | Token | professor | Obter diário e progresso das aulas |
| PUT | `/api/professor/turmas/:id/aulas/batch` | Token | professor habilitado | Atualizar várias aulas atomicamente |
| PUT | `/api/professor/turmas/:id/aulas/:aulaId` | Token | professor habilitado | Atualizar uma aula |

### 9.6 Super Admin (Gestão Global)

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| GET | `/api/super/empresas?ativo=` | Token | super_admin | Listar empresas (com contadores) |
| POST | `/api/super/empresas` | Token | super_admin | Criar empresa + admin (transação atômica) |
| GET | `/api/super/empresas/financiero?page=&limit=&status=&trialEndFrom=&trialEndTo=&periodEndFrom=&periodEndTo=` | Token | super_admin | Tabela financeira paginada |
| GET | `/api/super/empresas/financiero/export` | Token | super_admin | Exportar CSV do relatório financeiro |
| GET | `/api/super/empresas/financiero/metrics` | Token | super_admin | Métricas agregadas (MRR, churn, trials, breakdown) |
| GET | `/api/super/empresas/financiero/:id/timeline` | Token | super_admin | Timeline de eventos Stripe da empresa |
| GET | `/api/super/empresas/:id` | Token | super_admin | Detalhe da empresa (config + admins) |
| PATCH | `/api/super/empresas/:id` | Token | super_admin | Atualizar dados (nome, slug, ativo) |
| DELETE | `/api/super/empresas/:id` | Token | super_admin | Desativar (soft) |
| DELETE | `/api/super/empresas/:id/permanente` | Token | super_admin | Excluir permanente (cascade) |
| GET | `/api/super/empresas/:id/admins` | Token | super_admin | Listar admins da empresa |
| POST | `/api/super/empresas/:id/admins` | Token | super_admin | Criar admin na empresa |
| PATCH | `/api/super/empresas/:id/admins/:userId` | Token | super_admin | Editar admin (nome, email, ativo) |
| DELETE | `/api/super/empresas/:id/admins/:userId` | Token | super_admin | Desativar admin (soft) |

> **Nota (ordem de rotas):** as rotas estáticas `/empresas/financiero*` são registradas **antes** das rotas dinâmicas `/empresas/:id` — correção aplicada para impedir que `:id` capturasse o segmento `financiero`.

### 9.7 Stripe

| Método | Endpoint | Auth | Roles | Descrição |
|---|---|---|---|---|
| POST | `/api/stripe/checkout` | Token | admin | Cria sessão de Checkout (subscription, `{ plan: 'monthly' | 'annual' }`, `STRIPE_MONTHLY_PRICE_ID`/`STRIPE_ANNUAL_PRICE_ID`, trial de 30 dias) |
| GET | `/api/stripe/portal` | Token | admin | Cria sessão do Customer Portal Stripe |
| GET | `/api/stripe/status` | Token | admin, super_admin | Status da assinatura (super admin: `?empresaId=`) |
| PATCH | `/api/stripe/cancel` | Token | admin | Cancelar (`cancelAtPeriodEnd=true`) ou reativar (`false`) |
| POST | `/api/stripe/webhook` | Público | — | Webhook Stripe (raw body, idempotente) |
| POST | `/api/stripe/public/solicitar-assinatura` | Público | — | Auto-signup (implementação alternativa em stripe.controller) |

### 9.8 Públicas e Especiais

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| POST | `/api/public/solicitar-assinatura` | Público | Auto-signup: cria empresa + admin + trial (usado pelo frontend) |
| GET | `/api/empresa/config?slug=` | Público | Branding público (por slug, empresaId do token ou 1ª ativa) |
| GET | `/health` | Público | Health check: `{ status: "ok", timestamp, env }` |

### 9.9 Formato de Respostas

**Sucesso:**
```json
{ "sucesso": true, "dados": { ... } }
```

**Erro:**
```json
{
  "sucesso": false,
  "codigo": "VALIDATION_ERROR | NOT_FOUND | UNAUTHORIZED | FORBIDDEN | CONFLICT | INTERNAL_ERROR | RATE_LIMIT | SUBSCRIPTION_REQUIRED",
  "mensagem": "Descrição do erro em português.",
  "detalhes": {} // Apenas para VALIDATION_ERROR (Zod)
}
```

---

## 10. Modelo de Dados

### 10.1 Principais Entidades

| Tabela | Descrição | Chave |
|---|---|---|
| `tb_empresas` | Empresas cadastradas (multi-tenancy) | `id` UUID; `slug` único; `stripe_customer_id` único; `trial_ends_at` |
| `tb_configuracoes_empresa` | Config (carga horária, almoço, fuso) | `empresa_id` FK único (1:1) |
| `tb_usuarios` | Todos os usuários (super_admin, admin, colaborador) | `id` UUID; `email` único; `cpf` único; `telefone`; `inhabilitado`; `empresa_id` FK (nullable) |
| `tb_registros_ponto` | Registros diários de ponto | `id` UUID; `UNIQUE(usuario_id, data_registro)`; `faltou`, `feriado`, `editado` |
| `tb_historico_edicoes` | Auditoria de edições | `id` UUID; `ponto_id` FK; snapshots JSON |
| `tb_sessoes` | Refresh tokens (persistidos, sem rotação) | `id` UUID; `token` único; `is_active` |
| `tb_cursos` | Cursos (módulo pedagógico) | `id` **Int** autoincrement; `empresa_id` FK |
| `tb_aulas` | Aulas vinculadas a cursos | `id` Int; `curso_id` FK; `numero` |
| `tb_turmas` | Turmas (curso + professor + horário) | `id` Int; `empresa_id` FK; `professor_id` FK |
| `tb_cargos` | Cargos (isProtegido) | `id` Int; `empresa_id` FK |
| `tb_funcionario_cargos` | Atribuição cargo ↔ funcionário | `id` Int; `ativo`, `data_remocao`, `atribuido_por` |
| `tb_professor_cursos` | Atribuição professor ↔ curso | `id` Int; `ativo` |
| `tb_turma_aulas` | Progresso das aulas por turma e professor | `id` Int; unique `(empresa_id, turma_id, aula_id)`; `concluida`, `data_realizacao` |
| `tb_assinaturas` | Assinaturas Stripe | `id` UUID; `empresa_id` único; `stripe_subscription_id` único |
| `tb_stripe_events` | Log de webhooks Stripe (idempotência) | `id` UUID; `stripe_event_id` único; payload JSON |

### 10.2 Relacionamentos Chave

```mermaid
erDiagram
    tb_empresas ||--o{ tb_usuarios : "empresa"
    tb_empresas ||--o{ tb_cursos : "empresa"
    tb_empresas ||--o{ tb_turmas : "empresa"
    tb_empresas ||--o{ tb_cargos : "empresa"
    tb_empresas ||--o{ tb_funcionario_cargos : "empresa"
    tb_empresas ||--o{ tb_professor_cursos : "empresa"
    tb_empresas ||--o{ tb_turma_aulas : "empresa"
    tb_empresas ||--|| tb_configuracoes_empresa : "config"
    tb_empresas ||--o{ tb_assinaturas : "assinatura"
    tb_usuarios ||--o{ tb_registros_ponto : "registros"
    tb_usuarios ||--o{ tb_sessoes : "sessoes"
    tb_registros_ponto ||--o{ tb_historico_edicoes : "edicoes"
    tb_cursos ||--o{ tb_aulas : "aulas"
    tb_cursos ||--o{ tb_turmas : "turmas"
    tb_cursos ||--o{ tb_professor_cursos : "professores"
    tb_cargos ||--o{ tb_funcionario_cargos : "funcionarios"
    tb_turmas ||--o{ tb_turma_aulas : "aulas marcadas"
    tb_aulas ||--o{ tb_turma_aulas : "turmas"
```

### 10.3 Índices Únicos (conforme schema.prisma)

```sql
UNIQUE(usuario_id, data_registro)        -- Um ponto por dia (unq_usuario_data)
UNIQUE(email)                            -- Email único (inclusive soft-deleted)
UNIQUE(cpf)                              -- CPF único (inclusive soft-deleted)
UNIQUE(slug)                             -- Slug de empresa único
UNIQUE(stripe_customer_id)               -- Cliente Stripe por empresa
UNIQUE(stripe_subscription_id)           -- Assinatura Stripe (nullable)
UNIQUE(empresa_id)                       -- 1 assinatura por empresa
UNIQUE(token)                            -- Refresh token único
UNIQUE(stripe_event_id)                  -- Idempotência de webhook
```

> **Nota:** email e CPF usam constraints únicas simples (não parciais). Usuários soft-deleted mantêm email/CPF ocupados.

---

## 11. Segurança

### 11.1 Autenticação e Autorização

| Cenário | Resultado |
|---|---|
| Rota protegida sem token | 401 Unauthorized |
| Rota admin com token de colaborador | 403 Forbidden |
| Rota super_admin com token de admin | 403 Forbidden |
| Sessão absoluta expirada (10 min) | 401 → refresh automático não estende a sessão; exige novo login |
| Refresh expirado/sessão inativa | 401 → logout automático → /login |
| Dados de outra empresa | 403 ou resultado vazio |
| Admin empresa acessa /api/super/* | 403 Forbidden |
| Super admin acessa /api/admin/empresa ou pedagógico | 403 (sem empresa associada) |
| Admin sem assinatura válida | Frontend redireciona p/ /admin/assinatura; backend **não** bloqueia (BUG-007) |

### 11.2 Rate Limiting

| Limite | Configuração |
|---|---|
| Global | 200 req / 15 min / IP (keyGenerator considera `cf-connecting-ip`/`x-forwarded-for`) |
| Login | 10 tentativas / 15 min / IP |

### 11.3 Headers de Segurança

Backend (helmet default) + Netlify headers no frontend:
```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Strict-Transport-Security (helmet)
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### 11.4 Defesa em Profundidade

```
Cliente HTTP → Express (helmet + cors + rate-limit + raw body p/ webhook)
    ↓
Middlewares (autenticar → exigirAdmin/exigirSuperAdmin)
    ↓ JWT com empresa_id
Controllers (filtro por empresa_id no Prisma where)
    ↓
PostgreSQL RLS (safety net — migrations rls_empresa_policies / update_rls_functions)
    ↓ fn_usuario_empresa_id() + fn_usuario_eh_super_admin()
```

### 11.5 Middleware: Cadeia de Autorização

```typescript
// autenticar(req, res, next) — extrai JWT, seta req.usuario
// exigirAdmin(req, res, next) — permite admin + super_admin
// exigirSuperAdmin(req, res, next) — permite APENAS super_admin
// exigirAssinaturaAtiva(req, res, next) — aplicado apenas em /api/stripe/*
```

### 11.6 Políticas de Senha

- Mínimo 8 caracteres
- Pelo menos 1 letra maiúscula
- Pelo menos 1 número
- Bcrypt cost 12
- `senhaHash` NUNCA em respostas da API

---

## 12. Pagamentos (Stripe)

### 12.1 Fluxo de Assinatura

1. **1º mês grátis (trial de 30 dias):**
   - Auto-signup (`/api/public/solicitar-assinatura`): cria `tb_assinaturas` com `status=trialing` e `trialEndsAt=+30 dias` imediatamente
   - Empresa criada por Super Admin: sem assinatura até o 1º acesso a `/stripe/checkout` ou `/stripe/status` — `getOrCreateAssinatura()` cria `trialing` com `trialEndsAt = criadoEm + 30 dias`
   - Checkout: `subscription_data.trial_period_days = 30` — o Stripe não cobra o primeiro mês (trial aplicado uma única vez na primeira assinatura do cliente)
2. Admin vê status em `/admin/assinatura` (GET `/api/stripe/status`):
   - **trialing:** badge âmbar + dias restantes
   - **active:** badge verde
   - **past_due:** badge vermelho + alerta
   - **canceled:** badge cinza (acesso mantido até fim do período)
   - **incomplete / incomplete_expired / unpaid:** pendências de pagamento
   - **none:** sem assinatura
3. Ações do admin:
   - **Assinar:** `POST /api/stripe/checkout` com `{ plan: 'monthly' | 'annual' }` → sessão Stripe Checkout (`mode=subscription`, price ID do plano selecionado via `STRIPE_MONTHLY_PRICE_ID`/`STRIPE_ANNUAL_PRICE_ID`, `allow_promotion_codes`, billing address obrigatório) → redirect para sucesso/cancelamento em `/admin/assinatura`
   - **Cancelar:** `PATCH /api/stripe/cancel { cancelAtPeriodEnd: true }` (fim do período atual — acesso mantido até lá)
   - **Reativar:** `PATCH /api/stripe/cancel { cancelAtPeriodEnd: false }` — remove o cancelamento agendado (não existe endpoint `/reactivate`)
   - **Portal Stripe:** `GET /api/stripe/portal` ✅ (frontend usa GET — BUG-002 resolvido)
4. **Planos:** mensal **R$ 450,00/mês** ou anual **R$ 5.100,00/ano** (equivale a R$ 425/mês). Valor mensal também usado no cálculo de MRR e no CSV.

### 12.2 Webhooks Stripe

Eventos tratados (`handleStripeEvent`), com log em `tb_stripe_events` e idempotência (evento duplicado → ignorado):

| Evento | Ação |
|---|---|
| `checkout.session.completed` | Assinatura → `active`, períodos atualizados, `empresa.trialEndsAt=null` |
| `invoice.payment_succeeded` | Assinatura → `active`, períodos atualizados |
| `invoice.payment_failed` | Assinatura → `past_due` |
| `customer.subscription.updated` | Status mapeado (trialing/active/past_due/canceled/incomplete/incomplete_expired/unpaid) + períodos |
| `customer.subscription.deleted` | Assinatura → `canceled`, `stripeSubscriptionId=null` |
| `customer.subscription.trial_will_end` | Recebido, mas sem ação (sem notificação) |

### 12.3 Dashboard Financeiro (Super Admin)

**Métricas (`GET /api/super/empresas/financiero/metrics`):**
- MRR: assinaturas ativas × R$ 450,00 (plano mensal; anual equivale a R$ 425/mês)
- Churn rate: canceladas no mês / (ativas + canceladas no mês) × 100 (aproximação)
- Trials ativos (trialing com trialEndsAt > now)
- Trials expirados sem pagamento (trialing com trialEndsAt < now)
- Trials terminando em 7 dias
- Assinaturas past_due, canceladas no mês, mês anterior
- Breakdown por status + total de empresas

**Tabela (`GET /api/super/empresas/financiero`):** paginação (page/limit), filtro por status e janelas de trial/period end; campos: admin, status, trialEndsAt, currentPeriod, cancelAtPeriodEnd, daysRemaining, links Stripe (billing portal e dashboard).

**Timeline (`GET /api/super/empresas/financiero/:id/timeline`):** últimos 50 eventos de `tb_stripe_events` da empresa com descrição amigável.

**Export CSV (`GET /api/super/empresas/financiero/export`):** relatório com os mesmos filtros; coluna `amount_paid_brl` fixa em 450,00 (valor do plano mensal).

> **Estado atual em produção (2026-08-15):** endpoint financeiro retorna 200 e as métricas carregam; há **0 assinaturas ativas** — nenhuma empresa concluiu o checkout.

---

## 13. Módulo Pedagógico

> **Acesso:** exclusivo de `administrador` de empresa (super_admin recebe 403 — ver RN-16).

### 13.1 Cursos

- CRUD completo por empresa (id Int, `ativo`, `descricao`)
- Cada curso contém N aulas (ordenadas por `numero`)
- Aulas: título, número, descrição (sem campo conteúdo)
- Isolamento completo por empresa

### 13.2 Turmas

- CRUD completo por empresa (desativação soft com `dataRemocao`)
- Campos: nome, curso (FK), professor (FK para usuário), dia da semana (0=Dom a 6=Sáb), horário início (HH:mm), horário fim (opcional)
- Selects de curso e professor filtrados pela empresa
- Detalhe da turma inclui aulas vinculadas (`tb_turma_aulas`)

### 13.3 Cargos

- CRUD completo por empresa
- Cargos protegidos (`isProtegido=true`) não podem ser editados nem excluídos (403)

### 13.4 Professores e Cargos de Funcionários

- **Professores:** qualquer usuário ativo da empresa (colaborador ou admin) pode ser atribuído a cursos (`tb_professor_cursos`); reatribuição reativa registro inativo
- **Cargos de funcionários:** atribuição cargo ↔ funcionário com auditoria (`atribuido_por`/`removido_por`/`data_remocao` em `tb_funcionario_cargos`)

### 13.5 Diário do Professor e Ciclo de Vida

- O frontend expõe `/professor` e `/professor/turmas/:id` exclusivamente para o papel derivado `professor`.
- O professor consulta suas turmas abertas e o progresso das aulas vinculadas.
- O progresso pode ser alterado individualmente ou em lote; o lote é validado antes de persistir.
- Usuário inabilitado permanece em modo somente leitura; turma fechada também bloqueia alterações.
- O administrador habilitado pode fechar turma com justificativa ou reiniciar um ciclo sem aulas concluídas.

### 13.6 Integração com Ponto

- Professores (colaboradores com cargo vinculado) marcam ponto normalmente
- Turmas e cursos são dados complementares para relatórios administrativos
- ✅ `tb_turma_aulas` é atualizado pelo diário do professor, com `concluida` e `dataRealizacao`.
- ⏳ Futuro: relatório de horas por curso/turma

---

## 14. Funcionalidades Planejadas (Próximas Versões)

### 14.1 Curto Prazo

| Funcionalidade | Prioridade | Status | Descrição |
|---|---|---|---|
| Tolerância configurável entrada/saída | Alta | ⏳ | Minutos de tolerância antes de considerar atraso |
| Intervalo mínimo de almoço | Alta | ⏳ | Tempo mínimo entre saída_almoco e retorno_almoco (hoje só há máximo) |
| Envio de e-mail transacional | Alta | ⏳ | Necessário para o auto-signup entregar a senha (BUG-006) |
| Gating de assinatura no backend | Alta | ⏳ | Aplicar `exigirAssinaturaAtiva` em /api/ponto e /api/admin (BUG-007) |
| Notificações por email/WhatsApp | Média | ⏳ | Lembrete de marcar ponto, alerta de inconsistência |
| Relatório de horas por curso/turma | Média | ⏳ | Integração módulo pedagógico + ponto |
| Notificações via Evolution API | Média | ⏳ | Integração com WhatsApp Business |
| Endpoints de turma-aula | Média | ✅ | Diário do professor implementado; relatório de horas ainda é futuro |

### 14.2 Médio Prazo

| Funcionalidade | Prioridade | Status | Descrição |
|---|---|---|---|
| Upload de logo para storage externo (S3/Cloudinary) | Média | ⏳ | Em vez de base64/URL no banco |
| CI/CD GitHub Actions completo | Média | ⏳ | `.github/workflows/` inexistente |
| Testes de integração API | Média | ✅ Parcial | Suíte Jest/Supertest implementada; cobertura adicional continua planejada |
| Testes E2E (Playwright) | Média | ⏳ | Testes de interface completos |
| Relatórios avançados com gráficos | Baixa | ⏳ | Dashboard com gráficos de horas, atrasos, etc. |
| Exportar relatórios em PDF | Baixa | ⏳ | Espelho de ponto em PDF |

### 14.3 Longo Prazo

| Funcionalidade | Prioridade | Status | Descrição |
|---|---|---|---|
| Multi-tenant auto-provisioning completo (signup com senha definida pelo usuário) | Baixa | ⏳ | Hoje o auto-signup gera senha aleatória não entregue |
| Landing pages personalizadas por empresa | Baixa | ⏳ | Página de login com branding se passar slug |
| Editor de CSS avançado para tema | Baixa | ⏳ | Customização visual completa |
| Aplicativo mobile (React Native) | Baixa | ⏳ | Marcação de ponto pelo celular |
| Geofencing (marcação por localização) | Baixa | ⏳ | Validar presença física |
| Biometria (digital/facial) | Baixa | ⏳ | Autenticação biométrica |
| Ponto por QR Code | Baixa | ⏳ | Marcação via leitura de QR Code |

---

## 15. Edge Cases

### 15.1 Ponto

| Cenário | Esperado |
|---|---|
| Marcar às 23:59 e às 00:01 | Registros em dias diferentes (BRT, servidor confiável) |
| Marcar em fuso diferente | Servidor usa BRT (confiável) |
| Marcar em domingo | 400 — proibido |
| Tentar marcar após dia completo | 400 — "Todas as marcações do dia já foram registradas." |
| Editar zerando (null) hora de entrada | Permite (limpa a marcação) |
| Editar com horários fora de ordem | 400 — validação de coerência |
| Preencher faltantes mês atual | 400 — apenas meses passados |
| Preencher faltantes mês futuro | 400 — apenas meses passados |
| Adicionar dia já existente | 400 — já existe |
| Adicionar domingo | 400 — proibido |
| Adicionar dia mês passado | 400 — apenas mês atual |
| Adicionar data futura | 400 — não é possível adicionar datas futuras |

### 15.2 Upload de Logo

| Cenário | Esperado |
|---|---|
| Logo muito grande | Erro (backend: max 5MB; validação frontend também) |
| Formato inválido | Erro de formato |
| URL quebrada | Imagem não carrega, sem crash (fallback para inicial do nome) |
| Sem logo | Inicial do nome como fallback (avatar) |

### 15.3 Multi-tenancy

| Cenário | Esperado |
|---|---|
| Admin Empresa A ver dados da Empresa B | 403 ou lista vazia |
| Colaborador acessar /api/admin/usuarios | 403 Forbidden |
| Super Admin ver dados de qualquer empresa | Acesso total (relatórios/usuários) |
| Super admin acessar /api/admin/empresa | 403 — deve usar /api/super/empresas/:id |
| Super admin acessar /api/admin/cursos | 403 — sem empresa associada (RN-16) |
| Admin reseta senha de usuário de outra empresa | ⚠️ Aceito (sem scope de empresa — BUG-005) |

### 15.4 Sessões e Tokens

| Cenário | Esperado |
|---|---|
| Mesmo usuário em 2 dispositivos | Ambas sessões válidas |
| Logout em 1 dispositivo | Token daquele revogado (isActive=false) |
| Refresh token usado 2x (replay) | ⚠️ Segundo uso ACEITO (sem rotação — BUG-004) |
| Access token expirado | Interceptor Axios renova automaticamente |
| Ambos tokens expirados | Logout automático → /login |
| TrocarSenha=true + refresh token | Redireciona para /trocar-senha |

### 15.5 Tematização

| Cenário | Esperado |
|---|---|
| Login após logout de empresa com cor azul | Tema volta a #1e4fd6 (sem resíduo) |
| Navegar para /login enquanto logado | Tema reseta para neutro (Layer 2) |
| Super admin logado, admin abre outro login | Temas independentes (cada sessão) |
| applyPalette() falha | Fallback para #1e4fd6 |
| Empresa sem corPrimaria | Usa #1e4fd6 default |

### 15.6 Validações de Campos

| Campo | Casos |
|---|---|
| CPF | 10 dígitos, 12 dígitos, letras, duplicado, dígitos verificadores inválidos |
| Email | Formato inválido, duplicado, sem @ |
| Slug | Caracteres especiais, espaços, duplicado |
| Justificativa | 9 chars (< min), 10 chars (= min), vazia |
| Cor primária | Hex inválido (#GGGGGG), formato errado |
| Carga horária | < 2h, > 10h, não múltiplo de 30 (UI); backend aceita inteiro ≥ 1 |

---

## 16. Bugs Conhecidos e Limitações

### 16.1 Bugs Resolvidos

| ID | Severidade | Descrição | Correção |
|---|---|---|---|
| QA-001 | Média | Login sem validação min 6 chars no frontend | Schema Zod atualizado |
| QA-002 | Alta | trocarSenha não redirecionava antes do dashboard | AuthContext + ProtectedRoute guards |
| QA-004 | Média | KPIs do dashboard admin com contagens incorretas | Queries separadas por tipo de usuário |
| QA-005 | Média | Branding não aplicado no login/logout | resetPalette + forceBatePontosDefaults |
| QA-006 | Alta | Status de sábado não calculado corretamente | calcularTotaisERegistro implementado |
| BUG-001 | Média | CPF sem validação de dígitos verificadores | Validator frontend + backend (Zod refine) |
| QA-003 | Baixa | Erros de formulário não limpos após correção | onChange validation mode |
| FIX-001 | Alta | Dashboard financeiro quebrado: rota `/empresas/:id` capturava `/financiero` | Rotas estáticas `/empresas/financiero*` registradas antes das dinâmicas (`superadmin.routes.ts`) |

### 16.2 Bugs Conhecidos (Abertos)

| ID | Severidade | Descrição | Impacto |
|---|---|---|---|
| BUG-002 | Média | ~~Frontend chama `POST /api/stripe/portal`, backend define apenas `GET /api/stripe/portal`~~ ✅ **Resolvido (2026-08-17):** frontend usa `GET /api/stripe/portal` | Botão "Portal" retornava 404 — portal Stripe inacessível pela UI |
| BUG-003 | Média | Frontend financeiro envia `date_from/date_to/search/sort_by/sort_dir`; backend espera `trialEndFrom/trialEndTo/periodEndFrom/periodEndTo` e ignora search/sort | Filtros de data, busca e ordenação não funcionam no dashboard financeiro |
| BUG-004 | Média | Refresh token sem rotação: reuso do mesmo token é aceito enquanto a sessão estiver ativa | Replay de refresh token não é detectado |
| BUG-005 | Alta | `resetarSenha` não valida que o usuário pertence à empresa do admin | Admin pode resetar senha de usuário de outra empresa (se souber o UUID) |
| BUG-006 | Alta | Auto-signup cria admin com senha aleatória sem envio de e-mail (sem serviço de e-mail no projeto) | Usuário não consegue logar; precisa de reset manual pelo Super Admin |
| BUG-007 | Média | `exigirAssinaturaAtiva` só é aplicado em `/api/stripe/*` | Endpoints de ponto/admin funcionam sem assinatura válida (gating só no frontend) |
| BUG-008 | Baixa | Login não verifica `empresa.ativo` | Usuário de empresa desativada consegue logar |
| BUG-009 | Média | Super admin sem acesso ao módulo pedagógico (403 no backend; rotas admin exclusivas de `administrador` no frontend) | Fluxo documentado como "todas" para super admin estava incorreto |
| BUG-010 | Baixa | `POST /api/admin/usuarios` de um super admin cria usuário sem `empresaId` (usa `req.usuario.empresaId` que é null) | Usuário órfão se super admin usar esse endpoint |

### 16.3 Limitações Conhecidas

| Funcionalidade | Status | Observação |
|---|---|---|
| Tolerância configurável entrada/saída | ⏳ Não implementada | Documentada na UI sem campos no banco |
| Intervalo mínimo de almoço | ⏳ Não implementada | Apenas tempo máximo |
| CI/CD GitHub Actions | ⏳ Pendente | `.github/workflows/` não existe |
| Testes de integração API | ✅ Parcial | Suíte Jest/Supertest implementada; cobertura ainda pode crescer |
| Testes E2E (Playwright) | ⏳ Planejado | Não implementado |
| RLS com Prisma queries | ⚠️ Limitado | Prisma usa connection pooling; session vars não persistem. RLS é safety net para SQL direto |
| Envio de e-mail | ⏳ Não implementado | Sem serviço de e-mail (nodemailer/Resend) no projeto |
| **Turma-aula (marcar aula concluída)** | ✅ Implementado | Diário do professor, atualização individual/lote, fechamento e reinício de ciclo |
| Assinatura ativa em produção | ⚠️ 0 assinaturas | Nenhuma empresa concluiu checkout até 2026-08-15 |

---

## 17. Glossário

| Termo | Definição |
|---|---|
| **Ponto** | Registro de horário de trabalho |
| **Espelho de Ponto** | Visão consolidada mensal dos registros |
| **Marcação** | Ato de registrar horário (entrada, almoço, retorno, saída) |
| **Multi-tenancy** | Múltiplas empresas no mesmo sistema com isolamento de dados |
| **Soft Delete** | Exclusão lógica — registro inativo, dados preservados |
| **Hard Delete** | Exclusão física — dados removidos permanentemente (cascade) |
| **Branding Dinâmico** | Cores e logo por empresa aplicados em runtime (3 camadas CSS) |
| **Layer 1/2/3** | Camadas de tematização: default azul / login neutro / empresa pós-auth |
| **Stitch** | Sistema de design light adotado no frontend (tokens canvas/surface/ink) |
| **Slug** | Identificador único URL-friendly (ex: `jumper-escola`) |
| **Access Token** | JWT usado para autenticar requisições dentro da sessão absoluta de 10 min |
| **Refresh Token** | Token persistido em tb_sessoes para renovar o access token (sem rotação; sessão absoluta de 10 min) |
| **Rotação de Token** | Cada uso do refresh gera novo par de tokens (replay protection) — **não implementado** |
| **Checkout Session** | Sessão de pagamento Stripe (modo subscription) criada via `/api/stripe/checkout` |
| **Customer Portal** | Portal Stripe para o cliente gerenciar cartão/faturas |
| **Auto-signup** | Fluxo público de criação de empresa em `/solicitar-assinatura` |
| **Financiero** | Bloco de rotas do dashboard financeiro (`/api/super/empresas/financiero*`) |
| **Timeline** | Histórico de eventos Stripe de uma empresa (tb_stripe_events) |
| **CLT** | Consolidação das Leis do Trabalho (legislação trabalhista BR) |
| **LGPD** | Lei Geral de Proteção de Dados (privacidade BR) |
| **Cargo Protegido** | Cargo que não pode ser editado nem excluído |
| **trocarSenha** | Flag que força troca de senha no próximo login |
| **BRT** | Brasilia Time — fuso horário padrão (GMT-3) |
| **MRR** | Monthly Recurring Revenue — receita recorrente mensal (ativas × R$ 450) |
| **Trial** | Período gratuito de 30 dias (1º mês grátis) para testar a plataforma |
| **Stripe** | Gateway de pagamento para assinaturas |
| **Prisma** | ORM usado para acesso ao PostgreSQL |
| **JWT** | JSON Web Token — autenticação stateless |
| **RLS** | Row-Level Security — segurança em nível de linha no PostgreSQL |
| **CRUD** | Create, Read, Update, Delete |
| **Rate Limit** | Limite de requisições por tempo por IP |
| **Cascade** | Ao remover registro pai, filhos são removidos automaticamente |
| **applyPalette()** | Função que aplica cores da empresa como CSS variables |
| **resetPalette()** | Função que remove CSS variables inline (volta ao default) |
| **Zod** | Biblioteca de validação de schemas (TypeScript-first) |
| **React Hook Form** | Biblioteca de formulários performáticos para React |
| **ExigirSuperAdmin** | Middleware que permite apenas super_admin |
| **ExigirAdmin** | Middleware que permite admin + super_admin |
| **ExigirAssinaturaAtiva** | Middleware de assinatura (aplicado apenas em /api/stripe/*) |

---

*Documento atualizado em 2026-08-17 (v2.2.0) a partir de auditoria do código-fonte atual: backend/src (routes, controllers, middlewares), backend/prisma/schema.prisma, frontend/src (App.tsx, páginas, serviços, theming), package.json, testes de ciclo de vida e histórico Git posterior à auditoria anterior. Contém as funcionalidades implementadas, parciais e planejadas, com status explícito.*
