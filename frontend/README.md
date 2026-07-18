# Frontend - Bate Pontos Padrão

> **SPA React 19 + TypeScript + Vite 8** para el sistema de control de punto Bate Pontos Jumper.

---

## 🎯 Visión General

Frontend completo con:
- **Auth**: Login, renovación de contraseña, JWT + Refresh Token rotation
- **Colaborador**: Dashboard con reloj en tiempo real, botones de marcação en secuencia, resumen diario, espelho mensual
- **Administrador**: Dashboard de equipo, gestión de usuarios, relatórios, configuración de empresa, módulo pedagógico (cursos, turmas, aulas, cargos)
- **Super Admin**: Dashboard multi-empresa, CRUD de empresas y admins

---

## 🛠 Stack

| Tech | Versión | Rol |
|---|---|---|
| React | 19.2.4 | UI Library |
| TypeScript | 5.9.3 | Type Safety |
| Vite | 8.0.0 | Build + Dev Server |
| React Router | 7.13.1 | SPA Routing |
| Tailwind CSS | 4.2.2 | Utility-first Styling (CSS-first) |
| React Hook Form | 7.71.2 | Form Management |
| Zod | 4.3.6 | Schema Validation |
| @hookform/resolvers | 5.2.2 | RHF + Zod Integration |
| Axios | 1.13.6 | HTTP Client + Auto-refresh 401 |
| Lucide React | 0.577.0 | Icons |
| date-fns | 4.1.0 | Date Manipulation (pt-BR) |
| xlsx | 0.18.5 | Excel/CSV Parsing (import) |

---

## 🏗 Arquitectura

```
src/
├── components/
│   └── ProtectedRoute.tsx      # Role-based route guard
├── contexts/
│   └── AuthContext.tsx         # State machine + branding + localStorage restore
├── pages/                      # 15 páginas completas
│   ├── Auth: LoginPage, TrocaSenhaPage
│   ├── Colaborador: DashboardColaborador, EspelhoPage
│   ├── Admin: DashboardAdmin, GestaoUsuariosPage, RelatorioDetalhadoPage,
│   │        EmpresaConfigPage, CursosPage, TurmasPage, AulasPage, CargosPage
│   └── SuperAdmin: SuperAdminDashboard, SuperAdminEmpresaForm, SuperAdminEmpresaDetail
├── services/
│   └── api.ts                  # Axios instance + interceptors (auto-refresh)
├── utils/
│   └── palette.ts              # Dynamic theming via CSS custom properties
├── assets/                     # hero.png, react.svg, vite.svg
├── App.tsx                     # Root + Routes + Providers + Lazy loading
├── main.tsx                    # Entry point
├── global.css                  # Tailwind + global styles
└── App.css                     # Legacy (minimal)
```

---

## 🔐 Autenticación (State Machine)

`AuthContext` implementa una **máquina de estados de 6 estados**:

```
INICIAL → NO_AUTH
       → RESTAURANDO → AUTH_ADMIN | AUTH_COLABORADOR | AUTH_SUPER_ADMIN
```

- **Persistencia**: `localStorage` (accessToken, refreshToken, usuario)
- **Branding dinámico**: Carga `/admin/empresa` al autenticar admin → aplica paleta via `palette.ts`
- **Auto-refresh**: Interceptor en `api.ts` renueva accessToken en 401 usando refreshToken

---

## 🎨 Paleta Dinámica (Theming)

`utils/palette.ts` aplica **CSS Custom Properties** en `:root`:

```css
--color-primary       /* Color principal (hex) */
--color-primary-bg    /* Background con 12% opacity */
--color-primary-border /* Border con 25% opacity */
--color-primary-ring  /* Focus ring con 35% opacity */
--color-primary-text  /* Texto (blanco/negro según contraste WCAG) */
--logo-url            /* Logo de empresa (data URL o URL) */
```

Calcula texto contraste automáticamente (WCAG AA).

---

## 🛣 Routing + Lazy Loading

| Ruta | Página | Carga | Roles |
|---|---|---|---|
| `/login` | LoginPage | Eager | Público |
| `/dashboard` | DashboardColaborador | Eager | Colaborador, Admin |
| `/espelho` | EspelhoPage | Eager | Colaborador, Admin |
| `/trocar-senha` | TrocaSenhaPage | Eager | Colaborador, Admin |
| `/admin` | DashboardAdmin | Eager | Admin |
| `/admin/usuarios` | GestaoUsuariosPage | Eager | Admin |
| `/admin/relatorio` | RelatorioDetalhadoPage | Eager | Admin |
| `/admin/empresa/config` | EmpresaConfigPage | Eager | Admin |
| `/admin/cursos` | CursosPage | **Lazy** | Admin |
| `/admin/turmas` | TurmasPage | **Lazy** | Admin |
| `/admin/cargos` | CargosPage | **Lazy** | Admin |
| `/super` | SuperAdminDashboard | **Lazy** | Super Admin |
| `/super/empresas/nova` | SuperAdminEmpresaForm | **Lazy** | Super Admin |
| `/super/empresas/:id` | SuperAdminEmpresaDetail | **Lazy** | Super Admin |

8 páginas lazy + `Suspense` con spinner personalizado.

---

## 📱 Bottom Navigation (Mobile)

`DashboardColaborador` incluye **fixed bottom nav** (3 items): Ponto, Espelho, Conta. Activo usa `var(--color-primary)`.

---

## 📦 Scripts

```bash
npm run dev          # Vite dev server (HMR)
npm run build        # tsc -b && vite build → dist/
npm run preview      # Preview build local
npm run lint         # ESLint
npm run netlify:build # Build para Netlify (igual a build)
```

---

## ⚙️ Configuración

**`vite.config.ts`**: Tailwind v4 plugin, dev proxy `/api` → `http://localhost:3001`

**`netlify.toml`**: SPA redirects, security headers, asset caching

**`.env.production`**:
```env
VITE_API_URL=https://api.tudominio.com
```

---

## 🔗 API Integration

`services/api.ts`:
- Base URL: `import.meta.env.VITE_API_URL` + `/api`
- Request interceptor: Inyecta `Authorization: Bearer <accessToken>`
- Response interceptor: **Auto-refresh en 401** → llama `/auth/refresh` → reintenta request original

---

## 📚 Documentación Técnica

Ver [`../docs/FRONTEND.md`](../docs/FRONTEND.md) para:
- Routing table completa
- AuthContext state machine diagram
- API service endpoints mapping
- Palette system deep dive
- ProtectedRoute logic
- Todas las 15 páginas documentadas
- Build/deploy config details