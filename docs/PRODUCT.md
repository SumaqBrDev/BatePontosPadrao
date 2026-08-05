# PRODUCT.md — Bate Pontos Padrão

> **Sistema completo de controle de ponto eletrônico multi-empresa**  
> Versão: 1.0.0 | Atualizado em: 25/07/2026

---

## 🎯 Visão Geral do Produto

O **Bate Pontos Padrão** é uma plataforma full-stack SaaS de controle de jornada de trabalho, desenvolvida para escolas, empresas de médio/grande porte e escritórios de contabilidade que precisam de auditoria completa, relatórios gerenciais e conformidade com a legislação trabalhista brasileira.

**Público-alvo:**
- 🏫 **Escolas e instituições de ensino** — gestão de professores por turma, controle de carga horária pedagógica, módulo de cursos/aulas/turmas
- 🏢 **Empresas multi-filial** — isolamento por empresa, hierarquia de cargos, turnos flexíveis
- 📊 **Escritórios de contabilidade/DP** — espelho de ponto exportável, auditoria de edições, trilha de auditoria completa

**Stack:** React 19 + TypeScript + Vite 8 + Tailwind 4 (Frontend) • Node.js 20 + Express 4 + TypeScript + Prisma ORM (Backend) • PostgreSQL 15

---

## ✨ Funcionalidades Implementadas

### 1. 🔐 Autenticação & Segurança

| Funcionalidade | Detalhes |
|---|---|
| **JWT Dual Token** | Access token (15 min, em memória) + Refresh token (7 dias, armazenado em `tb_sessoes` com rotação automática) |
| **Hierarquia de Roles** | `super_admin` → `administrador` (por empresa) → `colaborador` |
| **Rate Limiting** | Global: 200 req/15min • Login: 10 tentativas/15min • IP real via `cf-connecting-ip` (Cloudflare) |
| **Segurança** | Helmet.js (CSP, HSTS, X-Frame-Options) • CORS com lista estática + regex Cloudflare • Bcrypt cost 12 • Trust proxy |
| **Proteção de Rotas** | Middleware chain: `autenticar → exigirAdmin/exigirSuperAdmin/exigirAssinaturaAtiva` |
| **Health Check** | `GET /health` — status, timestamp, ambiente |
| **Auditoria de Edições** | `tb_historico_edicoes` com snapshots JSON anterior/novo, IP do editor, justificativa |

### 2. 👥 Multi-tenancy & Hierarquia de Acesso

**Três níveis de acesso com isolamento completo:**

#### Super Admin (cross-empresa)
- Visualiza e gerencia TODAS as empresas
- Acessa `/api/super/*` (dashboard, empresas, admins, financeiro)
- Acessa `/api/admin/*` com bypass de empresa (vê dados de todas as empresas)
- **Sem vínculo com nenhuma empresa** — `empresaId = null` no JWT
- Tema neutro BatePontosApp no dashboard (sem logo/cores de empresa)

#### Administrador (por empresa)
- Gerencia apenas sua empresa (colaboradores, ponto, relatórios)
- Acessa `/api/admin/*` scoped por `empresaId`
- Pode editar branding (logo, cor), mas **NÃO** pode alterar nome ou slug da empresa
- Vê relatórios de ponto de toda a equipe

#### Colaborador (por empresa)
- Marca e consulta apenas seu próprio ponto
- Acessa dashboard pessoal + espelho mensal
- Pode adicionar dias faltantes do mês atual

**Regras de Negócio Multi-tenant:**
- Isolamento por `empresa_id` em TODAS as tabelas (tb_usuarios, tb_registros_ponto, etc.)
- RLS (Row Level Security) no PostgreSQL como defesa em profundidade
- Super admin bypassa filtros via `isSuperAdmin` checks nos controllers
- Queries Prisma usam `where: { empresaId }` — RLS é safety net para consultas SQL diretas

### 3. ⏰ Controle de Ponto (Core Business)

