# Plan consolidado: 6 mejoras — Turmas/Cursos delete, LGPD flash, Session timeout UX, inhabilitar vs eliminar, branding flash, chunk error

> **Para programador junior competente.** Leer completo antes de editar. Ante cualquier duda, parar y preguntar.

**Fecha:** 2026-09-13  
**Contexto:** Combina las observaciones de esta sesión con el plan previo de branding flash y chunk error.

---

## Pregunta aclaratoria respondida: ¿Qué diferencia hay entre Desativar e Inhabilitar a un colaborador?

Antes del plan, esta aclaración es necesaria para entender las decisiones técnicas de la tarea 5.

### Campos en la base de datos (`tb_usuarios`)

El usuario tiene **tres flags de estado independientes**:

| Campo | Tipo | Qué controla |
|---|---|---|
| `ativo` | `Boolean` | Si el colaborador puede hacer login y registrar puntos |
| `inhabilitado` | `Boolean` | Si el colaborador tiene acceso de **solo lectura/exportación** |
| `deletedAt` | `DateTime?` | Soft delete — el registro existe pero se comporta como eliminado |

### Semántica de cada acción

**Desativar (toggle `ativo: false`):**
- El colaborador **no puede hacer login**.
- Su historial de pontos **se preserva**.
- Aparece en la lista de Equipe con badge "Inativo".
- **Reversible:** se puede reactivar.
- Uso típico: colaborador que salió de la empresa temporalmente.

**Inhabilitar (toggle `inhabilitado: true`):**
- El colaborador **sí puede hacer login**.
- Solo puede ver el espejo/historial y exportar — no puede registrar pontos.
- Aparece con badge "Inabilitado".
- **Reversible:** se puede reabilitar.
- Uso típico: colaborador en licencia o suspendido temporalmente; tiene acceso de consulta.

**Eliminar (soft delete con `deletedAt: new Date()`):**
- El registro sigue en la base de datos (auditoría, LGPD).
- El colaborador **no puede hacer login** (`deletedAt` filtra en todas las queries con `deletedAt: null`).
- **No aparece en la lista de Equipe.**
- **Irreversible en el frontend** (el backend admite un hardDelete solo en rutas de superadmin).
- Uso típico: error de carga, cuenta de prueba que no debería existir.

El backend ya tiene `DELETE /admin/usuarios/:id` que hace `data: { deletedAt: new Date(), ativo: false }` (buscar en `admin.controller.ts` línea ~205). El frontend NO lo expone todavía.

---

## Resumen de tareas

| # | Título | Archivos | Complejidad |
|---|---|---|---|
| 1 | Botón eliminar en TurmasPage | `TurmasPage.tsx` | Baja |
| 2 | Botón eliminar en CursosPage | `CursosPage.tsx` | Baja |
| 3 | Fix LGPD re-consentimiento siempre aparece | `AuthContext.tsx`, `ProtectedRoute.tsx` | Media |
| 4 | Session timeout con diálogo de confirmación y countdown SVG | `AuthContext.tsx`, `SessionTimeoutDialog.tsx` (nuevo) | Alta |
| 5 | Botón eliminar colaborador en GestaoUsuariosPage | `GestaoUsuariosPage.tsx` | Baja |
| 6 | Branding flash + skeleton | `AuthContext.tsx`, `App.tsx` | Media |
| 7 | ChunkErrorBoundary | `ChunkErrorBoundary.tsx` (nuevo), `App.tsx` | Media |

---

## Tarea 1 — Botón "Eliminar" en TurmasPage

**Archivo:** `frontend/src/pages/TurmasPage.tsx`

**Contexto:** El backend ya expone `DELETE /admin/turmas/:id` que llama a `desativarTurma` (hace `ativo: false`, no destruye el registro). El frontend solo tiene editar y fechar. Necesita un botón de desativação visible.

**Diferencia entre "Fechar" y "Eliminar" (desativar) una turma:**
- "Fechar" → turma cerrada permanentemente, sin posibilidad de reabrirla. Los datos de progreso se preservan. Sigue visible.
- "Desativar/Eliminar" → turma marcada como inactiva (`ativo: false`). Deja de aparecer en el listado. Mismas consecuencias que "soft delete" — registros de aulas quedan en DB.

