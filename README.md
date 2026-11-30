# Bate Pontos Padrão — Sistema de Controle de Ponto Eletrônico

> **Sistema completo de gestão de ponto e jornada de trabalho** para empresas, escolas e instituições.  
> Multi-empresa, multi-usuário, com auditoria completa, relatórios e conformidade com a legislação trabalhista brasileira.

---

## 🎯 Visão Geral

O **Bate Pontos Padrão** é uma solução full-stack moderna para controle de ponto eletrônico, desenvolvida para atender às necessidades de:
- **Escolas e instituições de ensino** (gestão de professores, colaboradores administrativos, turmas, cursos, aulas)
- **Empresas de médio/grande porte** (multi-filial, turnos, jornadas flexíveis, cargos, hierarquias)
- **Escritórios de contabilidade/DP** que precisam auditar e exportar espelhos de ponto

**Stack:** React 19 + TypeScript + Vite 8 (Frontend) • Node.js 20 + Express 4 + TypeScript (Backend) • PostgreSQL 15 + Prisma ORM 5

---

## ✨ Funcionalidades Principais

### 🔐 Autenticação & Segurança
| Funcionalidade | Detalhes |
|---|---|
| **JWT Access + Refresh Tokens** | Access token (15 min) em memória, Refresh token (7 dias) armazenado no BD (`tb_sessoes`) com rotação automática |
| **Proteção de rotas** | Middleware de autenticação + autorização baseada em roles (`super_admin`, `administrador`, `colaborador`) |
| **Rate Limiting** | Global: 200 req/15min • Login: 10 tentativas/15min • IP real via `cf-connecting-ip` (Cloudflare) |
| **Headers de Segurança** | Helmet.js (CSP, HSTS, X-Frame-Options, Referrer-Policy) |
| **CORS Inteligente** | Lista estática (`CORS_ORIGINS`) + padrões regex para Cloudflare Tunnel (`*.trycloudflare.com`, `*.cloudflareaccess.com`) |
| **Hash de Senhas** | Bcrypt cost 12 |
| **Auditoria Completa** | Log de todas as edições manuais de ponto com usuário, IP, valor anterior/novo, justificativa |
| **Trust Proxy** | `trust proxy: 1` para detecção de IP real atrás de proxy reverso (Nginx/Cloudflare) |
| **Health Check** | `GET /health` — status, timestamp, environment |

### 👥 Gestão de Usuários & Multi-Empresa
| Funcionalidade | Detalhes |
|---|---|
| **Multi-tenancy nativo** | Isolamento por `empresa_id` em todas as tabelas; `super_admin` vê tudo |
| **Hierarquia de Papéis** | `super_admin` > `administrador` (por empresa) > `colaborador` |
| **CRUD de Usuários** | Cadastro, edição, ativação/inativação, reset de senha, atribuição de cargo |
| **Campos Obrigatórios** | Nome, CPF (único), Email (único), Senha, Tipo, Cargo, Empresa |
| **Importação em Lote** | Excel/CSV via `excel.controller.ts` (onboarding de colaboradores) |

### ⏰ Controle de Ponto (Core)
| Funcionalidade | Regras de Negócio |
|---|---|
| **4 Marcações Obrigatórias** | Entrada → Saída Almoço → Retorno Almoço → Saída |
| **Sequência Forçada** | Não permite pular etapas; validação no backend |
| **Uma marcação por tipo/dia** | Unique index `(usuario_id, data_registro)` |
| **Sábado Simplificado** | Apenas Entrada + Saída (sem almoço) |
| **Domingo Bloqueado** | Não permite registro |
| **Timezone Brasil** | `America/Sao_Paulo` — horário do servidor confiável (GMT-3) |
| **Status Automático** | `verde` (completo), `amarelo` (1 falta), `vermelho` (2+ faltas), `incompleto` (só entrada) |
| **Tolerância Configurável** | Por empresa: jornada diária, intervalo mínimo/máximo de almoço |
| **Adicionar Dia Faltante** | Colaborador pode adicionar dias do mês atual (sem marcações futuras) |