#### Fluxo de Marcação
| Tipo de Dia | Marcações | Regras |
|---|---|---|
| **Dia Útil (seg-sex)** | 4 marcações obrigatórias: Entrada → Saída Almoço → Retorno Almoço → Saída | Sequência forçada, não permite pular etapas |
| **Sábado** | 2 marcações: Entrada + Saída | Sem almoço |
| **Domingo** | ❌ Bloqueado | Não permite registro |
| **Feriado** | Opcional | Identificado no espelho |

#### Funcionalidades de Ponto
- ✅ **Status automático por dia**: `verde` (completo), `amarelo` (1 falta), `vermelho` (2+ faltas), `incompleto` (só entrada)
- ✅ **Adicionar Dia Faltante**: Colaborador pode incluir dias do mês atual (sem permitir marcações futuras)
- ✅ **Edição Manual com Auditoria**: Admin pode editar registros, cada edição gera snapshot anterior/novo + justificativa + IP
- ✅ **Preenchimento de Dias Faltantes**: Admin pode preencher dias da equipe em lote
- ✅ **Timezone fixo**: `America/Sao_Paulo` — horário do servidor é confiável (GMT-3)
- ✅ **Unique Index**: `(usuario_id, data_registro)` — uma única marcação por tipo/dia

### 4. 📊 Espelho de Ponto & Relatórios

| Relatório | Quem Acessa | Descrição |
|---|---|---|
| **Espelho Individual** | Colaborador | Visualização mensal com status por dia, total de horas, extras, faltas |
| **Espelho da Equipe** | Administrador | Visão gerencial filtrada por cargo, período, status |
| **Relatório Geral** | Administrador | Dashboard com cards de totais, horas, médias |
| **Exportação Excel** | Administrador | Layout profissional via `exceljs`, pronto para contabilidade/DP |
| **Exportação JSON** | Ambos | `/ponto/espelho`, `/ponto/exportar-espelho` para integrações |

### 5. ⚙️ Configurações por Empresa

| Configuração | Padrão | Range | Quem Edita |
|---|---|---|---|
| **Nome da empresa** | — | min 2 caracteres | ✅ Apenas `super_admin` |
| **Slug** | — | `^[a-z0-9-]+$` | ✅ Apenas `super_admin` |
| **Jornada diária** | 480 min (8h) | 120–600 min (step 30) | ✅ Admin empresa |
| **Tempo máximo almoço** | 60 min | 0–180 min (step 15) | ✅ Admin empresa |
| **Cor primária (branding)** | `#a6d63d` | Hexadecimal #RRGGBB | ✅ Admin empresa |
| **Logo da empresa** | — | Upload (base64, máx 2MB) ou URL | ✅ Admin empresa |
| **Fuso horário** | America/Sao_Paulo | Configurável | ✅ Admin empresa |

### 6. 🎨 Sistema de Tematização (3 Camadas CSS)

O sistema de branding dinâmico usa **CSS Custom Properties** em 3 camadas:

```
Layer 1 — Default (global.css)
├── Tema verde BatePontosApp (#a6d63d)
├── Aplicado sempre como fallback
└── Definido em @theme do Tailwind v4

Layer 2 — Forçado (LoginPage)
├── resetPalette() + forçar defaults explicitamente
├── Garante que NENHUM tema de empresa anterior persista
└── Ativado sempre que LoginPage monta

Layer 3 — Empresa (pós-auth)
├── applyPalette(corPrimaria) → CSS variables dinâmicas
├── Logo definido via --logo-url
├── Ativado para admin/colaborador após login
└── super_admin → resetPalette() mantém Layer 1
```

**Variáveis gerenciadas:**
`--color-primary`, `--color-primary-rgb`, `--color-primary-bg`, `--color-primary-hover`, `--color-primary-ring`, `--color-primary-text`, `--color-primary-border`, `--logo-url`

### 7. 🏫 Módulo Pedagógico (Escolas)

**Entidades e regras:**

| Entidade | CRUD | Regras |
|---|---|---|
| **Cursos** | ✅ Completo | Vinculado à empresa, com aulas ordenadas por número |
| **Turmas** | ✅ Completo | Nome, curso, professor, dia da semana, horários |
| **Aulas** | ✅ Completo | Scoped por curso, número + título + descrição |
| **Cargos** | ✅ Completo | Cargos protegidos (Professor, Coordenador) não editáveis nem removíveis |
| **Professores-Cursos** | ✅ Atribuir/Remover | Vincula funcionários a cursos |
| **Funcionário-Cargos** | ✅ Atribuir/Remover | Histórico com `atribuidoPor`, `removidoPor`, datas |

