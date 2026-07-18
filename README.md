# Bate Pontos Padrão — Sistema de Controle de Ponto Eletrônico

> **Sistema completo de gestão de ponto e jornada de trabalho** para empresas, escolas e instituições.  
> Multi-empresa, multi-usuário, com auditoria completa, relatórios e conformidade com a legislação trabalhista brasileira (Portaria 671/2021).

---

## 🎯 Visão Geral

O **Bate Pontos Padrão** é uma solução full-stack moderna para controle de ponto eletrônico, desenvolvida para atender às necessidades de:
- **Escolas e instituições de ensino** (gestão de professores, colaboradores administrativos, turmas)
- **Empresas de médio/grande porte** (multi-filial, turnos, jornadas flexíveis)
- **Escritórios de contabilidade/DP** que precisam auditar e exportar espelhos de ponto

**Stack:** React 19 + TypeScript + Vite 8 (Frontend) • Node.js 20 + Express + TypeScript (Backend) • PostgreSQL 15 + Prisma ORM

---

## ✨ Funcionalidades Principais

### 🔐 Autenticação & Segurança
| Funcionalidade | Detalhes |
|---|---|
| **JWT Access + Refresh Tokens** | Access token (15 min) em memória, Refresh token (7 dias) em cookie HttpOnly + rotação automática |
| **Proteção de rotas** | Middleware de autenticação + autorização baseada em roles (`super_admin`, `administrador`, `colaborador`) |
| **Rate Limiting** | Global (100 req/15min) + Login (5 tentativas/15min) |
| **Headers de Segurança** | Helmet.js (CSP, HSTS, X-Frame-Options, Referrer-Policy) |
| **CORS Restrito** | Origem permitida configurável via env |
| **Hash de Senhas** | Bcrypt cost 12 |
| **Auditoria Completa** | Log de todas as edições manuais de ponto com usuário, IP, valor anterior/novo |

### 👥 Gestão de Usuários & Multi-Empresa
| Funcionalidade | Detalhes |
|---|---|
| **Multi-tenancy nativo** | Isolamento por `empresa_id` em todas as tabelas; `super_admin` vê tudo |
| **Hierarquia de Papéis** | `super_admin` > `administrador` (por empresa) > `colaborador` |
| **CRUD de Usuários** | Cadastro, edição, ativação/inativação, reset de senha, atribuição de cargo |
| **Campos Obrigatórios** | Nome, CPF (único), Email (único), Senha, Tipo, Cargo, Empresa |
| **Validação CPF/CNPJ** | Algoritmo oficial brasileiro (módulo 11) |
| **Importação em Lote** | CSV/Excel para onboarding de colaboradores |

### ⏰ Controle de Ponto (Core)
| Funcionalidade | Regras de Negócio |
|---|---|
| **4 Marcações Obrigatórias** | Entrada → Saída Almoço → Retorno Almoço → Saída |
| **Sequência Forçada** | Não permite pular etapas; validação no backend |
| **Uma marcação por tipo/dia** | Unique index `(usuario_id, data_registro)` |
| **Timezone Brasil** | `America/Sao_Paulo` — horário do servidor confiável |
| **Status Automático** | `verde` (completo), `amarelo` (1 falta), `vermelho` (2+ faltas), `incompleto` (só entrada) |
| **Tolerância Configurável** | Por empresa: tolerância de entrada/saída, intervalo mínimo de almoço |
| **Marcar Ponto Offline (PWA)** | *Roadmap* — Service Worker + sincronização posterior |

### 📊 Espelho de Ponto & Relatórios
| Relatório | Descrição |
|---|---|
| **Espelho Individual** | Visualização mensal com status por dia, total de horas, horas extras, faltas |
| **Espelho da Equipe** | Visão gerencial (admin) com filtros por cargo, período, status |
| **Horas Extras** | Cálculo automático baseado na jornada configurada (ex: 44h/sem, 8h/dia) |
| **Banco de Horas** | Saldo acumulado (positivo/negativo) com validade configurável |
| **Exportação Excel** | Layout pronto para contabilidade/DP (cabeçalhos ABNT, colunas fixas) |
| **Exportação PDF** | Espelho formatado para assinatura física/digital |
| **Filtros Avançados** | Período, usuário, cargo, status, tipo de jornada |

### ⚙️ Configurações por Empresa
| Configuração | Padrão | Personalizável |
|---|---|---|
| Jornada semanal | 44h | ✅ |
| Jornada diária | 8h | ✅ |
| Tolerância entrada | 10 min | ✅ |
| Tolerância saída | 10 min | ✅ |
| Intermínimo almoço | 60 min | ✅ |
| Intermáximo almoço | 120 min | ✅ |
| Horário noturno | 22h–5h | ✅ |
| Feriados nacionais/estaduais/municipais | Base IBGE | ✅ (importação CSV) |
| Regras de hora extra | 50% / 100% / adicional noturno | ✅ |