### 📊 Espelho de Ponto & Relatórios
| Relatório | Descrição |
|---|---|
| **Espelho Individual** | Visualização mensal com status por dia, total de horas, horas extras, faltas |
| **Espelho da Equipe** | Visão gerencial (admin) com filtros por cargo, período, status |
| **Exportação Excel** | Layout pronto para contabilidade/DP via `exceljs` |
| **Exportação JSON** | `/ponto/espelho`, `/ponto/exportar-espelho` para integração |
| **Filtros Avançados** | Período, usuário, cargo, status, tipo de jornada |
| **Preenchimento de Faltantes** | Admin pode preencher dias faltantes da equipe |

### ⚙️ Configurações por Empresa
| Configuração | Padrão | Personalizável |
|---|---|---|
| Jornada diária (minutos) | 480 (8h) | ✅ 120–600 min (step 30) |
| Tempo máximo almoço (min) | 60 | ✅ 0–180 min (step 15) |
| Cor primária (branding) | #a6d63d | ✅ Color picker + hex input |
| Logo da empresa | — | ✅ Upload (base64, máx 2MB) ou URL |
| Nome da empresa | — | ✅ Apenas super_admin |
| Fuso horário | America/Sao_Paulo | ✅ (config, UI futura) |
| Slug único | — | ✅ Apenas super_admin |

### 🏫 Módulo Pedagógico (Escolas) — **Implementado**
| Entidade | Endpoints | Funcionalidade |
|---|---|---|
| **Cursos** | CRUD + listar aulas | Cadastro, descrição, aulas ordenadas |
| **Turmas** | CRUD + aulas da turma | Nome, curso, professor, dia/semana, horários |
| **Aulas** | CRUD scoped por curso | Número, título, descrição, ordem |
| **Cargos** | CRUD + proteção | Nome, descrição; cargos protegidos (Professor, Coordenador) não editáveis |
| **Professores-Cursos** | Atribuir/Remover | Vincular funcionários a cursos |
| **Funcionário-Cargos** | Atribuir/Remover | Histórico com `atribuidoPor`, `removidoPor`, datas |

### 👑 Super Admin — **Implementado**
| Funcionalidade | Endpoints |
|---|---|
| **Empresas** | Listar, Criar (transação: empresa + config + admin), Obter, Atualizar, Desativar (soft), Excluir (hard + cascade) |
| **Admins por Empresa** | Listar, Criar, Atualizar, Desativar |
| **Dashboard** | Cards com totais de usuários/admins por empresa, status ativo/inativo, branding |

---

## 🛠 Stack Tecnológico

### Frontend
| Tech | Versão | Papel |
|---|---|---|
| React | 19.2.4 | UI Library |
| TypeScript | 5.9.3 | Type Safety |
| Vite | 8.0.0 | Build Tool + Dev Server |
| React Router | 7.13.1 | SPA Routing |
| Tailwind CSS | 4.2.2 | Utility-first Styling (CSS-first, no runtime) |
| React Hook Form | 7.71.2 | Form Management |
| Zod | 4.3.6 | Schema Validation |
| @hookform/resolvers | 5.2.2 | RHF + Zod integration |
| Axios | 1.13.6 | HTTP Client + Interceptors (auto-refresh 401) |
| Lucide React | 0.577.0 | Icons |
| date-fns | 4.1.0 | Date Manipulation (locale pt-BR) |
| xlsx | 0.18.5 | Excel/CSV parsing (importação) |