### 8. 👑 Módulo Super Admin

**9 endpoints de gerenciamento global:**

| Endpoint | Descrição |
|---|---|
| `GET /api/super/empresas` | Listar empresas (filtro `?ativo=true/false`, inclui totais de usuários/admins) |
| `POST /api/super/empresas` | Criar empresa + config + admin inicial (transação) |
| `GET /api/super/empresas/:id` | Obter empresa + config + lista de admins |
| `PATCH /api/super/empresas/:id` | Atualizar nome, slug, ativo |
| `DELETE /api/super/empresas/:id` | Desativar empresa (soft delete: `ativo=false`) |
| `DELETE /api/super/empresas/:id/permanente` | Excluir empresa permanentemente (hard delete + cascade) |
| `GET /api/super/empresas/:id/admins` | Listar admins da empresa |
| `POST /api/super/empresas/:id/admins` | Criar admin (email único global, bcrypt hash) |
| `PATCH /api/super/empresas/:id/admins/:userId` | Atualizar admin (nome, email, ativo) |
| `DELETE /api/super/empresas/:id/admins/:userId` | Desativar admin (soft delete) |

### 9. 💳 Módulo Financeiro (Stripe)

#### Plano de Assinatura
- **Trial grátis**: 15 dias sem cobrança
- **Assinatura recorrente**: Stripe Subscription com cobrança mensal
- **Status tracking**: `trialing → active → past_due → canceled`, etc.

#### Funcionalidades Stripe

| Funcionalidade | Descrição |
|---|---|
| **Solicitar Assinatura (público)** | Formulário público que cria empresa + admin + Stripe customer + assinatura trial em uma transação |
| **Checkout Session** | Redireciona para página de checkout Stripe (pagamento) |
| **Customer Portal** | Portal de autogerenciamento Stripe (troca cartão, vê faturas) |
| **Status da Assinatura** | Consulta status atual, trial days remaining, período vigente |
| **Cancelar/Reativar** | Cancelamento no período (`cancelAtPeriodEnd`) ou reativação |
| **Webhook com Idempotência** | 5 eventos tratados: `customer.subscription.updated`, `.deleted`, `invoice.paid`, `checkout.session.completed`, `customer.subscription.trial_will_end` — idempotência via tabela `StripeEvent` |

#### Campos da Empresa relacionados a Stripe
- `stripeCustomerId` (unique) — ID do cliente no Stripe
- `trialEndsAt` — data de fim do trial
- `currentPeriodEnd` — fim do período corrente

### 10. 📈 Dashboard Financeiro (Super Admin)

| Métrica | Descrição |
|---|---|
| **MRR (Monthly Recurring Revenue)** | Receita recorrente mensal |
| **Churn Rate** | Taxa de cancelamento |
| **Trials Ativos** | Empresas em período de trial |
| **Timeline da Empresa** | Histórico de eventos da assinatura |
| **Exportar Relatório (CSV)** | Relatório financeiro exportável |

### 11. 📁 Módulo de Importação

- ✅ **Importação Excel/CSV**: Onboarding de colaboradores em lote via `excel.controller.ts`
- ✅ **Template XLSX**: Leitura de planilha modelo para preenchimento automático

---

## 📐 Regras de Negócio (Hard Rules)

### Autenticação
1. Email é case-**insensitive** no login (`mode: 'insensitive'`)
2. CPF é único (11 dígitos, apenas números)
3. Senha: mínimo 8 caracteres na criação; mínimo 8 com 1 maiúscula + 1 número na troca
4. Access token expira em 15 min, refresh em 7 dias
5. Login com rate limit: 10 tentativas / 15 min por IP real
6. Sessões são rastreadas: IP, User-Agent, ativo/inativo