### 🏫 Módulo Acadêmico (Escolas)
| Entidade | Relacionamento |
|---|---|
| **Cursos** | 1:N Turmas, 1:N Disciplinas |
| **Turmas** | N:M Alunos, N:1 Professor Responsável |
| **Disciplinas** | N:M Professores, 1:N Aulas |
| **Aulas** | Agenda semanal, carga horária, professor, turma, disciplina |
| **Professores** | Múltiplos cargos, grade de horários, conflitos de horário |

> *Este módulo permite gerar automaticamente a jornada esperada do professor baseada na grade de aulas, facilitando a conferência do ponto.*

---

## 🛠 Stack Tecnológico

### Frontend
| Tech | Versão | Papel |
|---|---|---|
| React | 19 | UI Library |
| TypeScript | 5.7 | Type Safety |
| Vite | 8 | Build Tool + Dev Server |
| React Router | 7 | SPA Routing |
| Tailwind CSS | 4 | Utility-first Styling (CSS-first, no runtime) |
| React Hook Form | 7 | Form Management |
| Zod | 3 | Schema Validation |
| Axios | 1.7 | HTTP Client + Interceptors |
| Lucide React | 0.4 | Icons |
| date-fns | 4 | Date Manipulation (locale pt-BR) |
| clsx + tailwind-merge | - | ClassName Utilities |

### Backend
| Tech | Versão | Papel |
|---|---|---|
| Node.js | 20 LTS | Runtime |
| Express | 5 | Web Framework |
| TypeScript | 5.7 | Type Safety |
| Prisma ORM | 6 | Database Access + Migrations |
| PostgreSQL | 15+ | Primary Database |
| jsonwebtoken | 9 | JWT Sign/Verify |
| bcryptjs | 2 | Password Hashing |
| Zod | 3 | Request Validation |
| Helmet | 8 | Security Headers |
| CORS | 2.8 | Cross-Origin Resource Sharing |
| express-rate-limit | 7 | Rate Limiting |
| express-async-errors | 3 | Async Error Handling |
| cookie-parser | 1.4 | Cookie Parsing |
| dotenv | 16 | Env Config |

### DevOps & Deploy
| Ferramenta | Uso |
|---|---|
| **Nginx** | Reverse Proxy + SSL (Certbot) + Static Files |
| **PM2** | Process Manager (cluster mode, auto-restart, logs) |
| **GitHub Actions** | CI/CD (lint, typecheck, test, build, deploy) |
| **Netlify** | Frontend Preview Deploys + Production |
| **Ubuntu Server 22.04/24.04** | Host do Backend + DB |

---

## 📁 Estrutura do Projeto

```
BatePontosPadrao/
├── backend/                    # API REST (Node.js + Express + TS)
│   ├── prisma/
│   │   ├── schema.prisma       # Schema do banco (modelos, enums, índices)
│   │   └── migrations/         # Histórico de migrações
│   ├── src/
│   │   ├── routes/             # Definição de rotas (auth, ponto, admin, relatorios)
│   │   ├── controllers/        # Lógica de negócio por domínio
│   │   ├── middlewares/        # Auth, errorHandler, validation, rateLimit
│   │   ├── utils/              # Prisma client, errors, helpers
│   │   └── server.ts           # Bootstrap da aplicação
│   ├── .env.example            # Template de variáveis de ambiente
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # SPA (React + Vite + TS)
│   ├── src/
│   │   ├── components/         # Atoms & Molecules (Button, Input, Card, Modal...)
│   │   ├── pages/              # Telas completas (Login, Dashboard, Relatórios...)
│   │   ├── contexts/           # React Context (Auth, Theme)
│   │   ├── hooks/              # Custom hooks (useAuth, usePonto, useDebounce...)
│   │   ├── services/           # API Client (axios instance + interceptors)
│   │   ├── types/              # Tipos compartilhados (User, Ponto, Empresa...)
│   │   ├── utils/              # Helpers (date, format, validation)
│   │   ├── App.tsx             # Root + Routes + Providers
│   │   └── main.tsx            # Entry point
│   ├── index.html
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.ts
│
├── docs/                       # Documentação técnica
│   ├── README.md               # Este arquivo (visão geral)
│   ├── ARCHITECTURE.md         # Arquitetura detalhada
│   ├── DATABASE.md             # Schema Prisma completo
│   ├── API.md                  # Documentação de endpoints
│   ├── FRONTEND.md             # Componentes, rotas, estado
│   ├── DEPLOY.md               # Guia de deploy produção
│   └── DEVELOPMENT.md          # Padrões, scripts, debugging
│
├── sql_scripts/                # Scripts SQL auxiliares (seeds, views, functions)
├── netlify/                    # Config Netlify (edge functions, headers, redirects)
├── .github/workflows/          # CI/CD Pipelines
├── .gitignore
└── package.json                # Workspace root (scripts compartilhados)
```

