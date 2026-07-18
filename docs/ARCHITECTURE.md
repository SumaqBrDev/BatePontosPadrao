# Arquitetura Técnica - Bate Pontos Padrão

---

## 1. Visão Geral da Arquitetura

Sistema **Full Stack monolítico modular** com separação clara entre Frontend (SPA) e Backend (API REST), comunicando-se via HTTP/JSON com autenticação stateless (JWT).

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTE (Navegador)                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  React 19 + Vite 6 + TypeScript                          │   │
│  │  • React Router v7 (SPA Routing)                        │   │
│  │  • React Hook Form + Zod (Forms/Validação)              │   │
│  │  • Axios (HTTP Client com interceptors)                 │   │
│  │  • Tailwind CSS 4 (Styling CSS-first)                   │   │
│  │  • Lucide React (Icons)                                 │   │
│  │  • Paleta dinâmica via CSS Custom Properties            │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTPS/REST + JWT
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SERVIDOR (Ubuntu + PM2)                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Nginx (Reverse Proxy + Static Files + SSL)             │   │
│  │  ├─ /api/*  ──────▶  Node.js Express (Porta 3001)       │   │
│  │  └─ /*     ──────▶  Arquivos estáticos (build do Vite)  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Node.js 20 + Express + TypeScript                      │   │
│  │  • Helmet + CORS + Rate Limit (Segurança)               │   │
│  │  • JWT Auth (Access + Refresh Tokens com rotação)       │   │
│  │  • Prisma ORM (PostgreSQL)                              │   │
│  │  • Zod (Validação de schemas de entrada)                │   │
│  │  • Express Async Errors (Error handling global)         │   │
│  │  • Cloudflare Tunnel support (CORS dinâmico)            │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      POSTGRESQL 15+                              │
│  • Multi-tenancy via empresa_id (Row Level Security ready)      │
│  • UUIDs como PK (exceto tabelas de catálogo)                   │
│  ├── tb_empresas                                                 │
│  ├── tb_usuarios                                                 │
│  ├── tb_registros_ponto                                          │
│  ├── tb_historico_edicoes                                        │
│  ├── tb_sessoes (refresh tokens)                                │
│  ├── tb_configuracoes_empresa                                    │
│  └── ... (cursos, turmas, cargos - módulo acadêmico)            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Estrutura de Arquivos (Project Tree)

```text
BatePontosPadrao/
├── .codegraph/                    # Índice estrutural (tree-sitter)
├── .engram/                       # Memórias persistentes exportadas
├── .netlify/                      # Configuração Netlify
├── backend/                       # API Node.js + Prisma
│   ├── prisma/
│   │   ├── schema.prisma          # Modelagem do banco (Prisma)
│   │   └── migrations/            # Histórico de migrações
│   ├── src/
│   │   ├── controllers/           # Lógica de negócio por domínio (7 arquivos)
│   │   │   ├── admin.controller.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── empresa.controller.ts
│   │   │   ├── excel.controller.ts
│   │   │   ├── pedagogico.controller.ts
│   │   │   ├── ponto.controller.ts
│   │   │   └── superadmin.controller.ts
│   │   ├── middlewares/           # Cross-cutting concerns (2 arquivos)
│   │   │   ├── auth.ts            # Validação JWT + extração de usuário
│   │   │   └── errorHandler.ts    # Tratamento global de erros
│   │   ├── routes/                # Endpoints da API (5 arquivos)
│   │   │   ├── admin.routes.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── empresa.routes.ts
│   │   │   ├── ponto.routes.ts
│   │   │   └── superadmin.routes.ts
│   │   ├── utils/                 # Utilitários compartilhados
│   │   │   ├── prisma.ts          # Instância singleton do Prisma
│   │   │   └── errors.ts          # Classes de erro customizadas
│   │   ├── __tests__/             # Testes unitários
│   │   └── server.ts              # Bootstrap da aplicação
│   ├── scripts/                   # Scripts utilitários (seed, migração, etc.)
│   ├── dist/                      # Build de produção (tsc)
│   ├── .env                       # Variáveis de ambiente (não versionar)
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/                      # SPA React + Vite
│   ├── src/
│   │   ├── assets/                # Imagens estáticas (hero.png, icons)
│   │   ├── components/            # Atoms & Molecules (UI puro)
│   │   │   └── ProtectedRoute.tsx
│   │   ├── contexts/              # Estado global (React Context)
│   │   │   └── AuthContext.tsx    # State machine de auth + branding dinâmico
│   │   ├── pages/                 # Organisms / Templates (15 telas)
│   │   │   ├── AulasPage.tsx
│   │   │   ├── CargosPage.tsx
│   │   │   ├── CursosPage.tsx
│   │   │   ├── DashboardAdmin.tsx
│   │   │   ├── DashboardColaborador.tsx
│   │   │   ├── EmpresaConfigPage.tsx
│   │   │   ├── EspelhoPage.tsx
│   │   │   ├── GestaoUsuariosPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RelatorioDetalhadoPage.tsx
│   │   │   ├── SuperAdminDashboard.tsx
│   │   │   ├── SuperAdminEmpresaDetail.tsx
│   │   │   ├── SuperAdminEmpresaForm.tsx
│   │   │   ├── TrocaSenhaPage.tsx
│   │   │   └── TurmasPage.tsx
│   │   ├── services/              # Camada de dados (API Client)
│   │   │   └── api.ts             # Axios instance + interceptors
│   │   ├── utils/                 # Utilitários frontend
│   │   │   └── palette.ts         # Paleta dinâmica de cores (CSS vars)
│   │   ├── App.tsx                # Roteador central + providers
│   │   ├── main.tsx               # Ponto de entrada React
│   │   ├── global.css             # Tailwind + globals
│   │   └── App.css                # Estilos específicos do App
│   ├── vite.config.ts
│   ├── package.json
│   └── tsconfig.json
├── docs/                          # Documentação técnica detalhada
│   ├── API.md                     # Documentação completa da API
│   ├── ARCHITECTURE.md            # Este documento (versão expandida)
│   ├── DATABASE.md                # Modelo de dados detalhado
│   ├── DEPLOY.md                  # Guia de deploy (Nginx, PM2, SSL)
│   ├── DEVELOPMENT.md             # Guia de desenvolvimento local
│   └── FRONTEND.md                # Arquitetura e padrões do frontend
├── excel_model/                   # Modelos de planilha (importação)
├── netlify/                       # Configurações Netlify (edge functions)
├── openspec/                      # Especificações SDD (Spec-Driven Development)
├── sql scripts/                   # Scripts SQL legados/manuais
├── .gitignore
├── package.json                   # Scripts raiz (concurrently)
├── ARCHITECTURE.md                # Versão resumida na raiz
├── DEPLOYMENT_GCP.md
├── DEPLOYMENT_UBUNTU.md
├── README.md
├── README_AUDIT_REPORT.md
└── README_VERIFICATION_REPORT.json
```

---

## 3. Padrões Arquiteturais

### 3.1 Backend - Clean Architecture Simplificada

```
src/
├── routes/         # Camada de apresentação (HTTP)
│   ├── auth.routes.ts
│   ├── ponto.routes.ts
│   ├── admin.routes.ts
│   ├── empresa.routes.ts
│   └── superadmin.routes.ts
├── controllers/    # Casos de uso / Lógica de negócio (7 controllers)
│   ├── auth.controller.ts
│   ├── ponto.controller.ts
│   ├── admin.controller.ts
│   ├── empresa.controller.ts
│   ├── excel.controller.ts
│   ├── pedagogico.controller.ts
│   └── superadmin.controller.ts
├── middlewares/    # Cross-cutting concerns (2 middlewares)
│   ├── auth.ts           # Validação JWT + extração de usuário/empresa
│   └── errorHandler.ts   # Tratamento global de erros
├── utils/
│   ├── prisma.ts         # Instância singleton do Prisma Client
│   └── errors.ts         # Classes de erro customizadas (AppError, ValidationError, etc.)
└── server.ts             # Bootstrap da aplicação Express
```

**Princípios aplicados:**
- **Separação de responsabilidades**: Routes → Controllers → Prisma (Data Access)
- **Dependency Inversion**: Controllers dependem de abstrações (Prisma Client), não de SQL direto
- **Single Responsibility**: Cada controller lida com um domínio (auth, ponto, admin, empresa, pedagógico, superadmin, excel)
- **Error Handling Centralizado**: `express-async-errors` + middleware global
- **Validação em camadas**: Zod nos controllers + Prisma no banco

### 3.2 Frontend - Atomic Design + Container/Presentational + State Machine

```
src/
├── components/       # Atoms & Molecules (UI puro, reutilizável)
│   └── ProtectedRoute.tsx
├── pages/            # Organisms / Templates (15 telas completas)
├── contexts/         # Estado global (React Context)
│   └── AuthContext.tsx    # State machine: INICIAL → RESTORING → AUTH_*
├── services/         # Camada de dados (API Client)
│   └── api.ts        # Axios instance + interceptors (auth, refresh)
├── hooks/            # Lógica reutilizável com estado (futuro)
├── utils/            # Utilitários puros
│   └── palette.ts    # Geração de paleta dinâmica → CSS Custom Properties
└── types/            # Tipos TypeScript compartilhados (em contexts)
```

**Padrões implementados:**
- **State Machine no AuthContext**: Estados tipados (`INICIAL`, `NO_AUTH`, `RESTORING`, `AUTH_ADMIN`, `AUTH_COLABORADOR`, `AUTH_SUPER_ADMIN`) — evita estados impossíveis
- **Branding dinâmico por empresa**: Paleta de cores gerada em runtime via CSS Custom Properties (`palette.ts`)
- **Axios Interceptors**: Auto-refresh de token, tratamento de 401, headers de empresa
- **Tailwind CSS 4 (CSS-first)**: Zero runtime, dark mode nativo, bundle menor

---

## 4. Fluxos Principais

### 4.1 Autenticação (JWT + Refresh Token Rotation)

```
┌─────────┐     POST /api/auth/login      ┌─────────┐
│ Cliente │ ────────────────────────────▶ │ Backend │
└─────────┘ ◀──────────────────────────── │         │
       │         { accessToken,          └─────────┘
       │           refreshToken }             │
       │                                      │
       │  Access Token (15min)  ◀──────────── │
       │  Refresh Token (7d, HttpOnly Cookie) │
       │                                      │
       ▼                                      ▼
┌─────────────────┐                  ┌─────────────────┐
│ Armazenamento:  │                  │ Banco:          │
│ - Access: Memory│                  │ tb_sessoes      │
│   (context)     │                  │ - token (hash)  │
│ - Refresh:      │                  │ - expira_em     │
│   HttpOnly      │                  │ - usuario_id    │
│   Cookie        │                  │ - ip, userAgent │
└─────────────────┘                  └─────────────────┘
```

**Refresh Token Rotation:**
1. Cliente envia refresh token (cookie) → `POST /api/auth/refresh`
2. Backend valida hash no banco, revoga token antigo
3. Gera novo par (access + refresh), salva novo hash
4. Retorna novo access token + seta novo refresh cookie

**Frontend (AuthContext state machine):**
```
INICIAL → (localStorage) → RESTORING → { AUTH_ADMIN | AUTH_COLABORADOR | AUTH_SUPER_ADMIN }
                    ↓
              NO_AUTH (se inválido/ausente)
```

### 4.2 Registro de Ponto (Sequência Obrigatória)

```
┌─────────┐     POST /api/ponto/marcar      ┌─────────┐
│ Cliente │ ─────────────────────────────▶  │ Backend │
└─────────┘ ◀─────────────────────────────  │         │
       │         { tipo: "entrada" }        └─────────┘
       │                    │                      │
       │                    ▼                      │
       │           ┌─────────────────┐             │
       │           │ Validações:     │             │
       │           │ 1. Usuário ativo│             │
       │           │ 2. Sequência:   │             │
       │           │    entrada →    │             │
       │           │    almoço →     │             │
       │           │    retorno →    │             │
       │           │    saída        │             │
       │           │ 3. Um por dia   │             │
       │           │    (unique idx) │             │
       │           └─────────────────┘             │
       │                    │                      │
       │                    ▼                      │
       │           Prisma Create                   │
       │           (hora = now()                   │
       │            timezone:                      │
       │            America/                       │
       │            Sao_Paulo)                     │
       └──────────────────────────────────────────┘
```

**Estados do Ponto (`StatusPonto`):**
| Enum | Descrição | Próximo Permitido |
|------|-----------|-------------------|
| `incompleto` | Apenas entrada | `saida_almoco` |
| `verde` | Jornada completa | - |
| `amarelo` | Falta 1 marcação | Completar faltante |
| `vermelho` | Falta 2+ marcações | Edição admin |

### 4.3 Multi-tenancy (Isolamento por Empresa)

Todas as entidades principais possuem `empresaId` (UUID) com índice:
- **Queries SEMPRE filtram por `empresaId` do usuário autenticado**
- `super_admin` pode omitir filtro (acesso global)
- Row Level Security (RLS) preparado no PostgreSQL para camada extra
- Configurações por empresa em `tb_configuracoes_empresa` (1:1)

---

## 5. Segurança

| Camada | Medida |
|--------|--------|
| **Transporte** | HTTPS obrigatório (Nginx + Certbot) |
| **Headers** | Helmet.js (CSP, HSTS, X-Frame-Options, etc.) |
| **CORS** | Origem restrita ao domínio do frontend + padrões Cloudflare Tunnel |
| **Rate Limit** | `express-rate-limit` (200 req/15min global, 10/login) com IP real (Cloudflare) |
| **Auth** | JWT RS256 (access) + Refresh token hashado (bcrypt) no DB |
| **Senhas** | Bcrypt cost 12 |
| **Validação** | Zod schemas em todos os endpoints |
| **SQL Injection** | Prisma ORM (parameterized queries) |
| **Auditoria** | `tb_historico_edicoes` para alterações manuais de ponto |
| **Soft Delete** | `deletedAt` em `tb_usuarios` |

---

## 6. Banco de Dados - Modelo Lógico Resumido

```
tb_empresas ◄──┬── tb_usuarios ──┬── tb_registros_ponto ── tb_historico_edicoes
               │                 └── tb_sessoes
               │
               ├── tb_configuracoes_empresa (1:1)
               │
               ├── tb_cargos ◄── tb_funcionario_cargos ► tb_usuarios
               │
               ├── tb_cursos ── tb_aulas
               │    │            │
               │    │            └── tb_turma_aulas
               │    │                 │
               │    └── tb_turmas ────┘
               │         │
               │         └── tb_professor_cursos ► tb_usuarios
               │
               └── (enums: tp_usuario, tp_status_ponto)
```

**Principais Índices:**
- `tb_registros_ponto`: `unique(usuario_id, data_registro)`, `idx(usuario_id, data_registro)`
- `tb_usuarios`: `idx(empresa_id, tipo)`, `unique(cpf)`, `unique(email)`
- `tb_sessoes`: `idx(usuario_id)`, `idx(token)`, `idx(expira_em)` (cleanup job)

**Enums Principais:**
- `TipoUsuario`: `super_admin`, `administrador`, `colaborador`
- `StatusPonto`: `verde`, `amarelo`, `vermelho`, `incompleto`

---

## 7. Configuração de Ambiente

### Backend (`.env`)
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/batepontos?schema=public
JWT_ACCESS_SECRET=super-secret-access-key-min-32-chars
JWT_REFRESH_SECRET=super-secret-refresh-key-min-32-chars
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173,https://app.seudominio.com
```

### Frontend (`.env.production`)
```env
VITE_API_URL=https://api.seudominio.com
```

---

## 8. Scripts Principais

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Backend: ts-node-dev (hot reload) |
| `npm run build` | Backend: prisma generate + tsc → dist/ |
| `npm run start` | Backend: node dist/server.js (produção) |
| `npm run db:push` | Prisma: sincroniza schema com DB (dev) |
| `npm run db:studio` | Prisma Studio (GUI) |
| `npm run dev` | Frontend: Vite dev server |
| `npm run build` | Frontend: tsc + vite build → dist/ |
| `npm run preview` | Frontend: preview do build local |

---

## 9. Observabilidade (Roadmap)

- [ ] **Logs Estruturados**: Pino + Loki/Grafana
- [ ] **Métricas**: Prometheus client + Grafana dashboards
- [ ] **Tracing**: OpenTelemetry (Node + Frontend)
- [ ] **Alertas**: Uptime + Error rate + Latency P95
- [ ] **Health Checks**: `/health` endpoint (DB, Redis se houver)

---

## 10. Decisões Arquiteturais (ADRs)

| ADR | Decisão | Justificativa |
|-----|---------|---------------|
| 001 | JWT Stateless + Refresh Token Rotation | Escalabilidade horizontal, revogação real |
| 002 | Prisma ORM vs Raw SQL | Type-safety, migrações, DX, multi-db ready |
| 003 | Multi-tenancy via `empresa_id` (coluna) | Simplicidade, performance, RLS futuro |
| 004 | Tailwind CSS 4 (CSS-first) | Bundle size, DX, dark mode nativo, sem runtime |
| 005 | React 19 + Vite 6 | Performance, HMR rápido, ecosystem moderno |
| 006 | Nginx + PM2 no Ubuntu | Custo zero, controle total, maturidade comprovada |
| 007 | State Machine no AuthContext | Elimina estados impossíveis, tipagem exaustiva |
| 008 | Paleta dinâmica via CSS Custom Properties | Branding por empresa sem rebuild, SSR-friendly |

---

## 11. Módulos / Domínios do Sistema

| Módulo | Backend Controller | Frontend Pages | Descrição |
|--------|-------------------|----------------|-----------|
| **Auth** | `auth.controller.ts` | `LoginPage`, `TrocaSenhaPage` | Login, refresh, logout, troca de senha |
| **Ponto** | `ponto.controller.ts` | `EspelhoPage`, `DashboardColaborador` | Marcação, espelho, relatórios de ponto |
| **Admin** | `admin.controller.ts` | `DashboardAdmin`, `GestaoUsuariosPage`, `EmpresaConfigPage`, `RelatorioDetalhadoPage` | Gestão de usuários, configurações da empresa |
| **Empresa** | `empresa.controller.ts` | `EmpresaConfigPage` | Branding, configurações visuais |
| **Pedagógico** | `pedagogico.controller.ts` | `CursosPage`, `TurmasPage`, `AulasPage`, `CargosPage` | Módulo acadêmico (cursos, turmas, aulas, cargos) |
| **SuperAdmin** | `superadmin.controller.ts` | `SuperAdminDashboard`, `SuperAdminEmpresaDetail`, `SuperAdminEmpresaForm` | Gestão multi-empresa (plataforma) |
| **Excel** | `excel.controller.ts` | (import via admin) | Importação/exportação de planilhas |

---

*Documento vivo — atualizar a cada decisão arquitetural significativa.*