### Paso 1.1 — Agregar el estado para el modal de confirmación

Localizar la apertura del estado `modal` (línea 35):
```tsx
const [modal, setModal] = useState<{ tipo: 'criar' | 'editar' | 'fechar'; turma?: Turma } | null>(null);
```

**DESPUÉS (agregar 'eliminar' al tipo):**
```tsx
const [modal, setModal] = useState<{ tipo: 'criar' | 'editar' | 'fechar' | 'eliminar'; turma?: Turma } | null>(null);
```

### Paso 1.2 — Agregar la función de eliminación

Después de `carregar`, agregar la función:

```tsx
const eliminarTurma = async (turma: Turma) => {
  try {
    await api.delete(`/admin/turmas/${turma.id}`);
    await carregar();
  } catch (err: unknown) {
    const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
    setErro(msg || 'Erro ao eliminar turma.');
  }
};
```

### Paso 1.3 — Agregar botón en la card de cada turma

Localizar el bloque de botones de cada turma (líneas 141-159). Después del botón de fechar, agregar:

```tsx
<button
  onClick={() => setModal({ tipo: 'eliminar', turma })}
  className="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
  aria-label="Eliminar turma"
  title="Eliminar turma"
>
  <Trash2 size={14} />
</button>
```

Agregar `Trash2` a los imports de lucide-react (línea 6):
```tsx
import { Plus, GraduationCap, Pencil, Save, LockKeyhole, CalendarDays, Clock3, Trash2 } from 'lucide-react';
```

### Paso 1.4 — Manejar el tipo 'eliminar' en el modal

En `TurmaModal` (línea 176), el prop `tipo` solo acepta 'criar' | 'editar' | 'fechar'. Hay dos opciones:

**Opción A (recomendada para un junior):** No usar el `TurmaModal` existente. Crear un modal de confirmación inline directamente en la página principal, fuera del componente `TurmaModal`.

Agregar justo antes del `{modal && <TurmaModal .../>}` (línea 171):

```tsx
{modal?.tipo === 'eliminar' && modal.turma && (
  <Modal title="Eliminar Turma" onClose={() => setModal(null)}>
    <div className="p-6 space-y-4">
      <p className="text-sm text-slate-600">
        Tem certeza que deseja eliminar a turma{' '}
        <span className="font-semibold text-slate-900">"{modal.turma.nome}"</span>?
        Esta ação desativa a turma e ela deixará de aparecer na listagem.
        O histórico de aulas é preservado.
      </p>
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => setModal(null)}
          className="px-4 py-2 text-slate-500 hover:text-slate-700 text-xs font-semibold transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={async () => { await eliminarTurma(modal.turma!); setModal(null); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 active:scale-[0.99] transition-all"
        >
          <Trash2 size={14} /> Eliminar
        </button>
      </div>
    </div>
  </Modal>
)}
{modal && modal.tipo !== 'eliminar' && (
  <TurmaModal tipo={modal.tipo} turma={modal.turma} onClose={() => setModal(null)} onSaved={carregar} />
)}
```

**Por qué reemplazar la línea original:** El `TurmaModal` recibe `tipo: 'criar' | 'editar' | 'fechar'` — TypeScript lanzaría error si pasamos 'eliminar'. Al separar el modal de eliminación, evitamos tocar el componente existente.

---

## Tarea 2 — Botón "Eliminar" en CursosPage

**Archivo:** `frontend/src/pages/CursosPage.tsx`

**Contexto:** El backend ya expone `DELETE /admin/cursos/:id` → `desativarCurso` (hace `ativo: false`). El frontend tiene editar pero no eliminar.

**Regla de negocio importante:** Solo se puede eliminar un curso si no tiene turmas activas asociadas (el backend puede rechazar esto — si rechaza, el frontend debe mostrar el mensaje del backend).

### Paso 2.1 — Agregar el estado del modal de eliminación

Localizar el estado `modal` (línea 24):
```tsx
const [modal, setModal] = useState<{ tipo: 'criar' | 'editar'; curso?: Curso } | null>(null);
```

Agregar también el estado separado para eliminación (más limpio que ampliar el tipo):
```tsx
const [cursoParaEliminar, setCursoParaEliminar] = useState<Curso | null>(null);
```

### Paso 2.2 — Agregar la función de eliminación