---

## 🚀 Quick Start (Desenvolvimento)

### Pré-requisitos
- Node.js 20+ (LTS)
- PostgreSQL 15+ (local ou Docker)
- pnpm 9+ (recomendado) ou npm 10+

### 1. Clone e Instale
```bash
git clone https://github.com/seu-org/batepontospadrao.git
cd batepontospadrao

# Backend
cd backend
cp .env.example .env
# Edite .env com suas credenciais do PostgreSQL
pnpm install
pnpm prisma generate
pnpm prisma migrate dev --name init
pnpm run dev          # http://localhost:3001

# Frontend (novo terminal)
cd ../frontend
cp .env.example .env
pnpm install
pnpm run dev          # http://localhost:5173
```

### 2. Variáveis de Ambiente Essenciais

**Backend (.env)**
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/batepontos?schema=public"
JWT_ACCESS_SECRET="sua-chave-super-secreta-256-bits"
JWT_REFRESH_SECRET="outra-chave-super-secreta-256-bits"
JWT_ACCESS_EXPIRES="15m"
JWT_REFRESH_EXPIRES="7d"
PORT=3001
NODE_ENV=development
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
| `pnpm run dev` | Inicia com hot reload (ts-node-dev) |
| `pnpm run build` | Compila TypeScript → `dist/` |
| `pnpm run start` | Executa build de produção (`node dist/server.js`) |
| `pnpm run db:push` | Sincroniza schema com DB (dev, sem migração) |
| `pnpm run db:migrate` | Cria e aplica migração nomeada |
| `pnpm run db:studio` | Abre Prisma Studio (GUI) |
| `pnpm run db:seed` | Popula banco com dados de teste |
| `pnpm run lint` | ESLint |
| `pnpm run typecheck` | tsc --noEmit |

### Frontend (`cd frontend`)
| Comando | Descrição |
|---|---|
| `pnpm run dev` | Vite dev server (HMR) |
| `pnpm run build` | Build produção → `dist/` |
| `pnpm run preview` | Preview do build local |
| `pnpm run lint` | ESLint + Prettier check |
| `pnpm run typecheck` | tsc --noEmit |

---

## 🌐 Deploy em Produção

### Arquitetura de Produção
```
Internet → Nginx (443/80) → 
    ├── /api/*     → PM2 (Node.js :3001, cluster mode, 4 workers)
    └── /*         → Static Files (frontend/dist)
```

### Passos Resumidos
1. **Servidor Ubuntu** com Node 20, PostgreSQL 15, Nginx, PM2, Certbot
2. **Clone repo** → `backend/.env` (produção) → `pnpm install && pnpm run build`
3. **Prisma Migrate Deploy** → `pnpm prisma migrate deploy`
4. **PM2** → `pm2 start ecosystem.config.cjs --env production`
5. **Frontend Build** → `cd frontend && pnpm run build` → copie `dist/` para `/var/www/batepontos/frontend`
6. **Nginx Config** → Proxy pass `/api` + serve static + SSL (Certbot)
7. **DNS** → Aponte domínio para IP do servidor

> 📖 Guia completo: [`docs/DEPLOY.md`](docs/DEPLOY.md)

---

## 📚 Documentação Técnica

| Documento | Descrição |
|---|---|
| [`ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Arquitetura, padrões, fluxos, decisões (ADRs) |
| [`DATABASE.md`](docs/DATABASE.md) | Schema Prisma completo, modelos, enums, índices, RLS |
| [`API.md`](docs/API.md) | Endpoints, auth, payloads, códigos de erro, exemplos |
| [`FRONTEND.md`](docs/FRONTEND.md) | Componentes, rotas, contextos, hooks, serviços, padrões |
| [`DEPLOY.md`](docs/DEPLOY.md) | Passo a passo produção (Ubuntu + Nginx + PM2 + SSL) |
| [`DEVELOPMENT.md`](docs/DEVELOPMENT.md) | Padrões de código, git flow, debugging, scripts úteis |

---

## 🧪 Testes (Roadmap)

| Camada | Ferramenta | Status |
|---|---|---|
| Unit (Backend) | Vitest + Supertest | 📋 Planejado |
| Integration (API) | Vitest + Testcontainers | 📋 Planejado |
| E2E (Frontend) | Playwright | 📋 Planejado |
| Contract (API) | Pact | 📋 Planejado |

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
- ESLint + Prettier (config no repo)
- Testes para novas features (quando infra de teste estiver pronta)

---

## 📄 Licença

**Proprietário — Jumper Escola / StratAi Consulting**  
Uso restrito a clientes e parceiros autorizados.  
Não distribuir, copiar ou modificar sem autorização prévia por escrito.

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