### Marcação de Ponto
1. Sequência estrita: Entrada → Saída Almoço → Retorno Almoço → Saída
2. Uma única marcação por tipo/dia (unique index)
3. Domingo: bloqueado (não permite nenhuma marcação)
4. Sábado: apenas Entrada + Saída (sem almoço)
5. Timezone: `America/Sao_Paulo` — horário do servidor, não do cliente
6. Futuro: não permite marcações em datas futuras
7. Edição manual gera registro de auditoria obrigatório

### Multi-tenancy
1. Super admin não tem `empresaId` — `NULL` no banco e no JWT
2. Admin de empresa **NÃO** pode editar `nome` ou `slug` da empresa
3. Super admin vê dados de TODAS as empresas via `/api/admin/*` e `/api/super/*`
4. Empresa desativada (`ativo=false`) impede login de todos os usuários vinculados
5. Hard delete de empresa remove todos os dados em cascata

### Tematização
1. LoginPage **SEMPRE** exibe tema BatePontosApp (verde #a6d63d) — nunca tema de empresa
2. Super admin **SEMPRE** vê tema neutro — sem logo/cores de empresa
3. Admin/colaborador veem branding de sua empresa após autenticação
4. Logout reseta o tema para default (Layer 1)
5. Logo da empresa é opcional; se presente, exibida no header

### Assinatura
1. Trial de 15 dias a partir da criação da empresa + assinatura
2. Middleware `exigirAssinaturaAtiva` bloqueia rotas se assinatura não estiver ativa
3. Super admin bypassa verificação de assinatura
4. Webhooks Stripe são idempotentes (via `StripeEvent`)

---

## 🗺️ Arquitetura de Rotas

### Backend (Express)

```
/api/auth/*              → auth.routes.ts        (público + autenticado)
/api/ponto/*             → ponto.routes.ts        (autenticar)
/api/admin/*             → admin.routes.ts        (autenticar + exigirAdmin)
/api/empresa/config      → empresa.routes.ts      (público)
/api/admin/empresa       → empresa.routes.ts      (autenticar + exigirAdmin)
/api/super/*             → superadmin.routes.ts   (autenticar + exigirSuperAdmin)
/api/stripe/*            → stripe.routes.ts       (público + admin + assinatura)
/health                  → inline                 (público)
```

### Frontend (React Router)

```
/login                                → LoginPage (público)
/solicitar-assinatura                 → SolicitarAssinaturaPage (público)
/dashboard                            → DashboardColaborador (colaborador)
/espelho                              → EspelhoPage (colaborador)
/trocar-senha                         → TrocaSenhaPage (todos)
/admin                                → DashboardAdmin (admin)
/admin/usuarios                       → GestaoUsuariosPage (admin)
/admin/relatorio                      → RelatorioDetalhadoPage (admin)
/admin/empresa/config                 → EmpresaConfigPage (admin)
/admin/cursos                         → CursosPage (admin, lazy)
/admin/cursos/:id                     → AulasPage (admin, lazy)
/admin/turmas                         → TurmasPage (admin, lazy)
/admin/cargos                         → CargosPage (admin, lazy)
/admin/assinatura                     → SubscriptionPage (admin, lazy)
/super                                → SuperAdminDashboard (super_admin, lazy)
/super/empresas/nova                  → SuperAdminEmpresaForm (super_admin, lazy)
/super/empresas/:id                   → SuperAdminEmpresaDetail (super_admin, lazy)
/super/financiero                     → FinancialDashboardPage (super_admin, lazy)
```

---

## 🔧 Máquina de Estados do AuthContext

```
INICIAL ──→ NO_AUTH ──→ login() ──→ AUTH_ADMIN | AUTH_COLABORADOR | AUTH_SUPER_ADMIN
    │                                │
    └──→ RESTORING ──────────────────┘ (restaura sessão do localStorage)
    
Cada estado: logout() → NO_AUTH
```

**Transições:**
- **INICIAL**: App montada, verificando localStorage
- **NO_AUTH**: Usuário não autenticado
- **RESTORING**: Restaurando sessão do localStorage (branding ainda não carregado)
- **AUTH_ADMIN**: Admin autenticado → branding carregado, palette aplicada
- **AUTH_COLABORADOR**: Colaborador autenticado → branding carregado
- **AUTH_SUPER_ADMIN**: Super admin → sem branding, palette resetada para neutro

**Eventos:**
- `LOGIN_EXITOSO`: salva tokens + usuário + dispara loadEmpresaBranding() OU resetPalette() se super_admin
- `LOGOUT`: clear localStorage, resetPalette(), limpa estado
- `EMPRESA_BRANDING_CARGADO`: aplica palette + logo URL
- `ERROR_BRANDING`: fallback para verde BatePontosApp

---

## 🧪 Status de Testes

| Camada | Status | Notas |
|---|---|---|
| **Backend unitários** | 🟡 Básico (14 testes) | Jest + Supertest (`__tests__/`) |
| **Build Backend** | ✅ `npm run build` compila sem erros | TypeScript strict |
| **Build Frontend** | ✅ `npm run build` compila sem erros | TypeScript + ESLint |
| **Integração** | 📋 Planejado | — |
| **E2E** | 📋 Planejado | Playwright sugerido |

---

## 🚧 Bugs Conhecidos (Pending Fix)

| Severidade | Arquivo | Descrição | Solução |
|---|---|---|---|
| 🔴 **CRÍTICO** | `superadmin.routes.ts` | Importa `exportarEmpresasFinanceiro` mas controller exporta `exportarRelatorioFinanceiro` | Renomear import ou export |
| 🔴 **CRÍTICO** | `SubscriptionPage.tsx` / `FinancialDashboardPage.tsx` | Desestruturam `subscriptionStatus` de `useAuth()` mas não está exposto em AuthContextType | Usar `usuario.subscriptionStatus` |
| 🟡 **MÉDIO** | `frontend/.env.production` | Falta `VITE_STRIPE_PUBLISHABLE_KEY` | Adicionar ao .env.production |
| 🟡 **MÉDIO** | `assinatura.ts` middleware | Allowlist inclui `/admin/assinatura` que é rota frontend | Remover da allowlist |
| 🟡 **MÉDIO** | FinancialDashboardPage | Field names não sincronizados com backend | Sincronizar `nextBillingDate` vs `nextChargeDate` |

---

## 📦 Estrutura do Projeto (Resumo)

```
BatePontosPadrao/
├── backend/
│   ├── prisma/                   # Schema + Migrations (16 modelos)
│   ├── src/routes/               # 6 route files
│   ├── src/controllers/          # 8 controllers
│   ├── src/middlewares/          # auth.ts, assinatura.ts, errorHandler.ts
│   └── src/utils/                # Prisma client, errors customizados
├── frontend/
│   ├── src/pages/                # 18 páginas (8 regulares + 10 lazy)
│   ├── src/contexts/             # AuthContext (state machine 6 estados)
│   ├── src/components/           # ProtectedRoute
│   ├── src/services/             # api.ts, stripe.ts
│   └── src/utils/                # palette.ts
├── docs/                         # Documentação técnica completa
├── deploy/                       # Scripts deploy (nginx, pm2, deploy.sh)
├── sql_scripts/                  # Scripts SQL auxiliares
├── excel_model/                  # Templates de planilha
└── netlify/                      # Config Netlify
```

---

## 🔗 Referências

- 📖 [Documentação Técnica](docs/README.md) — Índice completo
- 🏗️ [Arquitetura](docs/ARCHITECTURE.md) — Decisões, padrões, ADRs
- 🗄️ [Banco de Dados](docs/DATABASE.md) — Schema, enums, RLS
- 📡 [API](docs/API.md) — Endpoints, payloads, códigos de erro
- 🎨 [Frontend](docs/FRONTEND.md) — Componentes, rotas, estado
- 🚀 [Deploy](docs/DEPLOY.md) — Guia de produção
- 👩‍💻 [Desenvolvimento](docs/DEVELOPMENT.md) — Padrões, scripts, debugging

---

> *Última atualização: 25/07/2026*  
> *Versão: 1.0.0*  
> *Repositório: https://github.com/SumaqBrDev/BatePontosPadrao*
