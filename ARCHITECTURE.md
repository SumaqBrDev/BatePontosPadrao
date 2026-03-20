# Arquitetura do Sistema - Bate Pontos Jumper

Este documento descreve a arquitetura técnica, as tecnologias e a organização do projeto Bate Pontos Jumper.

## 1. Visão Geral

O sistema é uma aplicação web completa (Full Stack) para registro e gestão de ponto eletrônico, composta por um **Frontend** (SPA em React), um **Backend** (API REST em Node.js) e um banco de dados **PostgreSQL**.

## 2. Tecnologias Utilizadas

### Frontend
- **React + Vite**: Framework principal para construção da interface.
- **TypeScript**: Tipagem estática para maior segurança e produtividade.
- **Tailwind CSS**: Estilização baseada em utilitários para design responsivo.
- **Axios**: Cliente HTTP para comunicação com a API.
- **Zod**: Validação de formulários no lado do cliente.

### Backend
- **Node.js + Express**: Servidor de aplicação e roteamento.
- **TypeScript**: Linguagem principal do backend.
- **Prisma ORM**: Mapeamento objeto-relacional para acesso ao banco de dados.
- **Zod**: Validação de esquemas e dados de entrada.
- **JWT (JSON Web Token)**: Autenticação baseada em tokens.
- **Bcrypt**: Criptografia de senhas.
- **Express-Rate-Limit & Helmet**: Segurança e proteção contra ataques.

### Banco de Dados
- **PostgreSQL**: Banco de dados relacional para persistência de dados.

## 3. Estrutura de Arquivos (Project Tree)

```text
bate-pontos-jumper/
├── .env                        # Variáveis globais (Root)
├── package.json                # Scripts Concurrently
├── ARCHITECTURE.md             # Este documento
├── DEPLOYMENT_UBUNTU.md        # Manual de Instalação Ubuntu
├── backend/                    # API Node.js + Prisma
│   ├── prisma/
│   │   ├── schema.prisma       # Modelagem do Banco (Prisma)
│   │   └── migrations/         # Histórico de alterações do DB
│   ├── src/
│   │   ├── controllers/        # Lógica de negócio por módulo
│   │   │   ├── admin.controller.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── excel.controller.ts
│   │   │   └── ponto.controller.ts
│   │   ├── middlewares/        # Interceptadores (Auth, Erros)
│   │   │   ├── auth.ts
│   │   │   └── errorHandler.ts
│   │   ├── routes/             # Endpoints da API
│   │   │   ├── admin.routes.ts
│   │   │   ├── auth.routes.ts
│   │   │   └── ponto.routes.ts
│   │   ├── utils/              # Helper functions e instâncias
│   │   │   ├── errors.ts
│   │   │   └── prisma.ts
│   │   └── server.ts           # Arquivo principal (express)
│   ├── Dockerfile              # Imagem para Docker
│   ├── init_db.js              # Script auxiliar para DB
│   └── package.json            # Scripts de build e comandos
├── frontend/                   # SPA em React + Vite
│   ├── public/                 # Favicon e arquivos estáticos
│   ├── src/
│   │   ├── components/         # Componentes compartilhados
│   │   │   └── ProtectedRoute.tsx
│   │   ├── contexts/           # Gerenciamento de estado (Auth)
│   │   │   └── AuthContext.tsx
│   │   ├── pages/              # Telas da aplicação
│   │   │   ├── DashboardAdmin.tsx
│   │   │   ├── DashboardColaborador.tsx
│   │   │   ├── EspelhoPage.tsx
│   │   │   ├── GestaoUsuariosPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RelatorioDetalhadoPage.tsx
│   │   │   └── TrocaSenhaPage.tsx
│   │   ├── services/           # Integração com API (Axios)
│   │   │   └── api.ts
│   │   ├── App.tsx             # Roteador central
│   │   ├── main.tsx            # Ponto de entrada React
│   │   └── global.css          # Estilos Tailwind e gerais
│   ├── vite.config.ts          # Configuração de build e plugins
│   └── package.json
├── deploy/                     # Configurações de Servidor
│   ├── deploy.sh               # Script de automação
│   ├── nginx.conf              # Arquivo de config Nginx
│   └── ecosystem.config.js     # Configuração para PM2
├── excel_model/                # Modelos de planilha
│   └── Folha Bate Pontos.xlsx
└── sql scripts/                # Inicialização SQL legada/manual
    └── database_init.sql
```

## 4. Organização de Pastas

### Backend (`/backend`)
A estrutura segue um padrão de camadas simplificado:
- `src/routes/`: Define os endpoints da API e vincula-os aos controllers.
- `src/controllers/`: Contém a lógica de negócio e manipulação das requisições.
- `src/middlewares/`: Funções intermediárias (autenticação, tratamento de erros, logs).
- `src/utils/`: Utilitários compartilhados (instância do Prisma, middlewares globais).
- `prisma/`: Esquema do banco de dados (`schema.prisma`) e migrações.

### Frontend (`/frontend`)
- `src/components/`: Componentes React reutilizáveis.
- `src/pages/`: Telas principais da aplicação (Login, Dashboard, Espelho de Ponto).
- `src/services/`: Camada de integração com a API via Axios.
- `src/hooks/`: Hooks customizados para lógica compartilhada.

## 4. Fluxo de Funcionamento

1. **Autenticação**: O usuário realiza login; o backend valida as credenciais e retorna um JWT.
2. **Registro de Ponto**: O frontend envia uma requisição para `/api/ponto/marcar`. O backend valida a sequência (Entrada -> Almoço -> Retorno -> Saída) e registra o horário atual do servidor (Timezone: America/Sao_Paulo).
3. **Persistência**: O Prisma ORM traduz as operações para SQL e as executa no PostgreSQL.
4. **Segurança**: Todas as rotas (exceto login) exigem um token JWT válido. O sistema registra um log de auditoria em caso de edições manuais de ponto.

## 5. Infraestrutura e Deployment
- **Nginx**: Atua como servidor web para os arquivos estáticos do frontend e como balanceador de carga/proxy reverso para o backend.
- **PM2**: Gerenciador de processos Node.js que garante que a API esteja sempre ativa e reinicie em caso de falhas.
- **SSL (Certbot)**: Provê criptografia HTTPS para toda a comunicação.
