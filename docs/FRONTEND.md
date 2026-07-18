# BatePontosPadrao - Frontend Documentation

> **Tech Stack**: React 19 + Vite 8 + TypeScript + Tailwind CSS v4 + React Router 7
> **Language**: Português do Brasil
> **Project**: BatePontosApp — Sistema de Ponto Eletrônico

---

## 1. Architecture Overview

### 1.1 Stack Summary

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | React | 19.2.4 | UI library with concurrent features |
| Build Tool | Vite | 8.0.0 | Fast dev server & bundler |
| Language | TypeScript | ~5.9.3 | Type safety |
| Styling | Tailwind CSS | 4.2.2 | Utility-first CSS (CSS-first config) |
| Routing | React Router DOM | 7.13.1 | SPA routing with lazy loading |
| Forms | React Hook Form + Zod | 7.71.2 / 4.3.6 | Form validation |
| HTTP | Axios | 1.13.6 | API client with interceptors |
| Icons | Lucide React | 0.577.0 | SVG icons |
| Date Utils | date-fns | 4.1.0 | Date formatting (pt-BR locale) |
| Export | xlsx | 0.18.5 | Excel export (backend-generated) |

### 1.2 Project Structure

```
frontend/
├── public/                     # Static assets
├── src/
│   ├── main.tsx               # App entry point
│   ├── App.tsx                # Routes + providers + lazy loading
│   ├── global.css             # Tailwind v4 imports + global styles
│   ├── index.css              # CSS custom properties (design tokens)
│   ├── vite-env.d.ts          # Vite types
│   │
│   ├── contexts/
│   │   └── AuthContext.tsx    # Auth state machine + branding
│   │
│   ├── services/
│   │   └── api.ts             # Axios instance + interceptors
│   │
│   ├── utils/
│   │   └── palette.ts         # Dynamic theming (CSS custom props)
│   │
│   ├── components/
│   │   ├── ProtectedRoute.tsx # Route guard by role
│   │   └── (shared UI components)
│   │
│   └── pages/                 # 15 pages (see §7)
│       ├── LoginPage.tsx
│       ├── DashboardColaborador.tsx
│       ├── DashboardAdmin.tsx
│       ├── EspelhoPage.tsx
│       ├── TrocaSenhaPage.tsx
│       ├── GestaoUsuariosPage.tsx
│       ├── RelatorioDetalhadoPage.tsx
│       ├── EmpresaConfigPage.tsx
│       ├── SuperAdminDashboard.tsx
│       ├── SuperAdminEmpresaForm.tsx
│       ├── SuperAdminEmpresaDetail.tsx
│       ├── CursosPage.tsx
│       ├── TurmasPage.tsx
│       ├── AulasPage.tsx
│       └── CargosPage.tsx
│
├── netlify.toml               # Deploy config (at repo root)
├── vite.config.ts             # Vite + Tailwind + proxy
├── package.json
├── tsconfig.json
└── index.html
```

---

## 2. Routing Structure

### 2.1 Route Map (from `App.tsx`)

| Path | Component | Auth | Roles | Lazy |
|------|-----------|------|-------|------|
| `/login` | `LoginPage` | Public | — | No |
| `/dashboard` | `DashboardColaborador` | ✅ | `colaborador`, `administrador` | No |
| `/espelho` | `EspelhoPage` | ✅ | `colaborador`, `administrador` | No |
| `/trocar-senha` | `TrocaSenhaPage` | ✅ | `colaborador`, `administrador` | No |
| `/admin` | `DashboardAdmin` | ✅ | `administrador` | No |
| `/admin/usuarios` | `GestaoUsuariosPage` | ✅ | `administrador` | No |
| `/admin/relatorio` | `RelatorioDetalhadoPage` | ✅ | `administrador` | No |
| `/admin/empresa/config` | `EmpresaConfigPage` | ✅ | `administrador` | No |
| `/admin/cursos` | `CursosPage` | ✅ | `administrador` | ✅ |
| `/admin/cursos/:id` | `AulasPage` | ✅ | `administrador` | ✅ |
| `/admin/turmas` | `TurmasPage` | ✅ | `administrador` | ✅ |
| `/admin/cargos` | `CargosPage` | ✅ | `administrador` | ✅ |
| `/super` | `SuperAdminDashboard` | ✅ | `super_admin` | ✅ |
| `/super/empresas/nova` | `SuperAdminEmpresaForm` | ✅ | `super_admin` | ✅ |
| `/super/empresas/:id` | `SuperAdminEmpresaDetail` | ✅ | `super_admin` | ✅ |
| `/` | Redirect → `/login` | — | — | — |
| `*` | Redirect → `/login` | — | — | — |

