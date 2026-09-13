# Plan: Branding Flash Fix y Stale Chunk Recovery

> **Para programador junior competente.** Leer cada paso completo. Entender qué cambia y por qué. Ante cualquier duda, parar y preguntar.

**Fecha:** 2026-09-13

---

## Diagnóstico técnico

### Problema 1 — Dos temas visuales simultáneos al cargar el dashboard

**Lo que se ve:** El sidebar usa azul oscuro (`#1e4fd6`); los quick-action tiles y el header de equipe muestran el verde oliva de la empresa configurada. Son dos paletas distintas al mismo tiempo.

**Por qué ocurre (secuencia exacta):**

1. El browser carga la app. `global.css` establece `--color-primary: #1e4fd6` en `:root`.
2. `AuthContext` restaura la sesión desde `localStorage` → pone `authState` en `AUTH_ADMIN` con `empresaBranding: null`.
3. El componente deja de hacer `isLoading: true` → React renderiza `DashboardAdmin` inmediatamente.
4. **En este punto los CSS custom props todavía son `#1e4fd6`** → los botones, sidebar, y el spinner se pintan en azul.
5. `loadEmpresaBranding()` va al backend (`/admin/empresa`), espera la red, y cuando resuelve llama `applyPalette('#9ab83c')` → sobrescribe los custom props en `:root`.
6. Los componentes que ya se pintaron en azul ahora reciben el nuevo valor → se re-pintan en verde.
7. El usuario ve el flash: azul → verde. En la captura quedó capturado el momento en que conviven los dos.

**Por qué no hay skeleton:** La app no sabe que el branding todavía no llegó. El estado de carga `isLoading` va `true → false` junto con el auth, no con el branding. No hay ninguna pantalla que espere los colores correctos.

---

### Problema 2 — Página en blanco en `/admin/cursos/:id` (AulasPage)

**Los errores en la consola:**
```
GET /assets/AulasPage-v1GN2Dt5.js  net::ERR_ABORTED 404 (Not Found)
Uncaught TypeError: Failed to fetch dynamically imported module:
  https://educore360.netlify.app/assets/AulasPage-v1GN2Dt5.js
```

**Por qué ocurre:**

1. `AulasPage` es lazy-loaded: `const AulasPage = lazy(() => import('./pages/AulasPage'))`.
2. El hash del chunk cambia en cada build (`-v1GN2Dt5.js` → `-BXMqlzbh.js`).
3. Después del deploy de hoy, el usuario tenía el `index.html` antiguo cacheado localmente.
4. Ese `index.html` viejo no referencia directamente al chunk de AulasPage (es lazy), pero el nombre del chunk que Vite solicita al navegar a `/admin/cursos/:id` sí contiene el hash viejo.
5. El servidor ya no tiene ese hash → 404 → módulo dinámico falla → la página queda en blanco con el error de `TypeError`.

**Por qué el `netlify.toml` no ayudó aquí:** La regla `/assets/* → 404` funciona para un hard-refresh directo a una URL de asset, pero el módulo dinámico lo solicita JavaScript **desde el interior de la SPA** usando `import()` → el fetch falla con 404 y el `Suspense` de React no lo convierte en un fallback limpio, sino en un crash non-recoverable del chunk.

---

## Alcance de los fixes

| Fix | Archivo(s) | Tipo |
|---|---|---|
| 1 — Estado de "branding loading" | `AuthContext.tsx` | Lógica de estado |
| 2 — Skeleton de branding | `App.tsx` | Loading boundary |
| 3 — Error boundary para chunks dinámicos | `App.tsx` o nuevo `ChunkErrorBoundary.tsx` | Error handling |
| 4 — Verificación build/deploy | Terminal | No-code |

---

## Tarea 1 — Agregar estado `brandingLoading` en `AuthContext.tsx`

**Objetivo:** El contexto necesita saber cuándo el branding TODAVÍA no llegó, separado del `isLoading` del auth. Actualmente no existe este estado.

**Archivo:** `frontend/src/contexts/AuthContext.tsx`

### Paso 1.1 — Agregar el campo a `AuthContextType` (interfaz pública)

Localizar la interfaz `AuthContextType` (líneas 74-91). Agregar una línea dentro de ella:

**ANTES:**
```tsx
export interface AuthContextType {
  usuario: UsuarioLogado | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  empresaBranding: EmpresaBranding | null;
  ...
```

**DESPUÉS:**
```tsx
export interface AuthContextType {
  usuario: UsuarioLogado | null;
  isLoading: boolean;
  /** true mientras el branding de la empresa todavía no llegó del backend */
  brandingLoading: boolean;
  isAuthenticated: boolean;
  empresaBranding: EmpresaBranding | null;
  ...
```

### Paso 1.2 — Agregar el estado en `AuthProvider`

Localizar el cuerpo de `AuthProvider` (línea 93). Agregar el estado después de la línea del `authState`:

**Buscar (línea 94):**
```tsx
const [authState, setAuthState] = useState<AuthState>({ status: 'INICIAL', isLoading: true });
```

**Agregar después:**
```tsx
// true mientras loadEmpresaBranding() no resolvió por primera vez
const [brandingLoading, setBrandingLoading] = useState(false);
```

### Paso 1.3 — Activar `brandingLoading` en `loadEmpresaBranding`

Localizar la función `loadEmpresaBranding` (línea 193). Modificarla para encender el flag al inicio y apagarlo al final (éxito o error):

**ANTES:**
```tsx
const loadEmpresaBranding = useCallback(async () => {
  if (!usuario) return;
  try {
    let data;
    if (usuario.tipo === 'administrador') {
      const response = await api.get('/admin/empresa');
      data = response.data.dados;
    } else if (usuario.tipo === 'colaborador' || usuario.tipo === 'professor') {
      const response = await api.get('/empresa/config');
      data = response.data.dados;
    } else {
      return;
    }
    const corPrimaria = data.corPrimaria || '#1e4fd6';
    const branding: EmpresaBranding = {
      nome: data.nome,
      slug: data.slug,
      logoUrl: data.logoUrl,
      corPrimaria,
    };
    setAuthState(prev => {
      if (prev.status === 'AUTH_ADMIN' || prev.status === 'AUTH_COLABORADOR') {
        return { ...prev, empresaBranding: branding };
      }
      return prev;
    });
    aplicarBranding(branding);
  } catch {
    // Fallback: usar default branding
    const fallback: EmpresaBranding = { ... };
    setAuthState(prev => { ... });
    aplicarBranding(fallback);
  }
}, [aplicarBranding, usuario]);
```

**DESPUÉS:**
```tsx
const loadEmpresaBranding = useCallback(async () => {
  if (!usuario) return;
  // Señalizar que el branding está en vuelo — la UI puede mostrar skeleton
  setBrandingLoading(true);
  try {
    let data;
    if (usuario.tipo === 'administrador') {
      const response = await api.get('/admin/empresa');
      data = response.data.dados;
    } else if (usuario.tipo === 'colaborador' || usuario.tipo === 'professor') {
      const response = await api.get('/empresa/config');
      data = response.data.dados;
    } else {
      setBrandingLoading(false);
      return;
    }
    const corPrimaria = data.corPrimaria || '#1e4fd6';
    const branding: EmpresaBranding = {
      nome: data.nome,
      slug: data.slug,
      logoUrl: data.logoUrl,
      corPrimaria,
    };
    setAuthState(prev => {
      if (prev.status === 'AUTH_ADMIN' || prev.status === 'AUTH_COLABORADOR') {
        return { ...prev, empresaBranding: branding };
      }
      return prev;
    });
    aplicarBranding(branding);
  } catch {
    const fallback: EmpresaBranding = {
      nome: 'Empresa',
      slug: 'default',
      logoUrl: null,
      corPrimaria: '#1e4fd6',
    };
    setAuthState(prev => {
      if (prev.status === 'AUTH_ADMIN' || prev.status === 'AUTH_COLABORADOR') {
        return { ...prev, empresaBranding: fallback };
      }
      return prev;
    });
    aplicarBranding(fallback);
  } finally {
    // Siempre apagar el flag, incluso en error (con fallback ya aplicado)
    setBrandingLoading(false);
  }
}, [aplicarBranding, usuario]);
```

