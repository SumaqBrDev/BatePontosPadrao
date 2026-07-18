# BatePontosPadrao — Guia de Desenvolvimento Local

> **Stack:** React 19 + Vite + TypeScript (Frontend) | Express + TypeScript + Prisma + PostgreSQL (Backend)  
> **Idioma do código/interface:** Português (Brasil)  
> **Última atualização:** 2026-07-18

---

## 1. Pré-requisitos

| Ferramenta | Versão mínima | Como instalar |
|------------|---------------|---------------|
| **Node.js** | 20 LTS (recomendado 22+) | [nodejs.org](https://nodejs.org/) ou `nvm install 22` |
| **npm** | 10+ | Vem com Node |
| **PostgreSQL** | 15+ | [postgresql.org](https://www.postgresql.org/download/) ou Docker |
| **Git** | 2.40+ | [git-scm.com](https://git-scm.com/) |

### Verificação rápida

```bash
node --version    # v20+
npm --version     # 10+
psql --version    # 15+
```

---

## 2. Estrutura do Repositório

```
BatePontosPadrao/
├── backend/                 # API Express + Prisma
│   ├── prisma/
│   │   ├── schema.prisma    # Schema do banco (multi-tenant)
│   │   └── seed.ts          # Seed de desenvolvimento
│   ├── src/
│   │   ├── controllers/     # Controllers por domínio
│   │   ├── middlewares/     # auth, errorHandler, rate-limit
│   │   ├── routes/          # Rotas por domínio
│   │   ├── utils/           # prisma client, errors, helpers
│   │   └── server.ts        # Entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/                # React + Vite + Tailwind v4
│   ├── src/
│   │   ├── components/      # ProtectedRoute, UI components
│   │   ├── contexts/        # AuthContext (state machine)
│   │   ├── pages/           # Pages por role (lazy loaded)
│   │   ├── services/        # axios instance + interceptors
│   │   ├── utils/           # palette.ts (tema dinâmico)
│   │   ├── App.tsx          # Rotas + lazy loading
│   │   └── global.css       # Tailwind + CSS variables
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docs/
│   └── DEVELOPMENT.md       # Este arquivo
└── .gitignore
```

---

## 3. Configuração Inicial

### 3.1 Clonar e instalar dependências

```bash
cd C:\openclaw_workspace\Proyectos\BatePontosPadrao

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3.2 Banco de Dados (PostgreSQL)

#### Opção A: PostgreSQL local
```bash
# Criar banco e usuário
psql -U postgres -c "CREATE DATABASE batepontos;"
psql -U postgres -c "CREATE USER batepontos WITH PASSWORD 'senha_segura';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE batepontos TO batepontos;"
```

#### Opção B: Docker (recomendado para dev)
```bash
docker run -d \
  --name batepontos-db \
  -e POSTGRES_DB=batepontos \
  -e POSTGRES_USER=batepontos \
  -e POSTGRES_PASSWORD=senha_segura \
  -p 5432:5432 \
  postgres:16
```

### 3.3 Variáveis de Ambiente

#### Backend (`backend/.env`)
```env
# Database
DATABASE_URL="postgresql://batepontos:senha_segura@localhost:5432/batepontos?schema=public"

# JWT
JWT_ACCESS_SECRET="sua_chave_acesso_super_secreta_32chars_min"
JWT_REFRESH_SECRET="sua_chave_refresh_super_secreta_32chars_min"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# Server
PORT=3002
NODE_ENV=development

# CORS (frontend dev)
CORS_ORIGINS="http://localhost:5173,http://localhost:8082"

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200
```

#### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:3002
```

> **⚠️ Nunca commite arquivos `.env`** — estão no `.gitignore`.

### 3.4 Inicializar Prisma

```bash
cd backend
npx prisma generate          # Gera Prisma Client
npx prisma db push           # Sincroniza schema (dev)
# ou: npx prisma migrate dev --name init  # Cria migração
npx prisma db seed           # Popula dados de teste
```

---

## 4. Rodando o Projeto

### 4.1 Desenvolvimento (concorrente)

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# → http://localhost:3002
# → Health check: http://localhost:3002/health
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# → http://localhost:8082 (proxy /api → localhost:3002)
```

### 4.2 Produção (build + start)

```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

### 4.3 Scripts úteis (alias sugeridos)

Adicione ao seu `~/.bashrc` / `~/.zshrc` / PowerShell profile:

```bash
# Backend
alias bp-dev="cd ~/Proyectos/BatePontosPadrao/backend && npm run dev"
alias bp-build="cd ~/Proyectos/BatePontosPadrao/backend && npm run build"
alias bp-seed="cd ~/Proyectos/BatePontosPadrao/backend && npx prisma db seed"
alias bp-studio="cd ~/Proyectos/BatePontosPadrao/backend && npx prisma studio"
alias bp-migrate="cd ~/Proyectos/BatePontosPadrao/backend && npx prisma migrate dev"
alias bp-push="cd ~/Proyectos/BatePontosPadrao/backend && npx prisma db push"

# Frontend
alias bp-fe="cd ~/Proyectos/BatePontosPadrao/frontend && npm run dev"
alias bp-fe-build="cd ~/Proyectos/BatePontosPadrao/frontend && npm run build"
alias bp-fe-lint="cd ~/Proyectos/BatePontosPadrao/frontend && npm run lint"

# Full stack
alias bp-full="concurrently \"npm run dev\" \"cd ../frontend && npm run dev\""
```

---

## 5. Operações de Banco de Dados (Prisma)

| Comando | Descrição |
|---------|-----------|
| `npx prisma generate` | Gera/atualiza Prisma Client (rode após alterar `schema.prisma`) |
| `npx prisma db push` | Sincroniza schema com DB **sem migração** (apenas dev) |
| `npx prisma migrate dev --name <nome>` | Cria e aplica migração nomeada |
| `npx prisma migrate deploy` | Aplica migrações pendentes (produção) |
| `npx prisma studio` | Abre GUI do banco em `http://localhost:5555` |
| `npx prisma db seed` | Executa `prisma/seed.ts` (dados de teste) |
| `npx prisma validate` | Valida schema sem tocar no DB |
| `npx prisma format` | Formata `schema.prisma` |

### Seed de Desenvolvimento

O seed (`backend/prisma/seed.ts`) cria:

| Perfil | Email | Senha |
|--------|-------|-------|
| **Super Admin** | `superadmin@jumper.com.br` | `Super@123` |
| **Admin Empresa** | `admin@jumper.com.br` | `Admin@123` |
| **Colaboradores** | `maria@jumper.com.br` / `joao@...` / `ana@...` | `Colab@123` |

> **Empresa padrão:** "Jumper Pomerode" (slug: `jumper-pomerode`)

---

## 6. Padrões de Código

### 6.1 TypeScript — Strict Mode

**Backend (`backend/tsconfig.json`):**
```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2020",
    "module": "CommonJS",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "rootDir": "./src",
    "outDir": "./dist"
  }
}
```

**Frontend (`frontend/tsconfig.app.json`):**
```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "verbatimModuleSyntax": true
  }
}
```

> **Regra:** `strict: true` em ambos. Nenhum `any` explícito sem justificativa.

### 6.2 ESLint + Prettier

**Frontend (`frontend/eslint.config.js`):**
- `eslint-plugin-react-hooks`
- `eslint-plugin-react-refresh`
- `typescript-eslint` (recommended)
- Flat config (ESLint 9+)

**Comandos:**
```bash
cd frontend
npm run lint          # Verifica
npm run lint -- --fix # Auto-fix
```

**Backend:** usa `tsc --noEmit` + `eslint` (configurar se necessário).

### 6.3 Convenções de Nomenclatura

| Tipo | Convenção | Exemplo |
|------|-----------|---------|
| Arquivos/Componentes React | PascalCase | `DashboardAdmin.tsx` |
| Funções/Variáveis | camelCase | `getUsuarioById` |
| Constantes | UPPER_SNAKE_CASE | `JWT_ACCESS_SECRET` |
| Types/Interfaces | PascalCase | `AuthPayload`, `UsuarioLogado` |
| Enums (Prisma) | PascalCase | `TipoUsuario`, `StatusPonto` |
| Tabelas (Prisma) | snake_case | `tb_usuarios`, `tb_registros_ponto` |
| Branches Git | `tipo/descricao` | `feat/auth-refresh`, `fix/ponto-calculo` |

---

## 7. Git Workflow

### 7.1 Commits — Conventional Commits

```
<tipo>(<escopo>): <descrição curta>

[corpo opcional]

[rodapé opcional]
```

| Tipo | Uso |
|------|-----|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `chore` | Tarefas de manutenção (deps, configs) |
| `refactor` | Refatoração sem mudança de comportamento |
| `docs` | Documentação |
| `test` | Testes |
| `style` | Formatação (sem lógica) |

**Exemplos:**
```bash
git commit -m "feat(auth): adiciona refresh token com rota /auth/refresh"
git commit -m "fix(ponto): corrige cálculo de horas extras nos feriados"
git commit -m "chore(deps): atualiza prisma para 5.22.0"
```

### 7.2 Branches

| Prefixo | Finalidade |
|---------|------------|
| `main` | Produção (protegida) |
| `develop` | Integração contínua |
| `feat/*` | Features |
| `fix/*` | Bugfixes |
| `chore/*` | Manutenção |
| `hotfix/*` | Correção urgente em prod |

### 7.3 Fluxo recomendado

```bash
git checkout develop
git pull origin develop
git checkout -b feat/nova-funcionalidade

# Desenvolve, commita seguindo conventional commits
git add .
git commit -m "feat(escopo): descrição"

# Push e PR para develop
git push origin feat/nova-funcionalidade
# Abre PR no GitHub → review → merge (squash) → delete branch
```

---

## 8. Padrões Backend (Express + Prisma)

### 8.1 Estrutura de Controllers

```typescript
// backend/src/controllers/auth.controller.ts
import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { UnauthorizedError, ValidationError } from '../utils/errors';

const loginSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  senha: z.string().min(6, 'Senha deve ter ao menos 6 caracteres.'),
});

export async function login(req: Request, res: Response) {
  // 1. Validação Zod (lança ZodError → errorHandler trata)
  const { email, senha } = loginSchema.parse(req.body);

  // 2. Busca no banco (multi-tenant: filtra por deletedAt)
  const usuario = await prisma.usuario.findFirst({
    where: { email: { equals: email, mode: 'insensitive' }, deletedAt: null },
    include: { empresa: { select: { id: true, slug: true } } },
  });

  // 3. Validações de negócio → AppError subclasses
  if (!usuario || !usuario.ativo) {
    throw new UnauthorizedError('E-mail ou senha inválidos.');
  }

  // 4. Lógica de negócio...
  const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
  if (!senhaValida) throw new UnauthorizedError('E-mail ou senha inválidos.');

  // 5. Resposta padronizada
  return res.json({
    sucesso: true,
    dados: { accessToken, refreshToken, usuario: { ... } },
  });
}
```

**Princípios:**
- **Zod** para validação de entrada (schema no topo do arquivo)
- **AppError subclasses** (`NotFoundError`, `UnauthorizedError`, `ForbiddenError`, `ValidationError`, `ConflictError`) para erros de negócio
- **Resposta padronizada:** `{ sucesso: true, dados: ... }` ou erro via `errorHandler`
- **Prisma Client** importado de `../utils/prisma` (singleton)

### 8.2 Validação com Zod

```typescript
// Schema no topo do controller
const createUsuarioSchema = z.object({
  nomeCompleto: z.string().min(2).max(120),
  email: z.string().email(),
  cpf: z.string().length(11).regex(/^\d+$/),
  senha: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  tipo: z.enum(['administrador', 'colaborador']),
  empresaId: z.string().uuid().optional(),
});

// No handler
const data = createUsuarioSchema.parse(req.body);
// ou: createUsuarioSchema.parseAsync(req.body) para async refinements
```

### 8.3 Error Handling Centralizado

**Middleware:** `backend/src/middlewares/errorHandler.ts`

```typescript
// Formato padrão de erro
{
  "sucesso": false,
  "codigo": "VALIDATION_ERROR",
  "mensagem": "Dados inválidos. Verifique os campos enviados.",
  "detalhes": { "email": ["E-mail inválido."] }
}
```

**Tratamento automático:**
- `ZodError` → 422 `VALIDATION_ERROR`
- `AppError` subclasses → statusCode + code definidos na classe
- `Prisma.P2002` (unique constraint) → 409 `CONFLICT`
- `Prisma.P2025` (not found) → 404 `NOT_FOUND`
- Outros → 500 `INTERNAL_ERROR` (detalhes só em dev)

### 8.4 Multi-tenancy Middleware

**Auth Payload** (`backend/src/middlewares/auth.ts`):
```typescript
interface AuthPayload {
  sub: string;                    // usuario_id (UUID)
  tipo: 'super_admin' | 'administrador' | 'colaborador';
  nome: string;
  empresaId: string | null;       // null para super_admin
  empresaSlug?: string | null;    // slug para branding
}
```

**Middlewares de autorização:**
```typescript
// Apenas autenticado
app.use('/api/ponto', autenticar, pontoRoutes);

// Admin ou Super Admin
app.use('/api/admin', autenticar, exigirAdmin, adminRoutes);

// Apenas Super Admin
app.use('/api/super', autenticar, exigirSuperAdmin, superAdminRoutes);
```

**Uso no controller:**
```typescript
export async function listarUsuarios(req: Request, res: Response) {
  const { empresaId, tipo } = req.usuario!; // Garantido por autenticar + exigirAdmin
  
  const usuarios = await prisma.usuario.findMany({
    where: { 
      empresaId,           // Isolamento automático por empresa
      deletedAt: null,
      ...(tipo === 'administrador' ? { tipo: 'colaborador' } : {}), // Admin não vê outros admins
    },
  });
  res.json({ sucesso: true, dados: usuarios });
}
```

### 8.5 Rate Limiting & Segurança

```typescript
// backend/src/server.ts
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  keyGenerator: getRealIp,  // Considera CF-Connecting-IP
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,                  // Mais restritivo para login
});

app.use('/api', limiter);
app.use('/api/auth/login', loginLimiter);
```

**Headers de segurança:** `helmet()`, CORS configurado com origins + patterns (Cloudflare Tunnel).

---

## 9. Padrões Frontend (React 19 + Vite + Tailwind v4)

### 9.1 State Machine de Autenticação

**AuthContext** (`frontend/src/contexts/AuthContext.tsx`) usa **discriminated union**:

```typescript
type AuthState = 
  | { status: 'INICIAL'; isLoading: true }
  | { status: 'NO_AUTH'; isLoading: false }
  | { status: 'RESTORING'; isLoading: true; usuario: UsuarioLogado }
  | { status: 'AUTH_ADMIN'; isLoading: false; usuario: UsuarioLogado; empresaBranding: EmpresaBranding | null }
  | { status: 'AUTH_COLABORADOR'; isLoading: false; usuario: UsuarioLogado; empresaBranding: EmpresaBranding | null }
  | { status: 'AUTH_SUPER_ADMIN'; isLoading: false; usuario: UsuarioLogado };
```

**Vantagens:**
- Estados impossíveis eliminados em tempo de compilação
- `isLoading` e `isAuthenticated` derivados (sem duplicação)
- Transições explícitas no `useEffect` de restauração

### 9.2 Palette Themning Dinâmico

**`frontend/src/utils/palette.ts`** gera CSS custom properties a partir de um hex:

```typescript
// Gera: --color-primary, --color-primary-rgb, --color-primary-bg, etc.
export function applyPalette(hex: string): void { ... }

// Uso no AuthContext:
const aplicarBranding = (branding: EmpresaBranding) => {
  applyPalette(branding.corPrimaria || '#a6d63d');
  if (branding.logoUrl) root.style.setProperty('--logo-url', `url(${branding.logoUrl})`);
};
```

**CSS (`global.css`):**
```css
@theme {
  --color-primary: var(--color-primary, #a6d63d);
  --color-primary-rgb: var(--color-primary-rgb, 166, 214, 61);
  /* ... */
}
```

> **Fallback:** variáveis CSS em `:root` garantem tema padrão (verde Jumper) antes do login.

### 9.3 Lazy Loading de Rotas

**`frontend/src/App.tsx`:**
```typescript
const SuperAdminDashboard = lazy(() => import('./pages/SuperAdminDashboard'));
const CursosPage = lazy(() => import('./pages/CursosPage'));

// Uso com Suspense
<Route 
  path="/super" 
  element={
    <Suspense fallback={<Spinner />}>
      <SuperAdminDashboard />
    </Suspense>
  } 
/>
```

**Páginas lazy-loaded:** SuperAdmin, Cursos, Turmas, Aulas, Cargos (admin-only, menos acessadas).

### 9.4 Protected Routes por Role

**`frontend/src/components/ProtectedRoute.tsx`:**
```typescript
interface Props {
  allowedRoles?: ('super_admin' | 'administrador' | 'colaborador')[];
}

export default function ProtectedRoute({ allowedRoles }: Props) {
  const { isAuthenticated, isLoading, usuario } = useAuth();

  if (isLoading) return <Spinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (allowedRoles && usuario && !allowedRoles.includes(usuario.tipo)) {
    // Redireciona para área correta do usuário
    if (usuario.tipo === 'super_admin') return <Navigate to="/super" replace />;
    if (usuario.tipo === 'administrador') return <Navigate to="/admin" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
```

**Uso nas rotas:**
```tsx
<Route element={<ProtectedRoute allowedRoles={['administrador']} />}>
  <Route path="/admin/usuarios" element={<GestaoUsuariosPage />} />
</Route>
```

### 9.5 Axios Instance + Interceptors

**`frontend/src/services/api.ts`:**
```typescript
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  timeout: 10000,
});

// Request: injeta accessToken
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response: auto-refresh em 401
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      const { data } = await axios.post(`${baseURL}/auth/refresh`, { refreshToken });
      localStorage.setItem('accessToken', data.dados.accessToken);
      error.config.headers.Authorization = `Bearer ${data.dados.accessToken}`;
      return api(error.config);
    }
    return Promise.reject(error);
  }
);
```

### 9.6 Formulários + Validação

- **React Hook Form** + **Zod** (`@hookform/resolvers/zod`)
- Schema Zod compartilhado entre front/back quando possível

```typescript
const schema = z.object({
  nome: z.string().min(2),
  email: z.string().email(),
  senha: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
});

const form = useForm<FormData>({ resolver: zodResolver(schema) });
```

---

## 10. Testes

### 10.1 Backend — Jest + Supertest

**Config:** `backend/package.json`
```json
{
  "scripts": { "test": "jest" },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "roots": ["<rootDir>/src"],
    "testMatch": ["**/__tests__/**/*.test.ts"]
  }
}
```

**Estrutura:**
```
backend/src/
├── __tests__/
│   ├── auth.test.ts
│   ├── ponto.test.ts
│   └── utils/
└── utils/
    └── testSetup.ts     # beforeAll: prisma test db, afterAll: cleanup
```

**Exemplo de teste:**
```typescript
// backend/src/__tests__/auth.test.ts
import request from 'supertest';
import app from '../server';
import prisma from '../utils/prisma';

describe('POST /api/auth/login', () => {
  beforeAll(async () => {
    await prisma.usuario.deleteMany();
    // Cria usuário de teste via seed helper
  });

  it('retorna 200 e tokens com credenciais válidas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@jumper.com.br', senha: 'Admin@123' })
      .expect(200);

    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados.accessToken).toBeDefined();
    expect(res.body.dados.refreshToken).toBeDefined();
  });

  it('retorna 401 com senha inválida', async () => {
    await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@jumper.com.br', senha: 'errada' })
      .expect(401);
  });
});
```

**Rodar testes:**
```bash
cd backend
npm test              # Todos
npm test -- --watch   # Watch mode
npm test -- --coverage
```

### 10.2 Frontend — Testing Strategy (futuro)

- **Vitest** + **React Testing Library** para unit/integration
- **Playwright** para E2E (login, fluxos críticos)
- Mock Service Worker (MSW) para mockar API

---

## 11. Debugging & Ferramentas

### 11.1 Prisma Studio
```bash
cd backend
npx prisma studio
# → http://localhost:5555
```
- Visualiza/edita dados
- Útil para verificar seed, relações multi-tenant

### 11.2 Logs Backend
```bash
# Development (morgan 'dev')
npm run dev

# Produção (morgan 'combined')
NODE_ENV=production npm start
```
- `console.error` no `errorHandler` mostra stack trace completo
- Rate limit logs: `Muitas requisições...`

### 11.3 Network Tab (Frontend)
- Verifique `Authorization: Bearer <token>` nos headers
- 401 → interceptor tenta refresh → 2ª request com novo token
- Erros de validação: `422` + `detalhes` com fieldErrors do Zod

### 11.4 React DevTools
- Inspeciona `AuthContext` → estado da state machine
- Verifica `empresaBranding` aplicado
- Profiler para lazy loading chunks

### 11.5 Variáveis de Ambiente (Debug)

```bash
# Backend
DEBUG=express:* npm run dev        # Logs do Express
NODE_ENV=development npm run dev   # Logs detalhados de erro

# Frontend
VITE_API_URL=http://localhost:3002 npm run dev
```

---

## 12. Variáveis de Ambiente — Referência Completa

### Backend (`backend/.env`)

| Variável | Obrigatória | Padrão | Descrição |
|----------|-------------|--------|-----------|
| `DATABASE_URL` | ✅ | — | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | ✅ | — | Chave HS256 para access token (≥32 chars) |
| `JWT_REFRESH_SECRET` | ✅ | — | Chave HS256 para refresh token (≥32 chars) |
| `JWT_ACCESS_EXPIRY` | ❌ | `15m` | Expiração access token |
| `JWT_REFRESH_EXPIRY` | ❌ | `7d` | Expiração refresh token |
| `PORT` | ❌ | `3002` | Porta do servidor |
| `NODE_ENV` | ❌ | `development` | `development` \| `production` \| `test` |
| `CORS_ORIGINS` | ❌ | `http://localhost:5173` | Origins permitidos (comma-separated) |
| `RATE_LIMIT_WINDOW_MS` | ❌ | `900000` | Janela rate limit (ms) |
| `RATE_LIMIT_MAX` | ❌ | `200` | Max requests/janela |

### Frontend (`frontend/.env`)

| Variável | Obrigatória | Padrão | Descrição |
|----------|-------------|--------|-----------|
| `VITE_API_URL` | ✅ | `http://localhost:3001` | URL base da API (sem `/api`) |

---

## 13. Scripts Úteis — Resumo

### Backend
```bash
npm run dev              # ts-node-dev --respawn (watch)
npm run build            # prisma generate + tsc
npm start                # node dist/server.js
npm run db:generate      # prisma generate
npm run db:push          # prisma db push (dev)
npm run db:migrate       # prisma migrate dev
npm run db:studio        # prisma studio
npm run db:seed          # prisma db seed
npm run db:cleanup       # Script de limpeza (dry-run: --dry-run)
npm test                 # Jest
```

### Frontend
```bash
npm run dev              # Vite dev server (port 8082)
npm run build            # tsc -b && vite build
npm run lint             # ESLint flat config
npm run preview          # Vite preview (dist)
```

---

## 14. Troubleshooting Comum

| Problema | Causa Provável | Solução |
|----------|----------------|---------|
| `P1001: Can't reach database` | PostgreSQL não rodando / URL errada | `docker ps`, verifique `DATABASE_URL` |
| `JWT_SECRET não definido` | `.env` não carregado | Verifique `dotenv/config` no topo do `server.ts` |
| `CORS error` no frontend | Origin não listado | Adicione em `CORS_ORIGINS` ou use pattern Cloudflare |
| `401 Unauthorized` recorrente | Refresh token expirado/inválido | `localStorage.clear()` → login novamente |
| `PrismaClientKnownRequestError P2002` | Unique constraint (email, slug, cpf) | Trate no controller ou valide antes |
| `Module not found` após `npm install` | Cache Vite/TS | `rm -rf node_modules .vite dist && npm install` |
| Tema não aplica no login | `resetPalette()` chamado | Login usa tema fixo (verde) — é intencional |

---

## 15. Deploy (Visão Geral)

### Backend → Netlify Functions / Railway / Render
- `npm run build` → `dist/server.js`
- Variáveis de ambiente no painel do provedor
- `DATABASE_URL` (managed PostgreSQL: Neon, Supabase, Railway)
- Health check: `GET /health`

### Frontend → Netlify / Vercel
- Build command: `npm run build`
- Output: `dist`
- `VITE_API_URL` = URL do backend produção
- Redirects SPA: `/* /index.html 200`

### Netlify MCP (configurado no projeto)
```bash
# Já vinculado via netlify mcp services updater
netlify deploy --prod
```

---

## 16. Checklist de Qualidade (PR Ready)

- [ ] `npm run lint` (frontend) passa sem erros
- [ ] `npx tsc --noEmit` (backend + frontend) sem erros de tipo
- [ ] `npm test` (backend) passa
- [ ] Commits seguem Conventional Commits
- [ ] Branch nomeada corretamente (`feat/`, `fix/`, etc.)
- [ ] `.env` **não** commitado
- [ ] `prisma generate` rodado após alterar schema
- [ ] Migração criada se alteração em produção (`prisma migrate dev`)
- [ ] Seed roda sem erros (`npm run db:seed`)
- [ ] Documentação atualizada se mudou API/contrato

---

## 17. Recursos e Referências

- **Prisma Docs:** https://www.prisma.io/docs
- **Express + TypeScript:** https://github.com/typescript-cheatsheets/react#typescript--express
- **Zod:** https://zod.dev/
- **React Hook Form + Zod:** https://react-hook-form.com/get-started/#ZodResolver
- **Tailwind v4:** https://tailwindcss.com/docs
- **Vite:** https://vite.dev/guide/
- **Jest + Supertest:** https://github.com/ladjs/supertest
- **Conventional Commits:** https://www.conventionalcommits.org/pt-br/

---

> **Dica:** Mantenha este arquivo atualizado conforme o projeto evolui.  
> Para dúvidas rápidas: `grep -r "TODO" backend/src frontend/src` mostra pendências conhecidas.