**Padrões Frontend:**
- **State Machine Auth**: `INICIAL` → `NO_AUTH` | `RESTORING` → `AUTH_ADMIN` | `AUTH_COLABORADOR` | `AUTH_SUPER_ADMIN`
- **Paleta Dinâmica**: CSS Custom Properties (`--color-primary`, `--color-primary-bg`, `--color-primary-border`, `--color-primary-ring`, `--logo-url`) aplicadas via `utils/palette.ts`
- **Lazy Loading**: `React.lazy` + `Suspense` para páginas Super Admin e Pedagógico
- **Bottom Navigation Mobile**: Fixed bottom bar em `DashboardColaborador.tsx`
- **ProtectedRoute**: Wrapper com `allowedRoles` por rota

### Backend
| Tech | Versão | Papel |
|---|---|---|
| Node.js | 20 LTS | Runtime |
| Express | 4.19.2 | Web Framework |
| TypeScript | 5.6.3 | Type Safety |
| Prisma ORM | 5.22.0 | Database Access + Migrations |
| PostgreSQL | 15+ | Primary Database |
| jsonwebtoken | 9.0.2 | JWT Sign/Verify (RS256 ready) |
| bcryptjs | 2.4.3 | Password Hashing |
| Zod | 3.23.8 | Request Validation |
| Helmet | 7.1.0 | Security Headers |
| CORS | 2.8.5 | Cross-Origin Resource Sharing (custom origin function) |
| express-rate-limit | 7.3.1 | Rate Limiting (custom keyGenerator com IP real) |
| express-async-errors | 3.1.1 | Async Error Handling global |
| dotenv | 16.4.7 | Env Config |
| morgan | 1.10.0 | HTTP Logging |
| exceljs | 4.4.0 | Excel Export |
| serverless-http | 3.2.0 | Serverless compatibility (Netlify Functions) |
| pg | 8.22.0 | PostgreSQL driver |

**Padrões Backend:**
- **Clean Architecture Simplificada**: Routes → Controllers → Prisma (Data Access)
- **Error Handling Centralizado**: `express-async-errors` + middleware global `errorHandler.ts`
- **Validação Zod**: Em todos os controllers (schemas exportados)
- **Multi-tenancy por middleware**: `req.usuario.empresaId` injetado pelo auth middleware
- **Soft Delete**: `deletedAt` em `Usuario` + `ativo` boolean em `Empresa`, `Curso`, `Turma`, `Cargo`
- **Auditoria**: `tb_historico_edicoes` com snapshots JSON anterior/novo

### DevOps & Deploy
| Ferramenta | Uso |
|---|---|
| **Nginx** | Reverse Proxy + SSL (Certbot) + Static Files (frontend/dist) |
| **PM2** | Process Manager (cluster mode, auto-restart, logs, ecosystem.config.js) |
| **GitHub Actions** | CI/CD (planejado — não implementado ainda) |
| **Netlify** | Frontend Preview Deploys + Production (configurado via `netlify.toml`) |
| **Ubuntu Server 22.04/24.04** | Host do Backend + DB |
| **Docker** | Dockerfile existe no backend (não usado em produção atual) |

---

## 📁 Estrutura do Projeto