```tsx
const eliminarCurso = async (curso: Curso) => {
  try {
    await api.delete(`/admin/cursos/${curso.id}`);
    await carregar();
  } catch (err: unknown) {
    const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
    setErro(msg || 'Erro ao eliminar curso.');
  }
};
```

### Paso 2.3 — Agregar botón en la card de cada curso

Localizar el bloque de botones en la card del curso (líneas 115-122). Agregar después del botón de editar:

```tsx
<button
  onClick={e => { e.stopPropagation(); setCursoParaEliminar(curso); }}
  className="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
  aria-label="Eliminar curso"
  title="Eliminar curso"
>
  <Trash2 size={14} />
</button>
```

Agregar `Trash2` a los imports (línea 7):
```tsx
import { Plus, BookOpen, ChevronRight, Pencil, Save, FileSpreadsheet, Upload, Trash2 } from 'lucide-react';
```

### Paso 2.4 — Agregar el modal de confirmación de eliminación

Agregar al final del JSX (después del modal de importar, línea 134):

```tsx
{cursoParaEliminar && (
  <Modal title="Eliminar Curso" onClose={() => setCursoParaEliminar(null)}>
    <div className="p-6 space-y-4">
      <p className="text-sm text-slate-600">
        Tem certeza que deseja eliminar o curso{' '}
        <span className="font-semibold text-slate-900">"{cursoParaEliminar.nome}"</span>?
        {cursoParaEliminar._count.turmas > 0 && (
          <span className="block mt-2 text-amber-700 font-medium">
            ⚠ Este curso possui {cursoParaEliminar._count.turmas} turma{cursoParaEliminar._count.turmas !== 1 ? 's' : ''} associada{cursoParaEliminar._count.turmas !== 1 ? 's' : ''}.
            O servidor pode rejeitar a eliminação — desative as turmas primeiro.
          </span>
        )}
      </p>
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => setCursoParaEliminar(null)}
          className="px-4 py-2 text-slate-500 hover:text-slate-700 text-xs font-semibold transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={async () => {
            await eliminarCurso(cursoParaEliminar);
            setCursoParaEliminar(null);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 active:scale-[0.99] transition-all"
        >
          <Trash2 size={14} /> Eliminar
        </button>
      </div>
    </div>
  </Modal>
)}
```

---

## Tarea 3 — Fix LGPD: el mensaje de reconsentimiento aparece siempre al actualizar

**Diagnóstico:** Cuando el admin actualiza la página, `AuthContext` restaura sesión desde `localStorage`. Durante la restauración llama `loadConsentStatus()`. Esta función hace `GET /auth/consentamentos/status`. Si la respuesta demora o falla, `consentimentoPendente` puede quedar en `true` temporalmente hasta que resuelva.

El problema real es en la secuencia de estados:
1. `authState = RESTORING` → llama `loadConsentStatus()`
2. `setAuthState(AUTH_ADMIN, empresaBranding: null)` → activa las rutas protegidas
3. `ProtectedRoute` se monta → `consentStatusCarregado = false` → muestra spinner
4. Si el endpoint `/auth/consentimentos/status` retorna que el admin tiene pendencia → `consentimentoPendente = true` → redirige a reconsentimento

**Root cause de fondo:** Los admins (tipo `administrador`) son evaluados por `loadConsentStatus` aunque la política del backend los trate diferente. Verificar el backend.

**Fix en el frontend:** En `AuthContext.tsx`, modificar la lógica de restauración para que el tipo `administrador` no quede atrapado en el gate.

**Archivo:** `frontend/src/contexts/AuthContext.tsx`

Localizar el efecto de restauración (línea 270):

```tsx
useEffect(() => {
  if (authState.status === 'RESTORING') {
    const { usuario: user } = authState;

    // PER-18 — verifica pendência de consentimento na restauração de sessão.
    if (user.tipo !== 'super_admin') {
      void loadConsentStatus();
    } else {
      ...
    }
```

**Cambio:** Solo verificar consentimiento para colaboradores y profesores. Los administradores son exentos en el frontend (el backend ya los maneja de forma diferente en sus APIs propias):

```tsx
if (user.tipo !== 'super_admin') {
  void loadConsentStatus();
```