### 2.2 Route Guards

- **`ProtectedRoute`** (`components/ProtectedRoute.tsx`): Wraps routes with `allowedRoles` prop. Checks `useAuth()` for `isAuthenticated` and `usuario.tipo`.
- **`AuthProvider`**: Wraps entire app; provides `usuario`, `isLoading`, `isAuthenticated`, `empresaBranding`, `login`, `logout`, `loadEmpresaBranding`.
- **Redirect Logic**: Unauthenticated → `/login`; Wrong role → Redirect to role-appropriate dashboard.

---

## 3. AuthContext — State Machine

### 3.1 State Definition (`AuthContext.tsx`)

```typescript
type AuthState =
  | { status: 'INICIAL';       isLoading: true  }
  | { status: 'NO_AUTH';       isLoading: false }
  | { status: 'RESTORING';     isLoading: true;  usuario: UsuarioLogado }
  | { status: 'AUTH_ADMIN';    isLoading: false; usuario: UsuarioLogado; empresaBranding: EmpresaBranding | null }
  | { status: 'AUTH_COLABORADOR'; isLoading: false; usuario: UsuarioLogado; empresaBranding: EmpresaBranding | null }
  | { status: 'AUTH_SUPER_ADMIN'; isLoading: false; usuario: UsuarioLogado };
```

### 3.2 State Transitions

```
INICIAL ──(localStorage check)──► NO_AUTH
       │
       └──(user+token found)──► RESTORING ──(role check)──► AUTH_SUPER_ADMIN
                                                                    │
                                                                    ├──(administrador)──► AUTH_ADMIN ──(loadEmpresaBranding)──► AUTH_ADMIN (branding loaded)
                                                                    │
                                                                    └──(colaborador)────► AUTH_COLABORADOR
```

### 3.3 Key Behaviors

| Trigger | Action |
|---------|--------|
| App mount | Read `localStorage['usuario']` + `accessToken` → `RESTORING` or `NO_AUTH` |
| Login success | Store tokens + user → transition by `tipo` |
| Admin login | Call `loadEmpresaBranding()` → fetch `/admin/empresa` → apply palette via `applyPalette()` |
| Super Admin login | Call `resetarBranding()` → force default BatePontosApp green |
| Logout | `api.post('/auth/logout')` → `localStorage.clear()` → `resetarBranding()` → `NO_AUTH` |
| Token refresh (401) | Interceptor in `api.ts` retries with `refreshToken` |

### 3.4 Branding System

- **Super Admin**: Always uses default `#a6d63d` (BatePontosApp green)
- **Admin / Colaborador**: Loads company-specific `corPrimaria`, `logoUrl` from `/admin/empresa`
- **Palette Application**: `applyPalette(hex)` sets CSS custom properties on `:root` (see §5)

---

## 4. API Service (`services/api.ts`)

### 4.1 Axios Instance

```typescript
const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:3001') + '/api',
  timeout: 10000,
});
```

### 4.2 Request Interceptor

- Injects `Authorization: Bearer <accessToken>` from `localStorage` on every request.

### 4.3 Response Interceptor — Auto Refresh on 401

