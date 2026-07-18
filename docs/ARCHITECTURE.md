# Arquitetura Técnica - Bate Pontos Padrão

---

## 1. Visão Geral da Arquitetura

Sistema **Full Stack monolítico modular** com separação clara entre Frontend (SPA) e Backend (API REST), comunicando-se via HTTP/JSON com autenticação stateless (JWT).

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTE (Navegador)                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  React 19 + Vite + TypeScript                            │   │
│  │  • React Router v7 (SPA Routing)                        │   │
│  │  • React Hook Form + Zod (Forms/Validação)              │   │
│  │  • Axios (HTTP Client com interceptors)                 │   │
│  │  • Tailwind CSS 4 (Styling)                             │   │
│  │  • Lucide React (Icons)                                 │   │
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

## 2. Padrões Arquiteturais

### Backend - Clean Architecture Simplificada

```
src/
├── routes/         # Camada de apresentação (HTTP)
│   ├── auth.routes.ts
│   ├── ponto.routes.ts
│   └── admin.routes.ts
├── controllers/    # Casos de uso / Lógica de negócio
│   ├── auth.controller.ts
│   ├── ponto.controller.ts
│   └── admin.controller.ts
├── middlewares/    # Cross-cutting concerns
│   ├── auth.ts           # JWT validation
│   └── errorHandler.ts   # Tratamento global de erros
├── utils/
│   ├── prisma.ts         # Instância singleton do Prisma
│   └── errors.ts         # Classes de erro customizadas
└── server.ts             # Bootstrap da aplicação
```

**Princípios aplicados:**
- **Separação de responsabilidades**: Routes → Controllers → Prisma (Data Access)
- **Dependency Inversion**: Controllers dependem de abstrações (Prisma Client), não de implementações SQL diretas
- **Single Responsibility**: Cada controller lida com um domínio (auth, ponto, admin)
- **Error Handling Centralizado**: `express-async-errors` + middleware global

### Frontend - Atomic Design + Container/Presentational

```
src/
├── components/       # Atoms & Molecules (UI puro, reutilizável)
│   ├── Button.tsx
│   ├── Input.tsx
│   └── ProtectedRoute.tsx
├── pages/            # Organisms / Templates (Telas completas)
│   ├── LoginPage.tsx
│   ├── DashboardColaborador.tsx
│   └── ...
├── contexts/         # Estado global (React Context)
│   └── AuthContext.tsx
├── services/         # Camada de dados (API Client)
│   └── api.ts        # Axios instance + interceptors
├── hooks/            # Lógica reutilizável com estado
│   └── useAuth.ts
└── types/            # Tipos TypeScript compartilhados
```

---

## 3. Fluxos Principais

### 3.1 Autenticação (JWT + Refresh Token Rotation)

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
│   (zustand/     │                  │ - token (hash)  │
│   context)      │                  │ - expira_em     │
│ - Refresh:      │                  │ - usuario_id    │
│   HttpOnly      │                  │ - ip, userAgent │
│   Cookie        │                  └─────────────────┘
└─────────────────┘
```

**Refresh Token Rotation:**
1. Cliente envia refresh token (cookie) → `POST /api/auth/refresh`
2. Backend valida hash no banco, revoga token antigo
3. Gera novo par (access + refresh), salva novo hash
4. Retorna novo access token + seta novo refresh cookie

### 3.2 Registro de Ponto (Sequência Obrigatória)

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

### 3.3 Multi-tenancy (Isolamento por Empresa)

Todas as entidades principais possuem `empresaId` (UUID) com índice:
- Queries **sempre** filtram por `empresaId` do usuário autenticado
- `super_admin` pode omitir filtro (acesso global)
- Row Level Security (RLS) preparado no PostgreSQL para camada extra

---

## 4. Segurança

| Camada | Medida |
|--------|--------|
| **Transporte** | HTTPS obrigatório (Nginx + Certbot) |
| **Headers** | Helmet.js (CSP, HSTS, X-Frame-Options, etc.) |
| **CORS** | Origem restrita ao domínio do frontend |
| **Rate Limit** | `express-rate-limit` (100 req/15min global, 5/login) |
| **Auth** | JWT RS256 (access) + Refresh token hashado (bcrypt) no DB |
| **Senhas** | Bcrypt cost 12 |
| **Validação** | Zod schemas em todos os endpoints |
| **SQL Injection** | Prisma ORM (parameterized queries) |
| **Auditoria** | `tb_historico_edicoes` para alterações manuais de ponto |

---

## 5. Banco de Dados - Modelo Lógico Resumido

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
               └── (tabelas de catálogo: enums como tp_usuario, tp_status_ponto)
```

**Principais Índices:**
- `tb_registros_ponto`: `unique(usuario_id, data_registro)`, `idx(usuario_id, data_registro)`
- `tb_usuarios`: `idx(empresa_id, tipo)`, `unique(cpf)`, `unique(email)`
- `tb_sessoes`: `idx(usuario_id)`, `idx(token)`, `idx(expira_em)` (cleanup job)

---

## 6. Configuração de Ambiente

### Backend (.env)
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/batepontos?schema=public
JWT_ACCESS_SECRET=super-secret-access-key-min-32-chars
JWT_REFRESH_SECRET=super-secret-refresh-key-min-32-chars
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env.production)
```env
VITE_API_URL=https://api.seudominio.com
```

---

## 7. Scripts Principais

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

## 8. Observabilidade (Futuro / Roadmap)

- [ ] **Logs Estruturados**: Pino + Loki/Grafana
- [ ] **Métricas**: Prometheus client + Grafana dashboards
- [ ] **Tracing**: OpenTelemetry (Node + Frontend)
- [ ] **Alertas**: Uptime + Error rate + Latency P95
- [ ] **Health Checks**: `/health` endpoint (DB, Redis se houver)

---

## 9. Decisões Arquiteturais (ADRs)

| ADR | Decisão | Justificativa |
|-----|---------|---------------|
| 001 | JWT Stateless + Refresh Token Rotation | Escalabilidade horizontal, revogação real |
| 002 | Prisma ORM vs Raw SQL | Type-safety, migrações, DX, multi-db ready |
| 003 | Multi-tenancy via `empresa_id` (coluna) | Simplicidade, performance, RLS futuro |
| 004 | Tailwind CSS 4 (CSS-first) | Bundle size, DX, dark mode nativo, sem runtime |
| 005 | React 19 + Vite 8 | Performance, HMR rápido, ecosystem moderno |
| 006 | Nginx + PM2 no Ubuntu | Custo zero, controle total, maturidade comprovada |

---

*Documento vivo - atualizar a cada decisão arquitetural significativa.*