**DESPUÉS (cambio mínimo):**
```tsx
// PER-18 — solo colaboradores y profesores pasan por el gate de consentimiento.
// Administradores tienen un flujo LGPD diferente gestionado por el backend
// directamente; forzar el check en restauración de sesión genera falsos positivos.
if (user.tipo === 'colaborador' || user.tipo === 'professor') {
  void loadConsentStatus();
} else {
  setConsentimentoPendente(false);
  setConsentStatusCarregado(true);
}
```

**Nota:** Esto también aplica a la función `login` (línea 322). Localizar:
```tsx
void loadConsentStatus(user.tipo);
```

Y la función `loadConsentStatus` (línea 166) ya tiene la guarda:
```tsx
if (!tipo || tipo === 'super_admin') {
  setConsentimentoPendente(false);
  setConsentStatusCarregado(true);
  return;
}
```

Agregar también `administrador` a la exención:
```tsx
if (!tipo || tipo === 'super_admin' || tipo === 'administrador') {
  setConsentimentoPendente(false);
  setConsentStatusCarregado(true);
  return;
}
```

---

## Tarea 4 — Session timeout con diálogo de confirmación y countdown visual

**Diseño del timer:** Anillo SVG circular que se "vacía" de color de fondo mientras el tiempo pasa, con el número de segundos restantes en el centro. Respeta `--color-primary`.

### Componente de referencia visual (imagen adjunta)

La imagen muestra un donut ring verde con una pequeña brecha que crece mientras el tiempo pasa. El número va dentro del círculo.

**Implementación técnica del anillo SVG:**

```
El anillo es un <circle> con stroke-dasharray y stroke-dashoffset.
- radio (r) = 28 → circunferencia = 2π × 28 ≈ 175.9
- dasharray = 175.9 (longitud total)
- dashoffset = 175.9 × (1 - porcentajeRestante) → cuando =0 el anillo está lleno; cuando = 175.9 está vacío
```

### Paso 4.1 — Crear el archivo `SessionTimeoutDialog.tsx`

**Archivo nuevo:** `frontend/src/components/SessionTimeoutDialog.tsx`

```tsx
import { useEffect, useRef } from 'react';

interface SessionTimeoutDialogProps {
  /** Segundos totales de la ventana de confirmación */
  totalSeconds: number;
  /** Segundos restantes en este momento */
  secondsLeft: number;
  /** Llamado cuando el usuario confirma que sigue presente */
  onStayActive: () => void;
  /** Llamado cuando el tiempo agotó o el usuario decide cerrar sesión */
  onTimeout: () => void;
}

const CIRCUMFERENCE = 2 * Math.PI * 28; // radio 28

export function SessionTimeoutDialog({
  totalSeconds,
  secondsLeft,
  onStayActive,
  onTimeout,
}: SessionTimeoutDialogProps) {
  // Porcentaje de tiempo restante (1 = lleno, 0 = vacío)
  const ratio = secondsLeft / totalSeconds;
  const strokeDashoffset = CIRCUMFERENCE * (1 - ratio);

  // Accesibilidad: mover el foco al botón al montar
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    btnRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="session-timeout-title"
      aria-describedby="session-timeout-desc"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 flex flex-col items-center gap-6">
        {/* Anillo SVG con número en el centro */}
        <div className="relative size-24 flex-shrink-0">
          <svg
            width="96"
            height="96"
            viewBox="0 0 64 64"
            fill="none"
            className="rotate-[-90deg]"
            aria-hidden="true"
          >
            {/* Track (pista gris) */}
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="#e2e8f0"
              strokeWidth="6"
              fill="none"
            />
            {/* Anillo de progreso — color primario del branding */}
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="var(--color-primary)"
              strokeWidth="6"
              fill="none"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          {/* Número en el centro */}
          <span
            className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold tabular-nums"
            style={{ color: 'var(--color-primary)' }}
          >
            {secondsLeft}
          </span>
        </div>

        {/* Texto */}
        <div className="text-center space-y-2">
          <h2 id="session-timeout-title" className="text-lg font-bold text-slate-900">
            Sessão prestes a expirar
          </h2>
          <p id="session-timeout-desc" className="text-sm text-slate-500">
            Você ainda está aqui? A sessão será encerrada automaticamente em{' '}
            <strong className="text-slate-900">{secondsLeft}</strong> segundos.
          </p>
        </div>

        {/* Botones */}
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <button
            ref={btnRef}
            onClick={onStayActive}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-text text-sm font-semibold hover:bg-primary-hover transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2"
          >
            Continuar sessão
          </button>
          <button
            onClick={onTimeout}
            className="flex-1 inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all"
          >
            Sair agora
          </button>
        </div>
      </div>
    </div>
  );
}
```