```
BatePontosPadrao/
├── backend/                    # API REST (Node.js + Express + TS)
│   ├── prisma/
│   │   ├── schema.prisma       # Schema do banco (modelos, enums, índices, relações)
│   │   └── migrations/         # Histórico de migrações
│   ├── src/
│   │   ├── routes/             # Definição de rotas (5 arquivos)
│   │   │   ├── auth.routes.ts
│   │   │   ├── ponto.routes.ts
│   │   │   ├── admin.routes.ts      # + pedagógico (cursos, turmas, aulas, cargos, professores)
│   │   │   ├── empresa.routes.ts    # Config pública + admin
│   │   │   └── superadmin.routes.ts # Empresas + admins globais
│   │   ├── controllers/        # Lógica de negócio (7 arquivos)
│   │   │   ├── auth.controller.ts
│   │   │   ├── ponto.controller.ts
│   │   │   ├── admin.controller.ts  # Relatórios, usuários, preencher faltantes
│   │   │   ├── empresa.controller.ts # Branding + config empresa
│   │   │   ├── excel.controller.ts  # Exportação Excel
│   │   │   ├── pedagogico.controller.ts # Cursos, Turmas, Aulas, Cargos, Professores
│   │   │   └── superadmin.controller.ts # Empresas + Admins globais
│   │   ├── middlewares/        # Auth, errorHandler
│   │   ├── utils/              # Prisma client singleton, errors customizados
│   │   ├── __tests__/          # Testes básicos (Jest + Supertest)
│   │   └── server.ts           # Bootstrap da aplicação (CORS, rate limit, health, routes)
│   ├── .env.example            # Template de variáveis de ambiente
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # SPA (React + Vite + TS)
│   ├── src/
│   │   ├── components/         # Atoms & Molecules
│   │   │   └── ProtectedRoute.tsx
│   │   ├── contexts/           # React Context
│   │   │   └── AuthContext.tsx # State machine + branding + localStorage restore
│   │   ├── pages/              # 15 Telas completas
│   │   │   ├── Auth: LoginPage, TrocaSenhaPage
│   │   │   ├── Colaborador: DashboardColaborador, EspelhoPage
│   │   │   ├── Admin: DashboardAdmin, GestaoUsuariosPage, RelatorioDetalhadoPage,
│   │   │   │        EmpresaConfigPage, CursosPage, TurmasPage, AulasPage, CargosPage
│   │   │   └── SuperAdmin: SuperAdminDashboard, SuperAdminEmpresaForm, SuperAdminEmpresaDetail
│   │   ├── services/           # API Client
│   │   │   └── api.ts          # Axios instance + interceptors (auto-refresh 401)
│   │   ├── utils/              # Helpers
│   │   │   └── palette.ts      # CSS Custom Properties dinâmicas
│   │   ├── assets/             # hero.png, react.svg, vite.svg
│   │   ├── App.tsx             # Root + Routes + Providers + Lazy loading
│   │   ├── main.tsx            # Entry point
│   │   ├── global.css          # Tailwind + estilos globais
│   │   └── App.css             # Estilos legados (mínimo)
│   ├── index.html
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts
│   ├── eslint.config.js
│   └── netlify.toml
│
├── docs/                       # Documentação técnica
│   ├── README.md               # Índice da documentação
│   ├── ARCHITECTURE.md         # Arquitetura detalhada (este arquivo tem prioridade)
│   ├── DATABASE.md             # Schema Prisma completo (a criar)
│   ├── API.md                  # Documentação de endpoints (a criar)
│   ├── FRONTEND.md             # Componentes, rotas, estado, serviços (a criar)
│   ├── DEPLOY.md               # Guia de deploy produção (a criar)
│   └── DEVELOPMENT.md          # Padrões, scripts, debugging (a criar)
│
├── sql_scripts/                # Scripts SQL auxiliares (database_init.sql)
├── excel_model/                # Modelos de planilha (Folha Bate Pontos.xlsx)
├── netlify/                    # Config Netlify (edge functions, headers, redirects)
├── deploy/                     # Scripts deploy (deploy.sh, nginx.conf, ecosystem.config.js)
├── .github/workflows/          # CI/CD Pipelines (planejado — vazio)
├── .gitignore
├── ARCHITECTURE.md             # Root — referência para docs/ARCHITECTURE.md
├── DEPLOYMENT_UBUNTU.md        # Manual instalação Ubuntu (legado, migrando para docs/DEPLOY.md)
├── DEPLOYMENT_GCP.md           # Manual GCP (legado)
├── check_api_url.cjs
├── check_frontend.cjs
├── check_js.cjs
├── iniciar_dev.bat
├── netlify.toml
├── package.json                # Workspace root (scripts compartilhados)
├── render.yaml
└── tsconfig.json
```