### Paso 1.4 — Exponer `brandingLoading` en el valor del contexto

Localizar la sección donde se construye el objeto `value` del contexto (cerca del final de `AuthProvider`, antes del `return`). Agregar `brandingLoading` al objeto:

**ANTES (aproximado):**
```tsx
const value: AuthContextType = {
  usuario,
  isLoading,
  isAuthenticated,
  empresaBranding,
  ...
```

**DESPUÉS:**
```tsx
const value: AuthContextType = {
  usuario,
  isLoading,
  brandingLoading,
  isAuthenticated,
  empresaBranding,
  ...
```

**Pitfall de TypeScript:** Si TypeScript muestra `Property 'brandingLoading' does not exist on type 'AuthContextType'`, significa que olvidaste el Paso 1.1. El orden correcto es: interfaz primero, estado después, valor del contexto al final.

---

## Tarea 2 — Agregar skeleton de branding en `App.tsx`

**Objetivo:** Cuando la app está restaurando sesión Y esperando el branding, mostrar un skeleton de pantalla completa con el color base (azul default) en lugar de renderizar la UI real con el color equivocado.

**Archivo:** `frontend/src/App.tsx`

### Paso 2.1 — Importar `useAuth`

El `App.tsx` actual no importa el hook `useAuth`. Agregar la importación:

**ANTES (línea 3):**
```tsx
import { AuthProvider } from './contexts/AuthContext';
```

**DESPUÉS:**
```tsx
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/useAuth';
```

### Paso 2.2 — Crear el componente `BrandingAwareRoutes`

El componente `BrandingAwareRoutes` envuelve el árbol de rutas y lo bloquea mientras el branding carga. Insertarlo DENTRO del archivo, después de la función `Spinner` (línea 49) y antes de `export default function App()`.

```tsx
/**
 * BrandingAwareRoutes — bloquea el renderizado del árbol de rutas hasta que
 * el branding de la empresa (custom colors) esté aplicado en los CSS vars.
 * Evita el "flash" de dos paletas al mismo tiempo.
 */
function BrandingAwareRoutes({ children }: { children: React.ReactNode }) {
  const { isLoading, brandingLoading } = useAuth();

  // Mientras el auth está cargando, o el branding no llegó todavía,
  // mostrar un skeleton de pantalla completa.
  if (isLoading || brandingLoading) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center gap-4">
        {/* Skeleton del logo/sidebar simulado — tres bloques pulsantes */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/[0.12] animate-pulse" />
          <div className="w-32 h-3 rounded-full bg-slate-200 animate-pulse" />
          <div className="w-24 h-2 rounded-full bg-slate-100 animate-pulse" />
        </div>
        {/* Spinner primario */}
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mt-2" />
      </div>
    );
  }

  return <>{children}</>;
}
```

### Paso 2.3 — Usar `BrandingAwareRoutes` DENTRO de `AuthProvider`

`BrandingAwareRoutes` usa `useAuth()`, que requiere estar dentro del `AuthProvider`. La estructura actual es:

```tsx
<AuthProvider>
  <Routes>
    ...
  </Routes>
</AuthProvider>
```

Debe quedar así:

```tsx
<AuthProvider>
  <BrandingAwareRoutes>
    <Routes>
      ...
    </Routes>
  </BrandingAwareRoutes>
</AuthProvider>
```

**Pitfall:** `BrandingAwareRoutes` DEBE estar dentro de `AuthProvider` porque usa `useAuth()`. Si lo ponés fuera → React lanza `useContext(AuthContext) is undefined` en runtime.

**Pitfall 2:** `BrandingAwareRoutes` también DEBE estar dentro de `BrowserRouter` porque el contexto de router es compartido. La estructura completa correcta:

```tsx
<BrowserRouter>
  <CookieConsentProvider>
    <AuthProvider>
      <BrandingAwareRoutes>
        <Routes>
          {/* todas las rutas sin cambios */}
        </Routes>
      </BrandingAwareRoutes>
    </AuthProvider>
    <CookieBanner />
  </CookieConsentProvider>
</BrowserRouter>
```

**Nota:** `CookieBanner` queda FUERA de `BrandingAwareRoutes` porque no necesita branding y no debería bloquearse.