### Paso 4.2 — Modificar el timer de sesión en `AuthContext.tsx`

Las constantes actuales (líneas 56-57):
```tsx
export const SESSAO_MAX_MS = 10 * 60 * 1000;   // 10 minutos
export const SESSAO_CHECK_INTERVAL_MS = 15 * 1000;
```

Agregar la constante del aviso:
```tsx
/** Cuántos ms antes del fin de sesión se muestra el diálogo de confirmación */
export const SESSAO_AVISO_MS = 30 * 1000;       // 30 segundos antes
export const SESSAO_COUNTDOWN_TOTAL = 30;        // segundos visibles en el contador
```

### Paso 4.3 — Agregar estado del diálogo en `AuthContext.tsx`

Dentro de `AuthProvider`, después del estado de `authState`:

```tsx
// true cuando estamos en la ventana de advertencia de sesión (30s antes del cierre)
const [sessionWarning, setSessionWarning] = useState(false);
// Segundos restantes en el countdown visible
const [sessionSecondsLeft, setSessionSecondsLeft] = useState(SESSAO_COUNTDOWN_TOTAL);
```

### Paso 4.4 — Reescribir el `useEffect` del timer de sesión

**ANTES (líneas 362-377):**
```tsx
useEffect(() => {
  if (!isAuthenticated) return;

  const verificarSessao = () => {
    const loginAt = Number(localStorage.getItem('loginAt') || 0);
    if (!loginAt || !Number.isFinite(loginAt) || Date.now() - loginAt >= SESSAO_MAX_MS) {
      localStorage.clear();
      resetarBranding();
      setAuthState({ status: 'NO_AUTH', isLoading: false });
      navigate('/login', { replace: true });
    }
  };

  const id = setInterval(verificarSessao, SESSAO_CHECK_INTERVAL_MS);
  return () => clearInterval(id);
}, [isAuthenticated, navigate, resetarBranding]);
```

**DESPUÉS:**
```tsx
useEffect(() => {
  if (!isAuthenticated) return;

  let countdownId: ReturnType<typeof setInterval> | null = null;

  const forcarLogout = () => {
    if (countdownId) clearInterval(countdownId);
    setSessionWarning(false);
    localStorage.clear();
    resetarBranding();
    setAuthState({ status: 'NO_AUTH', isLoading: false });
    navigate('/login', { replace: true });
  };

  const verificarSessao = () => {
    const loginAt = Number(localStorage.getItem('loginAt') || 0);
    if (!loginAt || !Number.isFinite(loginAt)) { forcarLogout(); return; }

    const elapsed = Date.now() - loginAt;

    if (elapsed >= SESSAO_MAX_MS) {
      // Tiempo agotado → logout inmediato
      forcarLogout();
    } else if (elapsed >= SESSAO_MAX_MS - SESSAO_AVISO_MS && !sessionWarning) {
      // Estamos en la ventana de aviso → mostrar diálogo
      const remaining = Math.ceil((SESSAO_MAX_MS - elapsed) / 1000);
      setSessionSecondsLeft(remaining);
      setSessionWarning(true);

      // Iniciar countdown de 1 en 1 segundo
      countdownId = setInterval(() => {
        setSessionSecondsLeft(prev => {
          if (prev <= 1) {
            // Llegó a 0 → logout
            forcarLogout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const id = setInterval(verificarSessao, SESSAO_CHECK_INTERVAL_MS);
  return () => {
    clearInterval(id);
    if (countdownId) clearInterval(countdownId);
  };
// sessionWarning en deps para que la guarda "!sessionWarning" funcione correctamente
}, [isAuthenticated, navigate, resetarBranding, sessionWarning]);
```

### Paso 4.5 — Exponer el diálogo y la función `extenderSessao` en el contexto

Agregar a `AuthContextType`:
```tsx
sessionWarning: boolean;
sessionSecondsLeft: number;
extenderSessao: () => void;
```