---

## 🚀 Quick Start (Desenvolvimento)

### Pré-requisitos
- Node.js 20+ (LTS)
- PostgreSQL 15+ (local ou Docker)
- npm 10+ (pnpm **não** usado — package-lock.json padrão)

### 1. Clone e Instale
```bash
git clone https://github.com/SumaqBrDev/BatePontosPadrao.git
cd BatePontosPadrao

# Backend
cd backend
cp .env.example .env
# Edite .env com suas credenciais do PostgreSQL
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed   # Opcional: seed de dados
npm run dev       # http://localhost:3001

# Frontend (novo terminal)
cd ../frontend
cp .env.example .env
npm install
npm run dev       # http://localhost:5173
```

### 2. Variáveis de Ambiente Essenciais

**Backend (.env)**
```env
DATABASE_URL="postgresql://user:***@localhost:5432/batepontos?schema=public"
JWT_ACCESS_SECRET="sua-chave-super-secreta-32-chars-min"
JWT_REFRESH_SECRET="outra-chave-super-secreta-32-chars-min"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"
PORT=3001
NODE_ENV=development
CORS_ORIGINS="http://localhost:5173,https://seu-dominio.com"
FRONTEND_URL="http://localhost:5173"
```

**Frontend (.env)**
```env
VITE_API_URL="http://localhost:3001"
```

---

## 📦 Scripts Principais

### Backend (`cd backend`)
| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia com hot reload (ts-node-dev) |
| `npm run build` | Compila TypeScript → `dist/` (prisma generate + tsc) |
| `npm run start` | Executa build de produção (`node dist/server.js`) |
| `npm run db:generate` | Prisma generate |
| `npm run db:push` | Sincroniza schema com DB (dev, sem migração) |
| `npm run db:migrate` | Cria e aplica migração nomeada (`prisma migrate dev`) |
| `npm run db:studio` | Abre Prisma Studio (GUI) |
| `npm run db:seed` | Popula banco com dados de teste |
| `npm run db:cleanup` | Limpeza de dados (com `--dry-run` opcional) |
| `npm run test` | Jest (testes básicos) |
| `npm run lint` | ESLint (não configurado no backend — pendente) |

### Frontend (`cd frontend`)
| Comando | Descrição |
|---|---|
| `npm run dev` | Vite dev server (HMR) |
| `npm run build` | Build produção → `dist/` (tsc -b + vite build) |
| `npm run preview` | Preview do build local |
| `npm run lint` | ESLint |
| `npm run netlify:build` | Build para Netlify (igual a `build`) |

### Root (`cd BatePontosPadrao`)
| Comando | Descrição |
|---|---|
| `npm run dev:backend` | Inicia backend |
| `npm run dev:frontend` | Inicia frontend |

---

## 🌐 Deploy em Produção

### Arquitetura de Produção
```
Internet → Nginx (443/80) → 
    ├── /api/*     → PM2 (Node.js :3001, cluster mode, workers = CPU cores)
    └── /*         → Static Files (frontend/dist)
```

### Passos Resumidos
1. **Servidor Ubuntu** com Node 20, PostgreSQL 15, Nginx, PM2, Certbot
2. **Clone repo** → `backend/.env` (produção) → `npm install && npm run build`
3. **Prisma Migrate Deploy** → `npx prisma migrate deploy`
4. **PM2** → `pm2 start ecosystem.config.js --env production`
5. **Frontend Build** → `cd frontend && npm run build` → copie `dist/` para `/var/www/batepontos/frontend`
6. **Nginx Config** → Proxy pass `/api` + serve static + SSL (Certbot)
7. **DNS** → Aponte domínio para IP do servidor

> 📖 Guia completo: [`docs/DEPLOY.md`](docs/DEPLOY.md) (em criação — consulte `DEPLOYMENT_UBUNTU.md` e `DEPLOYMENT_GCP.md` no root)