---

## Tarea 3 — Error boundary para chunks dinámicos (AulasPage y todos los lazy)

**Objetivo:** Cuando un `import()` dinámico falla (404 de chunk stale), mostrar un mensaje de error con botón para recargar, en lugar de pantalla en blanco. Esto afecta a AulasPage, CursosPage, TurmasPage, CargosPage y todos los lazy.

**Archivo nuevo:** `frontend/src/components/ChunkErrorBoundary.tsx`

### Paso 3.1 — Crear el archivo

```tsx
// ChunkErrorBoundary.tsx
// React class-based error boundary para capturar fallos de módulos dinámicos.
// Un módulo dinámico que falla con 404/network error lanza un error en el árbol
// de React; Suspense NO lo captura — necesita un Error Boundary explícito.

import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  isChunkError: boolean;
}

export class ChunkErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, isChunkError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Detectar si es un error de chunk dinámico (import() falló)
    const isChunkError =
      error.message.includes('Failed to fetch dynamically imported module') ||
      error.message.includes('Importing a module script failed') ||
      error.message.includes('Loading chunk') ||
      error.message.includes('ChunkLoadError');

    return { hasError: true, isChunkError };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Log del error para diagnóstico (sin enviar a Sentry en esta versión)
    console.error('[ChunkErrorBoundary]', error, info);
  }

  handleReload = () => {
    // Forzar recarga dura — borra el chunk cacheado del service worker si hay
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas flex items-center justify-center px-6">
          <div className="max-w-md w-full text-center space-y-5">
            {/* Ícono de advertencia */}
            <div className="mx-auto w-14 h-14 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {this.state.isChunkError
                  ? 'O sistema foi atualizado'
                  : 'Ocorreu um erro inesperado'}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {this.state.isChunkError
                  ? 'Uma nova versão da aplicação está disponível. Atualize a página para continuar.'
                  : 'Tente atualizar a página. Se o problema persistir, entre em contato com o suporte.'}
              </p>
            </div>

            <button
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-text text-sm font-semibold hover:bg-primary-hover transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10" />
                <polyline points="1 20 1 14 7 14" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
              Atualizar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### Paso 3.2 — Importar y usar el boundary en `App.tsx`

Agregar la importación en `App.tsx`:

```tsx
import { ChunkErrorBoundary } from './components/ChunkErrorBoundary';
```

Envolver el árbol completo de rutas dentro del boundary. La estructura completa queda:

```tsx
<BrowserRouter>
  <CookieConsentProvider>
    <AuthProvider>
      <ChunkErrorBoundary>
        <BrandingAwareRoutes>
          <Routes>
            {/* todas las rutas sin cambios */}
          </Routes>
        </BrandingAwareRoutes>
      </ChunkErrorBoundary>
    </AuthProvider>
    <CookieBanner />
  </CookieConsentProvider>