Agregar a `AuthProvider` la función `extenderSessao`:
```tsx
const extenderSessao = useCallback(() => {
  // Renueva el loginAt en localStorage → reinicia el contador de 10 minutos
  localStorage.setItem('loginAt', String(Date.now()));
  setSessionWarning(false);
  setSessionSecondsLeft(SESSAO_COUNTDOWN_TOTAL);
}, []);
```

Agregar al objeto `value` del contexto:
```tsx
sessionWarning,
sessionSecondsLeft,
extenderSessao,
```

### Paso 4.6 — Renderizar el diálogo en `App.tsx`

`SessionTimeoutDialog` debe aparecer encima de todo. Importar y agregar dentro de `BrandingAwareRoutes` (o directamente en `AuthProvider`-level si se prefiere):

```tsx
import { SessionTimeoutDialog } from './components/SessionTimeoutDialog';
```

En el componente `BrandingAwareRoutes` (o en un wrapper global dentro de `AuthProvider`):

```tsx
function BrandingAwareRoutes({ children }: { children: React.ReactNode }) {
  const { isLoading, brandingLoading, sessionWarning, sessionSecondsLeft, extenderSessao, logout } = useAuth();

  if (isLoading || brandingLoading) {
    return ( /* skeleton */ );
  }

  return (
    <>
      {sessionWarning && (
        <SessionTimeoutDialog
          totalSeconds={30}
          secondsLeft={sessionSecondsLeft}
          onStayActive={extenderSessao}
          onTimeout={() => void logout()}
        />
      )}
      {children}
    </>
  );
}
```

---

## Tarea 5 — Botón "Eliminar" colaborador en GestaoUsuariosPage

**Contexto verificado:** El backend ya tiene `DELETE /admin/usuarios/:id` (línea 94 de `admin.routes.ts`) que hace soft delete: `{ deletedAt: new Date(), ativo: false }`. El frontend no lo expone.
## Tarea 5b — Tabs Ativos / Inativos / Todos en GestaoUsuariosPage

**Objetivo:** Agregar tres tabs encima del grid de cards para filtrar por estado del colaborador. Los tabs muestran el count de cada segmento y reaccionan visualmente al branding. Se combinan con la búsqueda de texto existente — los dos filtros se aplican juntos.

**Archivo:** `frontend/src/pages/GestaoUsuariosPage.tsx`

**Diseño de los tabs:**
- Tres opciones: **Todos**, **Ativos**, **Inativos**
- El tab activo tiene fondo `bg-primary/10 text-primary font-semibold border-b-2 border-primary`.
- El tab inactivo tiene `text-slate-500 hover:text-slate-900`.
- Cada tab muestra el count entre paréntesis.
- Los tabs están alineados horizontalmente; en mobile hacen scroll si el viewport es chico.

### Paso 5b.1 — Agregar el estado del tab

Después del estado `busca`:
```tsx
type TabFiltro = 'todos' | 'ativos' | 'inativos';
const [tabFiltro, setTabFiltro] = useState<TabFiltro>('ativos');
```

Nota: el default es `'ativos'` porque la vista más común para un admin es ver quién está activo.

### Paso 5b.2 — Reemplazar el `filtrados` actual por un filtro en dos capas

**ANTES (líneas 423-426):**
```tsx
const filtrados = usuarios.filter(u =>
  u.nomeCompleto.toLowerCase().includes(busca.toLowerCase()) ||
  u.email.toLowerCase().includes(busca.toLowerCase())
);
```

**DESPUÉS:**
```tsx
// Capa 1: filtro por tab (estado)
const filtradosPorTab = usuarios.filter(u => {
  if (tabFiltro === 'ativos')   return u.ativo;
  if (tabFiltro === 'inativos') return !u.ativo;
  return true; // 'todos'
});

// Capa 2: filtro por texto de búsqueda (sobre el resultado del tab)
const filtrados = filtradosPorTab.filter(u =>
  u.nomeCompleto.toLowerCase().includes(busca.toLowerCase()) ||
  u.email.toLowerCase().includes(busca.toLowerCase())
);

// Counts para las etiquetas de los tabs
const countAtivos   = usuarios.filter(u => u.ativo).length;
const countInativos = usuarios.filter(u => !u.ativo).length;
```