---

## 📚 Documentação Técnica

| Documento | Status | Descrição |
|---|---|---|
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | ✅ Completo | Arquitetura, padrões, fluxos, decisões (ADRs), controllers, routes, pages |
| [`docs/DATABASE.md`](docs/DATABASE.md) | 📋 Planejado | Schema Prisma completo, modelos, enums, índices, relações, RLS |
| [`docs/API.md`](docs/API.md) | 📋 Planejado | Endpoints, auth, payloads, códigos de erro, exemplos |
| [`docs/FRONTEND.md`](docs/FRONTEND.md) | 📋 Planejado | Componentes, rotas, contextos, hooks, serviços, padrões |
| [`docs/DEPLOY.md`](docs/DEPLOY.md) | 📋 Planejado | Passo a passo produção (Ubuntu + Nginx + PM2 + SSL + Netlify) |
| [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) | 📋 Planejado | Padrões de código, git flow, debugging, scripts úteis |
| [`DEPLOYMENT_UBUNTU.md`](DEPLOYMENT_UBUNTU.md) | ✅ Legado | Manual instalação Ubuntu (será migrado para docs/DEPLOY.md) |
| [`DEPLOYMENT_GCP.md`](DEPLOYMENT_GCP.md) | ✅ Legado | Manual GCP (será migrado para docs/DEPLOY.md) |

---

## 🧪 Testes (Status Atual)

| Camada | Ferramenta | Status |
|---|---|---|
| Unit (Backend) | Jest + Supertest | 🟡 Básico (`__tests__/server.test.ts`, `errors.test.ts`) |
| Integration (API) | — | 📋 Planejado |
| E2E (Frontend) | — | 📋 Planejado (Playwright sugerido) |
| Contract (API) | — | 📋 Planejado |

---

## 🤝 Contribuindo

1. Fork o projeto
2. Crie branch: `git checkout -b feat/nova-funcionalidade`
3. Commit convencional: `git commit -m "feat: adiciona relatório de horas extras"`
4. Push: `git push origin feat/nova-funcionalidade`
5. Abra Pull Request

**Padrões obrigatórios:**
- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`)
- TypeScript strict mode
- ESLint + Prettier (config no repo — pendente padronização)
- Testes para novas features (quando infra de teste estiver pronta)

---

## 📄 Licença & Uso Comercial

Este projeto utiliza um modelo de **Licenciamento Duplo (Dual Licensing)**:

1. **Licença Open Source (GNU AGPL v3.0):**
   Você pode usar, estudar, modificar e distribuir este software gratuitamente sob os termos da licença [GNU Affero General Public License v3.0](LICENSE). Se você modificar o código ou utilizá-lo para oferecer um serviço em rede (SaaS), é **obrigatório** disponibilizar o código-fonte completo das suas modificações sob a mesma licença AGPL v3.0.

2. **Licença Comercial (Proprietária):**
   Se você deseja integrar o **Bate Pontos Padrão** em um produto fechado, oferecer como SaaS proprietário sem liberar seu código-fonte ou precisa de suporte dedicado e personalização, entre em contato para adquirir uma **Licença Comercial**:
   * **Contato:** jose.rocah.pe@gmail.com

Consulte os detalhes em [COMMERCIAL_LICENSE.md](COMMERCIAL_LICENSE.md).
---

## 👥 Contato & Suporte

| Canal | Contato |
|---|---|
| **Desenvolvimento** | StratAi Consulting — jose.rocah.pe@gmail.com |
| **Produto (Jumper)** | Pomerode/SC — Tecnologia Educacional |
| **Issues/Bugs** | GitHub Issues (repo privado) |
| **Documentação** | `/docs` deste repositório |

---

> **Última atualização:** 18/07/2026  
> **Versão:** 1.0.0 (em desenvolvimento ativo)  
> **Commit:** `414e206` — docs: add project README and technical documentation