```typescript
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) { clearStorage(); redirectLogin(); return reject; }
      try {
        const { data } = await axios.post(`${baseURL}/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', data.dados.accessToken);
        original.headers.Authorization = `Bearer ${data.dados.accessToken}`;
        return api(original); // retry original request
      } catch {
        clearStorage(); redirectLogin(); return reject;
      }
    }
    return Promise.reject(error);
  }
);
```

### 4.4 Key Endpoints Used

| Method | Path | Used By |
|--------|------|---------|
| POST | `/auth/login` | `LoginPage` |
| POST | `/auth/logout` | `AuthContext.logout` |
| POST | `/auth/refresh` | Interceptor |
| PATCH | `/auth/password` | `TrocaSenhaPage` |
| GET | `/ponto/hoje` | `DashboardColaborador` |
| POST | `/ponto/marcar` | `DashboardColaborador` |
| GET | `/ponto/espelho` | `EspelhoPage` |
| PATCH | `/ponto/editar/:id` | `EspelhoPage` |
| POST | `/ponto/adicionar-dia` | `EspelhoPage` |
| GET | `/ponto/exportar-excel` | `EspelhoPage`, `RelatorioDetalhadoPage` |
| GET | `/admin/relatorio/geral` | `DashboardAdmin` |
| GET | `/admin/relatorio/detalhado` | `RelatorioDetalhadoPage` |
| POST | `/admin/relatorio/preencher-faltantes` | `RelatorioDetalhadoPage` |
| GET | `/admin/empresa` | `AuthContext.loadEmpresaBranding`, `DashboardAdmin`, `EmpresaConfigPage` |
| PATCH | `/admin/empresa` | `EmpresaConfigPage` |
| GET | `/admin/usuarios` | `GestaoUsuariosPage` |
| POST | `/admin/usuarios` | `GestaoUsuariosPage` (modal) |
| PATCH | `/admin/usuarios/:id` | `GestaoUsuariosPage` (modal) |
| POST | `/auth/admin/reset-password/:id` | `GestaoUsuariosPage` (modal) |
| GET | `/admin/cursos` | `CursosPage` |
| GET | `/admin/cursos/:id` | `AulasPage` |
| GET | `/admin/turmas` | `TurmasPage` |
| GET | `/admin/cargos` | `CargosPage` |
| GET | `/super/empresas` | `SuperAdminDashboard` |
| POST | `/super/empresas` | `SuperAdminEmpresaForm` |
| GET | `/super/empresas/:id` | `SuperAdminEmpresaDetail` |
| PATCH | `/super/empresas/:id` | `SuperAdminEmpresaDetail` |
| DELETE | `/super/empresas/:id` | `SuperAdminEmpresaDetail` |
| DELETE | `/super/empresas/:id/permanente` | `SuperAdminEmpresaDetail` |

---

## 5. Palette System — Dynamic Theming (`utils/palette.ts`)

### 5.1 ColorPalette Interface

```typescript
interface ColorPalette {
  primary: string;         // Original hex (e.g., "#a6d63d")
  primaryRgb: string;      // "166, 214, 61"
  primaryBg: string;       // rgba(..., 0.15)
  primaryHover: string;    // rgba(..., 0.85)
  primaryRing: string;     // rgba(..., 0.5) — focus rings
  primaryText: string;     // "#ffffff" or "#000000" (contrast)
  primaryBorder: string;   // rgba(..., 0.3)
}
```

### 5.2 Functions

| Function | Purpose |
|----------|---------|
| `hexToRgb(hex)` | "#a6d63d" → "166, 214, 61" |
| `getLuminance(hex)` | Relative luminance (0–1) for contrast calc |
| `shouldUseLightText(hex)` | Returns true if text should be white |
| `generatePalette(hex)` | Builds full `ColorPalette` |
| `applyPalette(hex)` | Sets CSS custom properties on `document.documentElement` |
| `resetPalette()` | Removes inline custom properties (falls back to CSS defaults) |

### 5.3 CSS Custom Properties Set

```css
--color-primary           /* #a6d63d */
--color-primary-rgb       /* 166, 214, 61 */
--color-primary-bg        /* rgba(166, 214, 61, 0.15) */
--color-primary-hover     /* rgba(166, 214, 61, 0.85) */
--color-primary-ring      /* rgba(166, 214, 61, 0.5) */
--color-primary-text      /* #000000 or #ffffff */
--color-primary-border    /* rgba(166, 214, 61, 0.3) */
--logo-url                /* url(...) for company logo */
```

### 5.4 Usage in Components

```tsx
// Inline styles using CSS vars
style={{ backgroundColor: 'var(--color-primary-bg)' }}
style={{ color: 'var(--color-primary)' }}
style={{ borderColor: 'var(--color-primary-border)' }}