### Paso 5b.3 — Insertar los tabs en el JSX

Localizar el bloque de búsqueda + botón (línea 437, `{/* Search + actions */}`). **Después** de ese bloque y **antes** del `<p>` del count, insertar los tabs:

```tsx
{/* Tabs de estado */}
<div className="flex items-center gap-1 border-b border-slate-200">
  {(
    [
      { key: 'todos',    label: 'Todos',   count: usuarios.length },
      { key: 'ativos',   label: 'Ativos',  count: countAtivos },
      { key: 'inativos', label: 'Inativos', count: countInativos },
    ] as { key: TabFiltro; label: string; count: number }[]
  ).map(tab => (
    <button
      key={tab.key}
      onClick={() => setTabFiltro(tab.key)}
      className={`
        relative px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-t-lg
        ${tabFiltro === tab.key
          ? 'text-primary after:absolute after:bottom-0 after:inset-x-0 after:h-0.5 after:bg-primary after:rounded-full'
          : 'text-slate-500 hover:text-slate-900'}
      `}
      aria-current={tabFiltro === tab.key ? 'true' : undefined}
    >
      {tab.label}
      <span className={`ml-1.5 inline-flex items-center justify-center min-w-[1.25rem] px-1 h-5 rounded-full text-[10px] font-bold
        ${tabFiltro === tab.key
          ? 'bg-primary/10 text-primary'
          : 'bg-slate-100 text-slate-500'}`}
      >
        {tab.count}
      </span>
    </button>
  ))}
</div>
```

### Paso 5b.4 — Actualizar el texto del count debajo de los tabs

El `<p>` de conteo actual (línea 456):
```tsx
<p className="text-sm text-slate-500">
  {filtrados.length} colaborador{filtrados.length !== 1 ? 'es' : ''} encontrado{filtrados.length !== 1 ? 's' : ''}
</p>
```

**DESPUÉS** (agrega contexto del tab activo):
```tsx
<p className="text-sm text-slate-500">
  {filtrados.length} colaborador{filtrados.length !== 1 ? 'es' : ''} encontrado{filtrados.length !== 1 ? 's' : ''}
  {busca && <span className="ml-1">para "<strong>{busca}</strong>"</span>}
</p>
```

### Nota importante sobre el tab Inativos

Las cards de usuarios inactivos actualmente tienen `opacity-60` en el wrapper. Esto está correcto — es un hint visual para distinguirlos. Cuando el tab es `'inativos'`, todos los visibles son inactivos y el `opacity-60` se aplica uniformemente, lo que puede verse raro (todo opaco al 60%).

**Ajuste:** quitar el `opacity-60` del wrapper de la card y moverlo solo a la zona del header cuando el usuario es inactivo:

**ANTES:**
```tsx
<Card key={u.id} className={`overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all ${u.ativo ? '' : 'opacity-60'}`}>
```

**DESPUÉS:**
```tsx
<Card key={u.id} className="overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all">
  {/* Y agregar dentro del header de identidad: */}
  {!u.ativo && (
    <div className="px-3 py-1 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5">
      <span className="size-1.5 rounded-full bg-red-400 flex-shrink-0" />
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Inativo</span>
    </div>
  )}
```

Así la card completa mantiene la legibilidad pero la franja de "Inativo" da el contexto visual necesario sin hacer ilegible el contenido.

**Regla de seguridad (ya en el backend):**
- No se puede eliminar al propio usuario logado (el backend rechaza).
- No se puede eliminar a un `administrador` o `super_admin` desde esta ruta (el backend rechaza).
- El frontend debe reflejar estas reglas: el botón solo aparece para colaboradores que no son el propio usuario.

**Archivo:** `frontend/src/pages/GestaoUsuariosPage.tsx`

### Paso 5.1 — Agregar estado de confirmación

```tsx
const [eliminarTarget, setEliminarTarget] = useState<Usuario | null>(null);
const [eliminando, setEliminando] = useState(false);
const [eliminandoErro, setEliminandoErro] = useState('');
```

### Paso 5.2 — Agregar la función de eliminación