</BrowserRouter>
```

**Por qué el boundary va FUERA de `BrandingAwareRoutes` pero DENTRO de `AuthProvider`:** El chunk error puede ocurrir antes de que el branding cargue (la navegación es posible desde el inicio). El boundary necesita existir independientemente del estado de carga del branding.

**Pitfall:** Los Error Boundary de React DEBEN ser class components. Los function components no pueden actuar como error boundaries. No reescribir esto como función.

---

## Tarea 4 — Verificación de tipos en `useAuth.ts`

**Objetivo:** El hook `useAuth` expone el contexto. Si la interfaz `AuthContextType` cambió (Tarea 1.1), el hook debe compilar sin cambios porque solo re-exporta el tipo. Pero hay que verificarlo.

**Archivo:** `frontend/src/contexts/useAuth.ts`

Localizar el archivo. Si contiene una declaración de tipo separada de `AuthContextType`, agregarle `brandingLoading`. Si solo importa y re-exporta desde `AuthContext.tsx`, no cambia nada.

```bash
grep -n "brandingLoading\|AuthContextType" frontend/src/contexts/useAuth.ts
```

Si la respuesta está vacía → el hook solo re-exporta el contexto, no hay cambios.

---

## Tarea 5 — Verificación

### Paso 5.1 — Lint

```bash
cd D:/hermes_workspace/BatePontosPadrao/frontend
npm run lint
```

Exit code `0`. Errores comunes:
- `Property 'brandingLoading' does not exist` → olvidaste actualizar `AuthContextType` (Tarea 1.1).
- `Cannot use JSX without React` en `ChunkErrorBoundary.tsx` → agregar `import React from 'react'` arriba del archivo o verificar que el `tsconfig.json` tenga `"jsx": "react-jsx"`.

### Paso 5.2 — Build

```bash
npm run build
```

El build debe completar sin errores de TypeScript. Si falla con `TS2339: Property 'brandingLoading' does not exist on type 'AuthContextType'` → revisar que la interfaz y el valor del contexto estén sincronizados (Tareas 1.1 y 1.4).

### Paso 5.3 — QA manual del flash (sin deploy, con dev server)

```bash
npm run dev
```

1. Abrir el browser y navegar a la app.
2. Presionar F5 (refresh normal). Observar:
   - ✅ Se muestra el skeleton de branding (bloques pulsantes + spinner) por 200-800ms.
   - ✅ Luego aparece el dashboard con los colores correctos de la empresa en UNA sola pasada, sin flash de azul previo.
   - ❌ Si todavía hay flash → `brandingLoading` no está activando correctamente (revisar Paso 1.3).

3. Navegar a `/admin/cursos` → hacer clic en un curso. Observar:
   - ✅ La página de aulas carga normalmente.
   - ❌ Si hay 404 en el chunk → en dev server no puede pasar (los chunks se sirven en memoria). El fix del boundary se verifica solo en producción.

### Paso 5.4 — QA del Error Boundary (solo con build de producción)

Para verificar el boundary sin un deploy real:
1. `npm run build`
2. `npx serve dist` (o cualquier servidor estático)
3. Abrir la app, navegar a `/admin/cursos/:id`.
4. Modificar temporalmente el `import()` en `App.tsx` para que falle: `lazy(() => Promise.reject(new Error('Failed to fetch dynamically imported module: test')))`.
5. Recargar → debe aparecer la pantalla de error con el botón "Atualizar página".
6. Revertir el cambio temporal.

---

## Resumen exacto de archivos que cambian

| Archivo | Cambio |
|---|---|
| `frontend/src/contexts/AuthContext.tsx` | +1 campo en `AuthContextType`; +1 estado `brandingLoading`; `loadEmpresaBranding` activa/desactiva el flag; +1 campo en el objeto `value` del contexto |
| `frontend/src/App.tsx` | +1 import (`useAuth`); +1 import (`ChunkErrorBoundary`); nuevo componente `BrandingAwareRoutes`; árbol envuelto en `<ChunkErrorBoundary>` y `<BrandingAwareRoutes>` |
| `frontend/src/components/ChunkErrorBoundary.tsx` | Archivo nuevo — class-based error boundary |

**No cambia:**
- `frontend/src/contexts/useAuth.ts` (probablemente)
- `frontend/src/components/AppShell.tsx`
- `frontend/src/global.css`
- `netlify.toml`
- Backend

---

## Tradeoffs

| Decisión | Alternativa descartada | Por qué esta es mejor |
|---|---|---|
| Bloquear todo el árbol de rutas mientras carga el branding | Mostrar la UI con el color default y luego cambiar | La alternativa produce exactamente el flash que estamos corrigiendo |
| `setBrandingLoading(false)` en el `finally` del catch | Setearlo solo en éxito | Si falla la red, el fallback se aplica pero el flag nunca se apaga → pantalla de skeleton para siempre |
| Class component para el Error Boundary | Function component + hook custom | React no soporta Error Boundaries como function components (limitación del API) |
| `window.location.reload()` en el botón | Limpiar caché con service worker | El SW en Netlify no está registrado en este proyecto; el reload duro es suficiente |

---

## Commit sugerido (solo con autorización explícita)

```bash
git add frontend/src/contexts/AuthContext.tsx frontend/src/App.tsx frontend/src/components/ChunkErrorBoundary.tsx
git diff --cached --check
git commit -m "fix(frontend): prevent branding flash and handle stale chunk errors"
git push origin main
```
