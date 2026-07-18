# Bate Pontos Padrão - Documentação do Projeto

Sistema completo de registro e gestão de ponto eletrônico (Full Stack) para a Jumper Escola.

---

## 📋 Visão Geral

| Item | Descrição |
|------|-----------|
| **Nome do Projeto** | Bate Pontos Padrão (Bate Pontos Jumper) |
| **Tipo** | Aplicação Web Full Stack |
| **Stack** | React + TypeScript + Vite (Frontend) / Node.js + Express + TypeScript (Backend) |
| **Banco de Dados** | PostgreSQL + Prisma ORM |
| **Autenticação** | JWT (Access + Refresh Tokens) |
| **Deploy** | Netlify (Frontend) + Servidor Ubuntu/PM2 (Backend) |

---

## 🏗️ Arquitetura

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│    Frontend     │────▶│     Backend     │────▶│   PostgreSQL    │
│  (React + Vite) │     │  (Node/Express) │     │   (Prisma ORM)  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │                       │
        ▼                       ▼                       ▼
   Netlify/Static          Ubuntu Server            PostgreSQL
   Hosting                 + PM2 + Nginx            Database
```

---

## 📁 Estrutura do Projeto

```
BatePontosPadrao/
├── backend/                    # API Node.js + Express
│   ├── src/
│   │   ├── controllers/        # Lógica de negócio
│   │   ├── middlewares/        # Auth, error handling
│   │   ├── routes/             # Endpoints da API
│   │   └── utils/              # Prisma, errors helpers
│   ├── prisma/
│   │   ├── schema.prisma       # Schema do banco
│   │   └── migrations/         # Histórico de migrações
│   └── package.json
├── frontend/                   # SPA React + Vite
│   ├── src/
│   │   ├── components/         # Componentes reutilizáveis
│   │   ├── contexts/           # AuthContext, etc.
│   │   ├── pages/              # Telas (Login, Dashboard, etc.)
│   │   └── services/           # API client (Axios)
│   └── package.json
└── docs/                       # Esta documentação
```

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- Node.js 20+
- PostgreSQL 15+
- npm ou yarn

### Backend
```bash
cd backend
cp .env.example .env          # Configure DATABASE_URL
npm install
npx prisma generate
npx prisma db push
npm run db:seed   # Opcional: seed de dados
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 📚 Documentação Disponível

| Documento | Descrição |
|-----------|-----------|
| [Arquitetura](ARCHITECTURE.md) | Detalhes técnicos da arquitetura |
| [Banco de Dados](DATABASE.md) | Schema Prisma, modelos, relacionamentos |
| [API Backend](API.md) | Endpoints, autenticação, validações |
| [Frontend](FRONTEND.md) | Componentes, rotas, estado, serviços |
| [Deploy](DEPLOY.md) | Deploy em produção (Netlify + Ubuntu/PM2) |
| [Desenvolvimento](DEVELOPMENT.md) | Padrões de código, scripts, debugging |

---

## 👥 Papéis de Usuário

| Tipo | Permissões |
|------|------------|
| `super_admin` | Acesso total, multi-empresa |
| `administrador` | Gestão da empresa, usuários, relatórios |
| `colaborador` | Registro de ponto, espelho próprio |

---

## 🔐 Funcionalidades Principais

- **Autenticação JWT** com refresh token rotation
- **Registro de ponto** com sequência: Entrada → Almoço → Retorno → Saída
- **Validação de jornada** configurável por empresa
- **Espelho de ponto** para colaborador e admin
- **Relatórios detalhados** e exportação Excel
- **Gestão de usuários** (CRUD, cargos, status)
- **Auditoria** de edições manuais de ponto
- **Multi-empresa** (isolamento por `empresaId`)
- **Tema claro/escuro** + responsivo (Tailwind CSS)

---

## 🔗 Links Úteis

- **Frontend (Netlify):** [Configurar após deploy]
- **Backend API:** [Configurar após deploy]
- **Documentação API (Swagger):** `/api/docs` (se configurado)
- **Prisma Studio:** `npx prisma studio` (local)

---

## 📄 Licença

Projeto privado - Jumper Escola / StratAi Consulting