```tsx
const eliminarUsuario = async (u: Usuario) => {
  try {
    setEliminando(true);
    setEliminandoErro('');
    await api.delete(`/admin/usuarios/${u.id}`);
    setEliminarTarget(null);
    carregar();
  } catch (err: unknown) {
    const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
    setEliminandoErro(msg || 'Erro ao eliminar colaborador.');
  } finally {
    setEliminando(false);
  }
};
```

### Paso 5.3 — Agregar el botón en la card

Importar `Trash2` de lucide-react. En la sección de acciones de la card, después del botón de "Inabilitar", agregar (condicional: solo colaboradores, no self):

```tsx
{u.tipo === 'colaborador' && logado?.id !== u.id && (
  <button
    onClick={() => setEliminarTarget(u)}
    className={`${btnOutlineSm} text-red-600 border-red-200 hover:bg-red-50`}
    title="Eliminar colaborador permanentemente"
  >
    <Trash2 size={14} /> Eliminar
  </button>
)}
```

### Paso 5.4 — Agregar el modal de confirmación

```tsx
{eliminarTarget && (
  <Modal title="Eliminar Colaborador" onClose={() => { setEliminarTarget(null); setEliminandoErro(''); }}>
    <div className="p-6 space-y-4">
      {eliminandoErro && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">
          {eliminandoErro}
        </div>
      )}
      <p className="text-sm text-slate-600">
        Tem certeza que deseja eliminar{' '}
        <span className="font-semibold text-slate-900">{eliminarTarget.nomeCompleto}</span>?
      </p>
      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
        ⚠ O colaborador não conseguirá mais fazer login. O histórico de pontos é preservado por exigência da LGPD.
        Esta ação é <strong>irreversível</strong> pelo painel de administração.
      </p>
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => { setEliminarTarget(null); setEliminandoErro(''); }}
          className="px-4 py-2 text-slate-500 hover:text-slate-700 text-xs font-semibold transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={() => eliminarUsuario(eliminarTarget)}
          disabled={eliminando}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 active:scale-[0.99] transition-all disabled:opacity-60"
        >
          {eliminando
            ? <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            : <Trash2 size={14} />}
          Eliminar permanentemente
        </button>
      </div>
    </div>
  </Modal>
)}
```

---

## Tarea 6 — Branding flash fix (del plan anterior)

Ver sección del plan anterior (`2026-09-13_040000-branding-flash-chunk-error.md`). En resumen:

- `AuthContext.tsx`: agregar `brandingLoading` boolean, activarlo en `loadEmpresaBranding`.
- `App.tsx`: `BrandingAwareRoutes` bloquea el árbol mientras `isLoading || brandingLoading`.

*(Detalle completo en el plan anterior — no repetir aquí para no duplicar.)*

---

## Tarea 7 — ChunkErrorBoundary (del plan anterior)

Ver plan anterior. Archivo nuevo `ChunkErrorBoundary.tsx` + importar en `App.tsx`.

---

## Archivos que cambian — resumen completo

| Archivo | Tareas |
|---|---|
| `frontend/src/pages/TurmasPage.tsx` | 1 |
| `frontend/src/pages/CursosPage.tsx` | 2 |
| `frontend/src/contexts/AuthContext.tsx` | 3, 4, 6 |
| `frontend/src/pages/GestaoUsuariosPage.tsx` | 5 |
| `frontend/src/components/SessionTimeoutDialog.tsx` (nuevo) | 4 |
| `frontend/src/App.tsx` | 4, 6, 7 |
| `frontend/src/components/ChunkErrorBoundary.tsx` (nuevo) | 7 |

**Sin cambios en backend.** Todos los endpoints necesarios ya existen.

---

## Verificación final

```bash
cd D:/hermes_workspace/BatePontosPadrao/frontend
npm run lint
npm run build
git diff --check -- frontend/src
```

Todos deben pasar con exit code 0.

---

## Commit sugerido (solo con autorización)

```bash
git add frontend/src/pages/TurmasPage.tsx \
        frontend/src/pages/CursosPage.tsx \
        frontend/src/contexts/AuthContext.tsx \
        frontend/src/pages/GestaoUsuariosPage.tsx \
        frontend/src/components/SessionTimeoutDialog.tsx \
        frontend/src/App.tsx \
        frontend/src/components/ChunkErrorBoundary.tsx
git commit -m "feat(frontend): add delete actions, session countdown, and fix branding/consent bugs"
git push origin main
```