// Or Tailwind via arbitrary values (rare; most use inline style for dynamic vars)
```

### 5.5 Login Page Special Case

`LoginPage` forces **BatePontosApp default branding** on mount:

```typescript
resetPalette();
ROOT.style.setProperty('--color-primary', '#a6d63d');
ROOT.style.setProperty('--color-primary-rgb', '166, 214, 61');
// ... all primary tokens
ROOT.style.removeProperty('--logo-url');
```

---

## 6. ProtectedRoute Component (`components/ProtectedRoute.tsx`)

```tsx
interface Props {
  allowedRoles?: ('super_admin' | 'administrador' | 'colaborador')[];
}

export default function ProtectedRoute({ allowedRoles }: Props) {
  const { isAuthenticated, isLoading, usuario } = useAuth();

  if (isLoading) return <Spinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (allowedRoles && usuario && !allowedRoles.includes(usuario.tipo)) {
    // Redirect to appropriate dashboard by role
    if (usuario.tipo === 'super_admin') return <Navigate to="/super" replace />;
    if (usuario.tipo === 'administrador') return <Navigate to="/admin" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
```

**Usage in `App.tsx`**:
```tsx
<Route element={<ProtectedRoute allowedRoles={['colaborador', 'administrador']} />}>
  <Route path="/dashboard" element={<DashboardColaborador />} />
</Route>

<Route element={<ProtectedRoute allowedRoles={['administrador']} />}>
  <Route path="/admin" element={<DashboardAdmin />} />
</Route>

<Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
  <Route path="/super" element={<SuperAdminDashboard />} />
</Route>
```

---

## 7. Pages — Responsibilities & Features

### 7.1 Public

| Page | File | Responsibility |
|------|------|----------------|
| **Login** | `LoginPage.tsx` | Email/password form, rate-limit handling, forces default BatePontosApp branding, redirects by role |

### 7.2 Colaborador + Administrador (Shared)

| Page | File | Responsibility |
|------|------|----------------|
| **Dashboard Colaborador** | `DashboardColaborador.tsx` | Real-time clock (BRT), 4 punch buttons (Entrada, Saída Almoço, Retorno, Saída), Saturday mode (only Entrada/Saída), daily summary card, bottom nav (Ponto / Espelho / Conta) |
| **Espelho de Ponto** | `EspelhoPage.tsx` | Monthly calendar view, status badges (verde/amarelo/vermelho/incompleto), inline edit with justificativa (min 10 chars), add missing days (current month only), Excel export (backend template), history expansion rows |
| **Trocar Senha** | `TrocaSenhaPage.tsx` | Current + new + confirm, Zod validation (8 chars, uppercase, number), strength meter, success screen with shield icon |

### 7.3 Administrador Only

| Page | File | Responsibility |
|------|------|----------------|
| **Dashboard Admin** | `DashboardAdmin.tsx` | Summary cards (colaboradores, dias completos, irregulares), quick actions (Gerir Equipe, Config Empresa), pedagogical management cards (Cursos, Turmas, Cargos), team table with monthly stats, click row → detailed report |
| **Gestão de Usuários** | `GestaoUsuariosPage.tsx` | Searchable list, create modal (nome, CPF, email, perfil, senha), edit modal (nome, email, perfil), reset password modal (admin sets new, forces change on next login), toggle active/inactive, "Troca de Senha" badge |
| **Relatório Detalhado** | `RelatorioDetalhadoPage.tsx` | Per-user monthly detail (from `?userId=`), month nav, preencher faltantes (admin action), status pills, expandable edit history, Excel export |
| **Config. Empresa** | `EmpresaConfigPage.tsx` | Live preview card, name (super_admin only), logo upload (drag/drop/URL, 2MB, JPEG/PNG/GIF/WebP/SVG), color picker + hex input, sliders for carga horária (2h–10h) and almoço (0–3h), read-only slug/fuso/ID |

### 7.4 Super Admin Only

| Page | File | Responsibility |
|------|------|----------------|
| **Super Admin Dashboard** | `SuperAdminDashboard.tsx` | Company grid cards (logo/initial, name, slug, status, user/admin counts), create new company button, click → detail |
| **Nova Empresa** | `SuperAdminEmpresaForm.tsx` | Multi-section form: Dados (nome, auto-slug), Admin Inicial (nome, email, CPF, senha), Marca (logo upload/URL, color picker), Jornada (sliders), live preview card |
| **Empresa Detail** | `SuperAdminEmpresaDetail.tsx` | Edit nome/slug, view config, manage admins (create/edit email, toggle active), danger zone: Desativar / Reativar / Excluir Permanente (with double confirmation modals) |

### 7.5 Pedagogical Management (Lazy Loaded, Admin)

| Page | File | Responsibility |
|------|------|----------------|
| **Cursos** | `CursosPage.tsx` | List courses (nome, descrição, aulas count, turmas count), create/edit modal, click card → `/admin/cursos/:id` (AulasPage) |
| **Aulas** | `AulasPage.tsx` | Per-course lessons list (número, título, descrição), create/edit/delete modals, also shows assigned professors & turmas |
| **Turmas** | `TurmasPage.tsx` | List turmas (nome, dia semana, horário, curso, professor, aulas count), create/edit modal with selects for curso/professor/dia/horário |
| **Cargos** | `CargosPage.tsx` | Simple CRUD for job titles (nome, descrição) |

---

## 8. Lazy Loading Strategy

**In `App.tsx`**:

```tsx
// Eager (critical path)
import LoginPage           from './pages/LoginPage';
import DashboardColaborador from './pages/DashboardColaborador';
import DashboardAdmin       from './pages/DashboardAdmin';
import EspelhoPage          from './pages/EspelhoPage';
import TrocaSenhaPage       from './pages/TrocaSenhaPage';
import GestaoUsuariosPage   from './pages/GestaoUsuariosPage';
import RelatorioDetalhadoPage from './pages/RelatorioDetalhadoPage';
import EmpresaConfigPage    from './pages/EmpresaConfigPage';

// Lazy (secondary features)
const SuperAdminDashboard       = lazy(() => import('./pages/SuperAdminDashboard'));
const SuperAdminEmpresaForm     = lazy(() => import('./pages/SuperAdminEmpresaForm'));
const SuperAdminEmpresaDetail   = lazy(() => import('./pages/SuperAdminEmpresaDetail'));
const CursosPage                = lazy(() => import('./pages/CursosPage'));
const TurmasPage                = lazy(() => import('./pages/TurmasPage'));
const AulasPage                 = lazy(() => import('./pages/AulasPage'));
const CargosPage                = lazy(() => import('./pages/CargosPage'));
```

**Wrapper**: All lazy routes wrapped in `<Suspense fallback={<Spinner />}>` where `Spinner` is a centered dark-mode spinner using `var(--color-primary)`.

**Code Splitting Result**: Initial bundle contains only auth + collaborator/admin core. Super admin + pedagogical modules load on demand.

---

## 9. Bottom Navigation (Mobile)

**Location**: `DashboardColaborador.tsx` (fixed bottom bar)

```tsx
<nav className="fixed bottom-0 left-0 right-0 bg-[#161616]/95 backdrop-blur border-t border-white/5 pb-6 pt-3 z-40">
  <div className="max-w-md mx-auto flex items-center justify-around px-8">
    <button onClick={() => navigate('/dashboard')} style={{ color: 'var(--color-primary)' }}>
      <Fingerprint size={20} />
      <span className="text-[9px] font-black uppercase tracking-widest">Ponto</span>
    </button>
    <button onClick={() => navigate('/espelho')} className="text-slate-500 hover:text-primary transition-colors">
      <CalendarDays size={20} />
      <span className="text-[9px] font-black uppercase tracking-widest">Espelho</span>
    </button>
    <button onClick={() => navigate('/trocar-senha')} className="text-slate-500 hover:text-primary transition-colors">
      <Settings size={20} />
      <span className="text-[9px] font-black uppercase tracking-widest">Conta</span>
    </button>
  </div>
</nav>
```

- **Only on Collaborator Dashboard** (mobile-first PWA feel)
- **Active state**: Primary color via CSS var
- **Safe area**: `pb-6` for iOS home indicator

---

## 10. Build & Deploy Configuration

### 10.1 `vite.config.ts`

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 8082,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
    },
  },
});
```

- **Tailwind v4**: Uses `@tailwindcss/vite` plugin (CSS-first config)
- **Dev Proxy**: `/api` → `localhost:3002` (backend)
- **Port**: 8082 (frontend), 3002 (backend)

### 10.2 `netlify.toml` (Repo Root)

```toml
[build]
  base = "frontend"
  command = "npm run build"
  publish = "frontend/dist"

[[redirects]]
  from = "/login*"
  to = "/index.html"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(), microphone=(), geolocation=()"

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

- **SPA Redirects**: All routes → `index.html` (200)
- **Security Headers**: Frame deny, MIME sniffing, referrer, permissions
- **Asset Caching**: 1 year immutable for `/assets/*` (hashed filenames)

### 10.3 `package.json` Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "netlify:build": "npm run build"
  }
}
```

### 10.4 TypeScript Config

- **`tsconfig.json`**: Project references (`tsconfig.app.json`, `tsconfig.node.json`)
- **`tsconfig.app.json`**: React 19, ES2022, strict, bundler module resolution, JSX react-jsx
- **`tsconfig.node.json`**: Node types for Vite config

### 10.5 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:3001` | Backend API base (no `/api` suffix) |

Used in `api.ts`: `baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:3001') + '/api'`

---

## 11. Design System Notes

### 11.1 Color Philosophy

- **Dark-first**: Background `#0a0a0a` (near black), cards `#161616`
- **Primary**: Dynamic per company (default `#a6d63d` — BatePontosApp green)
- **Semantic Colors**: Success (primary), Warning (amber-400), Error (red-400/500), Neutral (slate scale)
- **Contrast**: `shouldUseLightText()` ensures WCAG AA on primary backgrounds

### 11.2 Typography

- **Font**: System default (no custom font loaded)
- **Scale**: `text-[9px]` labels, `text-[10px]` meta, `text-sm` body, `text-base`/`text-lg` headings, `text-2xl`/`text-3xl` display
- **Weight**: `font-black` (900) for headers/numbers, `font-bold` (700) for emphasis, `font-medium` (500) rare
- **Tracking**: `uppercase tracking-widest` / `tracking-wider` for labels

### 11.3 Spacing & Radius

- **Base unit**: 4px (Tailwind default)
- **Cards**: `rounded-2xl` (16px), `p-5`/`p-6` (20/24px)
- **Buttons**: `rounded-xl` (12px), `py-3.5`/`py-4`
- **Inputs**: `rounded-xl`, `px-4 py-3.5`

### 11.4 Shadows & Depth

- **Elevation 1**: `border border-white/5` (subtle card border)
- **Elevation 2**: `shadow-lg` + `shadow-primary/10` (primary actions)
- **Elevation 3**: `shadow-2xl` (modals, dropdowns)

### 11.5 Animation

- **Transitions**: `transition-all` / `transition-colors` (150-200ms)
- **Hover**: `hover:bg-white/5`, `hover:brightness-110`
- **Active**: `active:scale-[0.98]`
- **Loading**: `animate-spin` on border-only spinners
- **Pulse**: `animate-pulse` on live indicator dots

---

## 12. Key Patterns & Conventions

### 12.1 Form Handling

- **Library**: React Hook Form + Zod resolver
- **Pattern**: `useForm<Schema>({ resolver: zodResolver(schema) })`
- **Inputs**: Controlled via `register`, errors from `formState.errors`
- **Password Fields**: Custom `PasswordInput` with show/hide toggle (Lucide `Eye`/`EyeOff`)

### 12.2 Data Fetching

- **Pattern**: `useCallback` + `useEffect` for initial load, refetch via callback
- **Error Handling**: Try/catch with toast (`setToast({ msg, tipo })`)
- **Loading States**: Per-action (`loading`, `saving`, `editLoading`) + global `loading`

### 12.3 Modals

- **Portal**: Fixed overlay `fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm`
- **Close**: Click overlay or `X` button
- **Focus**: Auto-focus first input (via `autoFocus` or `useEffect`)

### 12.4 Toasts

- **Position**: `fixed top-4 left-1/2 -translate-x-1/2 z-50`
- **Style**: Dark card `bg-[#161616]` with colored border/text (primary for success, red for error)
- **Auto-dismiss**: `setTimeout(() => setToast(null), 3500-5000)`

### 12.5 Timezone Handling

- **All date/time**: `America/Sao_Paulo` (BRT)
- **Display**: `toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })`
- **Date parsing**: UTC midnight for `dataRegistro` comparisons (`isToday` helper)

---

## 13. File Reference Quick Index

| File | Purpose |
|------|---------|
| `src/main.tsx` | Bootstraps React 19 + StrictMode |
| `src/App.tsx` | Routes, AuthProvider, lazy loading, ProtectedRoute wrappers |
| `src/contexts/AuthContext.tsx` | Auth state machine, branding, login/logout, token restore |
| `src/services/api.ts` | Axios instance, auth interceptors, auto-refresh |
| `src/utils/palette.ts` | Dynamic theming via CSS custom properties |
| `src/components/ProtectedRoute.tsx` | Role-based route guard |
| `src/pages/LoginPage.tsx` | Public login, rate-limit UI, forced default theme |
| `src/pages/DashboardColaborador.tsx` | Punch clock, real-time clock, bottom nav |
| `src/pages/EspelhoPage.tsx` | Monthly mirror, inline edit, Excel export, add missing days |
| `src/pages/TrocaSenhaPage.tsx` | Password change with strength meter |
| `src/pages/DashboardAdmin.tsx` | Admin overview, team table, quick actions |
| `src/pages/GestaoUsuariosPage.tsx` | User CRUD + password reset + active toggle |
| `src/pages/RelatorioDetalhadoPage.tsx` | Per-user detail, preencher faltantes, history |
| `src/pages/EmpresaConfigPage.tsx` | Branding, logo, colors, jornada sliders |
| `src/pages/SuperAdminDashboard.tsx` | Company grid, create new |
| `src/pages/SuperAdminEmpresaForm.tsx` | Multi-section company creation wizard |
| `src/pages/SuperAdminEmpresaDetail.tsx` | Company edit, admin management, danger zone |
| `src/pages/CursosPage.tsx` | Course CRUD |
| `src/pages/AulasPage.tsx` | Lesson CRUD per course |
| `src/pages/TurmasPage.tsx` | Class CRUD with professor/course selects |
| `src/pages/CargosPage.tsx` | Job title CRUD |
| `netlify.toml` | Build + SPA redirects + security headers + caching |
| `vite.config.ts` | Vite + Tailwind v4 + dev proxy |
| `package.json` | Scripts, deps (React 19, Vite 8, Tailwind 4) |

---

## 14. Future Considerations

1. **React Query / TanStack Query**: Replace manual `useEffect` fetching for caching, deduping, optimistic updates
2. **PWA**: Add `vite-plugin-pwa` for offline support (already mobile-first with bottom nav)
3. **i18n**: Currently PT-BR only; structure supports `react-i18next` if Spanish/English needed
4. **Storybook**: Document design system components (Button, Input, Modal, Card, Badge, Spinner)
5. **E2E Tests**: Playwright for critical flows (login → punch → espelho → export)
6. **Accessibility Audit**: Focus management in modals, ARIA labels on icon buttons, color contrast verification

---

*Generated from source analysis — BatePontosPadrao Frontend v1.0.0*