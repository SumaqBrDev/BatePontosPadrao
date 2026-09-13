# Relatório Detalhado — Totais, Skeleton Loading e Contraste de Branding

> **Programador junior competente.** Lee cada paso, entiende qué cambia y por qué,
> luego ejecuta. Ante cualquier duda, para y pregunta antes de actuar.

**Goal:** Agregar tres mejoras a la página de detalle de pontos de un colaborador:
1. Mostrar el tiempo total acumulado trabajado en el mes.
2. Reemplazar el spinner de carga con un skeleton estructurado que aparece mientras el API responde.
3. Aplicar el color primario del site como contraste sutil en las cards — sin sobrecargar el diseño.

**Tech stack:** React 18, TypeScript, Vite, Tailwind CSS (clases utilitarias + CSS custom props `--color-primary`), React Router v6.

**Archivos que cambian:**
- `frontend/src/components/ui.tsx` — agregar primitivas skeleton reutilizables
- `frontend/src/pages/RelatorioDetalhadoPage.tsx` — todo lo demás

**Backend:** sin cambios. El endpoint `/admin/relatorio/detalhado` ya devuelve `totalTrabalhado` en cada registro.

---

## Estado actual del código (referencia crítica antes de editar)

### `RelatorioDetalhadoPage.tsx` — estructura del JSX (líneas 219-453)

```
AppShell
├── Toast (fijo, siempre visible)
└── <div className="max-w-4xl mx-auto space-y-5">     ← contenedor principal
    ├── Action row (BackButton + Excel)               ← siempre visible
    ├── {dados && <Card ... />}                        ← Employee card (solo si hay datos)
    ├── Month nav                                      ← siempre visible
    ├── Summary pills (grid 3 cols)                   ← ⚠️ muestra 0s mientras carga
    └── <Card overflow-hidden>
            {loading ? <Spinner />                     ← ⚠️ spinner solo aquí adentro
             : ... tabla}
```

**Problemas concretos a resolver:**
- El `Spinner` está **adentro del Card de la tabla**, pero la summary pills grid muestra `0 0 0` mientras carga. Hay que mover el control de loading para que envuelva employee card + summary + tabla juntos.
- La summary pills grid tiene **3 columnas** (Completos, Parciais, Irregulares). Hay que reemplazarla por **4 cards** que incluyan el total de tiempo.
- La columna `Total` en la tabla **ya existe** (línea 344). No hay que crearla, solo usarla.

---

## Tarea 1 — Agregar helpers de duración en `RelatorioDetalhadoPage.tsx`

**Objetivo:** Convertir los valores `totalTrabalhado` de cada registro en un total mensual legible. Sin helpers robustos, una sola fila con formato inesperado puede mostrar `NaN` en toda la pantalla.

**Archivo:** `frontend/src/pages/RelatorioDetalhadoPage.tsx`

**Dónde insertar:** Después de la función `isToday` (línea 75), antes de `export default function RelatorioDetalhadoPage()`.

**Paso 1.1 — Agregar el parser**

```tsx
function parseWorkedMinutes(value: string | null): number {
  if (!value) return 0;

  // Formato "HH:mm" o "HH:mm:ss" (como lo devuelve Prisma/PostgreSQL para tipo time)
  const timeMatch = String(value).match(/^(\d{1,3}):(\d{2})(?::\d{2})?$/);
  if (timeMatch) {
    const hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2]);
    if (Number.isFinite(hours) && Number.isFinite(minutes)) {
      return hours * 60 + minutes;
    }
  }

  // Fallback defensivo: si el backend serializa como ISO timestamp
  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return date.getUTCHours() * 60 + date.getUTCMinutes();
  }

  return 0; // cualquier formato desconocido → 0, sin crash
}
```

**Paso 1.2 — Agregar el formateador**

```tsx
function formatWorkedMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.floor(totalMinutes));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  return `${hours}h${String(minutes).padStart(2, '0')}`;
}
// Ejemplos: 0 → "0h00" | 90 → "1h30" | 480 → "8h00" | 510 → "8h30"
```

**Paso 1.3 — Agregar las constantes derivadas en el componente**

Localizar las líneas 215-217 (justo antes del `return`):

```tsx
// ANTES (líneas 215-217)
const completos   = dados?.registros.filter(r => r.status === 'verde').length ?? 0;
const incompletos = dados?.registros.filter(r => r.status === 'amarelo' || r.status === 'incompleto').length ?? 0;
const problemas   = dados?.registros.filter(r => r.status === 'vermelho').length ?? 0;
```

Agregar DESPUÉS de esas tres líneas, sin borrarlas:

```tsx
// Nuevas constantes de totales — agregar a continuación de las tres anteriores
const totalDiasRegistrados = dados?.registros.length ?? 0;
const totalMinutosTrabalhados = dados?.registros.reduce(
  (sum, r) => sum + parseWorkedMinutes(r.totalTrabalhado),
  0,
) ?? 0;
const totalTrabalhadoLabel = formatWorkedMinutes(totalMinutosTrabalhados);
```

**Verificación:** TypeScript debe inferir `number` y `string` sin `any`. Si marca error, revisar que `Registro.totalTrabalhado` siga siendo `string | null` (línea 28 del archivo).

---

## Tarea 2 — Agregar primitivas skeleton en `ui.tsx`

**Objetivo:** Crear `SkeletonBlock` y `SkeletonCard` reutilizables en el archivo compartido, usando el color primario del site con alfa muy bajo para que la animación pulse coincida con el branding.

**Archivo:** `frontend/src/components/ui.tsx`

**Dónde insertar:** Después de la función `Card` (después de la línea 77), antes del comentario `/* Semantic accent tones */`.

**IMPORTANTE:** `SkeletonCard` usa `Card` internamente, por eso debe ir **después** de que `Card` esté definida. No la pongas antes.

**Paso 2.1 — Insertar el bloque completo**

```tsx
/* ------------------------------------------------------------------ */
/* Skeleton primitives — brand-aware loading placeholders             */
/* ------------------------------------------------------------------ */

export function SkeletonBlock({
  className = '',
}: {
  className?: string;
}) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-primary/[0.08] border border-primary/10 ${className}`}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard({
  className = '',
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Card className={`p-5 border-primary/15 bg-primary/[0.04] ${className}`}>
      {children ?? (
        <div className="space-y-3">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-8 w-32" />
          <SkeletonBlock className="h-3 w-20" />
        </div>
      )}
    </Card>
  );
}
```

**Por qué estos alfas:**
- `bg-primary/[0.08]` en SkeletonBlock → tinte muy sutil del color de empresa, no choca con el fondo blanco.
- `bg-primary/[0.04]` en SkeletonCard → casi imperceptible como fondo, pero distingue el área de carga.
- Sin solid green — eso queda reservado para acciones primarias (botones CTA).

---

## Tarea 3 — Agregar componente `RelatorioDetalhadoSkeleton`

**Objetivo:** Construir el esqueleto de la página que se muestra mientras carga. Debe replicar la **forma** del layout real: employee card, métricas, tabla. El action row y el month nav **no** van en el skeleton porque siempre están visibles.

**Archivo:** `frontend/src/pages/RelatorioDetalhadoPage.tsx`

**Dónde insertar:** Después de `formatWorkedMinutes` (Tarea 1), antes de `export default function RelatorioDetalhadoPage()`.

**Paso 3.1 — Actualizar el import de `ui.tsx` primero**

Línea 6 actual:
```tsx
import { BackButton, Card, Spinner, StatusPill, Modal, inputCls, labelCls, btnPrimary, btnOutline } from '../components/ui';
```

Reemplazar con:
```tsx
import { BackButton, Card, SkeletonBlock, SkeletonCard, StatusPill, Modal, inputCls, labelCls, btnPrimary, btnOutline } from '../components/ui';
```

Cambios:
- ❌ Eliminar `Spinner` — ya no se usa después de este plan.
- ✅ Agregar `SkeletonBlock` y `SkeletonCard`.

**Pitfall:** Si dejas `Spinner` en el import sin usarlo, TypeScript falla con `TS6133: 'Spinner' is declared but its value is never read` y el build no pasa.

**Paso 3.2 — Insertar el componente skeleton**

```tsx
function RelatorioDetalhadoSkeleton() {
  return (
    <>
      {/* Employee card skeleton */}
      <SkeletonCard>
        <div className="flex items-center gap-4">
          <SkeletonBlock className="size-14 rounded-full flex-shrink-0" />
          <div className="space-y-2 flex-1 min-w-0">
            <SkeletonBlock className="h-4 w-56 max-w-full" />
            <SkeletonBlock className="h-3 w-72 max-w-full" />
            <SkeletonBlock className="h-6 w-24 rounded-full" />
          </div>
        </div>
      </SkeletonCard>

      {/* Metrics grid skeleton — 4 cards igual que el layout real */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>

      {/* Table skeleton */}
      <SkeletonCard className="overflow-hidden p-0">
        {/* Table header area */}
        <div className="px-5 py-4 border-b border-primary/10 flex items-center justify-between">
          <SkeletonBlock className="h-4 w-40" />
          <SkeletonBlock className="h-3 w-32" />
        </div>
        {/* Table rows */}
        <div className="divide-y divide-primary/10">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 flex items-center gap-4">
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-4 flex-1" />
              <SkeletonBlock className="h-4 w-16" />
              <SkeletonBlock className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </SkeletonCard>
    </>
  );
}
```

---

## Tarea 4 — Reestructurar el JSX para usar skeleton a nivel de página

**Objetivo:** Mover el control `loading` para que envuelva employee card + summary + tabla en un solo bloque. Así cuando carga, se muestra el skeleton completo; cuando termina, se muestra el contenido real. El action row y el month nav quedan **fuera** del condicional porque siempre son útiles.

**Archivo:** `frontend/src/pages/RelatorioDetalhadoPage.tsx`

**Estructura completa del contenedor principal después del cambio (líneas 230-408):**

Localizar la apertura del div principal:
```tsx
{/* ANTES — línea 230 */}
<div className="max-w-4xl mx-auto space-y-5">
  {/* Action row */}
  ...
  {/* Employee Card */}
  {dados && (<Card ...>)}
  {/* Month Nav */}
  ...
  {/* Summary Pills */}
  <div className="grid grid-cols-3 gap-3"> ... </div>
  {/* Table */}
  <Card className="overflow-hidden">
    {loading ? (
      <div className="flex justify-center py-16"><Spinner /></div>
    ) : ...}
  </Card>
</div>
```

Reemplazar **todo el contenido** del `<div className="max-w-4xl mx-auto space-y-5">` con la nueva estructura:

```tsx
<div className="max-w-4xl mx-auto space-y-5">
  {/* Action row — siempre visible; el botón Excel se deshabilita automáticamente cuando !dados */}
  <div className="flex items-center justify-between gap-3">
    <BackButton label="Voltar" />
    <div className="flex items-center gap-2">
      {isMesAnterior && dados && (
        <button
          onClick={preencherFaltantes}
          disabled={preenchendoFaltantes}
          className={btnOutline}
        >
          {preenchendoFaltantes
            ? <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            : <CalendarPlus size={14} />}
          Preencher Faltantes
        </button>
      )}
      <button
        onClick={exportarExcel}
        disabled={!dados || dados.registros.length === 0}
        className={btnPrimary}
      >
        <Download size={14} /> Excel
      </button>
    </div>
  </div>

  {/* Month nav — siempre visible para que el usuario pueda navegar incluso mientras carga */}
  <div className="flex items-center justify-between bg-primary/[0.04] border border-primary/15 rounded-xl px-6 py-4">
    <button onClick={() => navMes(-1)} className="text-slate-400 hover:text-primary transition-colors p-1" aria-label="Mês anterior">
      <ChevronLeft size={20} />
    </button>
    <span className="font-semibold text-sm text-slate-900 capitalize">{periodoLabel}</span>
    <button onClick={() => navMes(+1)} disabled={mes === mesAtual && ano === anoAtual} className="text-slate-400 hover:text-primary transition-colors p-1 disabled:opacity-30" aria-label="Próximo mês">
      <ChevronRight size={20} />
    </button>
  </div>

  {/* Contenido condicional: skeleton durante carga, contenido real después */}
  {loading ? (
    <RelatorioDetalhadoSkeleton />
  ) : (
    <>
      {/* Employee Card — solo se renderiza si ya hay datos */}
      {dados && (
        <Card className="p-5 flex items-center gap-4 border-primary/15 bg-primary/[0.04]">
          <div className="size-14 rounded-full flex items-center justify-center font-bold text-lg bg-primary/10 text-primary flex-shrink-0">
            {dados.usuario.nomeCompleto.split(' ').map(n => n[0]).slice(0, 2).join('')}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-base text-slate-900 truncate">{dados.usuario.nomeCompleto}</p>
            <p className="text-xs text-slate-500 truncate">{dados.usuario.email}</p>
            <span className="inline-block mt-1">
              <StatusPill tone="primary">{dados.usuario.tipo}</StatusPill>
            </span>
          </div>
        </Card>
      )}

      {/* Metrics — 4 KPI cards (reemplaza el viejo grid de 3 pills) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 border-primary/20 bg-primary/[0.06]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total trabalhado</p>
          <p className="mt-3 text-2xl font-extrabold text-primary tabular-nums">{totalTrabalhadoLabel}</p>
          <p className="text-xs text-slate-500 mt-1">
            {totalDiasRegistrados} dia{totalDiasRegistrados !== 1 ? 's' : ''} registrados
          </p>
        </Card>

        <Card className="p-4 border-emerald-200 bg-emerald-50/70">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Completos</p>
          <p className="mt-3 text-2xl font-extrabold text-emerald-700 tabular-nums">{completos}</p>
          <p className="text-xs text-slate-500 mt-1">dias completos</p>
        </Card>

        <Card className="p-4 border-amber-200 bg-amber-50/70">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Parciais</p>
          <p className="mt-3 text-2xl font-extrabold text-amber-700 tabular-nums">{incompletos}</p>
          <p className="text-xs text-slate-500 mt-1">incompletos</p>
        </Card>

        <Card className="p-4 border-red-200 bg-red-50/70">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Irregulares</p>
          <p className="mt-3 text-2xl font-extrabold text-red-700 tabular-nums">{problemas}</p>
          <p className="text-xs text-slate-500 mt-1">exigem atenção</p>
        </Card>
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-primary/15">
        {!userId ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <p className="text-slate-600 font-medium">Selecione um colaborador para visualizar o relatório detalhado.</p>
            <button onClick={() => navigate('/admin')} className={btnOutline}>
              Voltar ao dashboard
            </button>
          </div>
        ) : !dados || dados.registros.length === 0 ? (
          <div className="text-center py-12 px-8">
            <p className="text-sm font-semibold text-slate-700">Nenhum registro em {periodoLabel}</p>
            <p className="text-xs text-slate-500 mt-1">Use os botões ← → para navegar para outro mês.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* Table header with period total context */}
            <div className="px-5 py-3 border-b border-primary/10 bg-primary/[0.06] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Registros de ponto</h2>
              <p className="text-xs text-slate-500">
                Total acumulado:{' '}
                <strong className="text-primary tabular-nums">{totalTrabalhadoLabel}</strong>
              </p>
            </div>
            <table className="w-full min-w-[680px]">
              <thead>
                <tr className="border-b border-primary/15 bg-primary/[0.06] text-xs font-semibold text-slate-500">
                  <th className="p-4 pl-6 text-left">Data</th>
                  <th className="p-3 text-center">Entrada</th>
                  <th className="p-3 text-center">Al. Saída</th>
                  <th className="p-3 text-center">Al. Retorno</th>
                  <th className="p-3 text-center">Saída</th>
                  <th className="p-3 text-center">Total</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-4 pr-6 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dados.registros.map(r => {
                  const cfg = STATUS_CONFIG[r.status];
                  const hasHistorico = (r.historicos?.length ?? 0) > 0;
                  return (
                    <Fragment key={r.id}>
                      <tr
                        className={`hover:bg-primary/[0.035] transition-colors ${hasHistorico ? 'cursor-pointer' : ''}`}
                        onClick={() => hasHistorico && setExpandedRow(expandedRow === r.id ? null : r.id)}
                      >
                        <td className="p-4 pl-6 text-sm font-medium text-slate-900">
                          {fmtData(r.dataRegistro)}
                          {r.editado && <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-primary">editado</span>}
                        </td>
                        <td className="p-3 text-center text-sm text-slate-600">{fmt(r.horaEntrada)}</td>
                        <td className="p-3 text-center text-sm text-slate-600">{fmt(r.saidaAlmoco)}</td>
                        <td className="p-3 text-center text-sm text-slate-600">{fmt(r.retornoAlmoco)}</td>
                        <td className="p-3 text-center text-sm text-slate-600">{fmt(r.horaSaida)}</td>
                        <td className="p-3 text-center text-sm font-semibold text-slate-900 tabular-nums">
                          {r.totalTrabalhado ? String(r.totalTrabalhado).slice(0, 5) : '--'}
                        </td>
                        <td className="p-4 pr-6 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${cfg.cls}`}>
                            <span className={`size-1.5 rounded-full ${cfg.dot}`} />
                            {cfg.label}
                          </span>
                        </td>
                        <td className="p-4 pr-6 text-center">
                          {/* WU6 — toggles de status (Feriado/Faltou) com justificativa; página exclusiva de admin */}
                          {isToday(r.dataRegistro) ? (
                            <div className="w-[62px] inline-flex justify-center" />
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              {ehAdmin && (
                                <button
                                  onClick={() => { setStatusModal({ tipo: r.faltou ? 'desmarcar-faltou' : 'faltou', registro: r }); setStatusJustificativa(''); }}
                                  className={`p-2 rounded-lg transition-all ${r.faltou ? 'text-red-600 bg-red-50' : 'text-slate-300 hover:text-red-600 hover:bg-red-50'}`}
                                  title={r.faltou ? 'Remover falta' : 'Marcar falta'}
                                  aria-label={r.faltou ? 'Remover falta' : 'Marcar falta'}
                                >
                                  <CalendarOff size={15} />
                                </button>
                              )}
                              <button
                                onClick={() => { setStatusModal({ tipo: r.feriado ? 'desmarcar-feriado' : 'feriado', registro: r }); setStatusJustificativa(''); }}
                                className={`p-2 rounded-lg transition-all ${r.feriado ? 'text-amber-600 bg-amber-50' : 'text-slate-300 hover:text-amber-600 hover:bg-amber-50'}`}
                                title={r.feriado ? 'Desmarcar feriado' : 'Marcar feriado'}
                                aria-label={r.feriado ? 'Desmarcar feriado' : 'Marcar feriado'}
                              >
                                <Sun size={15} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                      {expandedRow === r.id && hasHistorico && (
                        <tr style={{ backgroundColor: 'var(--color-primary-bg)' }}>
                          <td colSpan={8} className="px-6 py-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wider mb-2 text-primary">Histórico de Edições</p>
                            {r.historicos!.map((h, i) => (
                              <div key={i} className="text-xs text-slate-600 mb-1">
                                <span className="text-slate-400 mr-2">{new Date(h.dataEdicao).toLocaleString('pt-BR')}</span>
                                {h.justificativa}
                              </div>
                            ))}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )}
</div>
```

**IMPORTANT — modal y toast permanecen INALTERADOS** (líneas 410-450). Solo cambia el bloque `<div className="max-w-4xl...">`.

---

## Tarea 5 — Verificación de TypeScript y build

**Objetivo:** Confirmar que todos los cambios compilan sin errores.

**Archivo:** ninguno (solo comandos de verificación)

**Paso 5.1 — Lint**

```bash
cd D:/hermes_workspace/BatePontosPadrao/frontend
npm run lint
```

Resultado esperado: exit code `0`, sin warnings de imports no usados.

Si aparece `'Spinner' is declared but its value is never read` → olvidaste eliminarlo del import (Tarea 3, Paso 3.1).

**Paso 5.2 — Build de producción**

```bash
npm run build
```

Resultado esperado:
```
✓ built in ...
```

Si aparece `Type error: ...` en `RelatorioDetalhadoPage.tsx` con `reduce`:
- Verificar que `dados?.registros` se resuelva correctamente.
- El `?? 0` del `reduce` NO aplica si usas optional chaining. Corrección:
  ```tsx
  const totalMinutosTrabalhados = (dados?.registros ?? []).reduce(
    (sum, r) => sum + parseWorkedMinutes(r.totalTrabalhado),
    0,
  );
  ```

**Paso 5.3 — Limpiar artefacto generado si git lo muestra**

```bash
cd D:/hermes_workspace/BatePontosPadrao
git status --short
```

Si aparece `M frontend/dist/index.html`, ejecutar:
```bash
git checkout -- frontend/dist/index.html
```

---

## Resumen de lo que cambia exactamente

### `frontend/src/components/ui.tsx`

| Cambio | Posición |
|--------|----------|
| Insertar bloque `SkeletonBlock` + `SkeletonCard` | Después de la función `Card` (línea 77 actual), antes de `/* Semantic accent tones */` |

### `frontend/src/pages/RelatorioDetalhadoPage.tsx`

| Cambio | Posición |
|--------|----------|
| Actualizar import (quitar `Spinner`, agregar `SkeletonBlock`, `SkeletonCard`) | Línea 6 |
| Insertar `parseWorkedMinutes` y `formatWorkedMinutes` | Después de `isToday` (línea 75), antes de `export default` |
| Insertar `RelatorioDetalhadoSkeleton` | Después de los helpers, antes de `export default` |
| Agregar `totalDiasRegistrados`, `totalMinutosTrabalhados`, `totalTrabalhadoLabel` | Después de `const problemas` (línea 217) |
| Reemplazar **todo el contenido** de `<div className="max-w-4xl mx-auto space-y-5">` | Líneas 231-408 |

**No tocar:**
- Toast (líneas 221-228) — permanece igual.
- Modal de justificativa (líneas 410-450) — permanece igual.
- Toda la lógica de estado, callbacks y efectos (líneas 77-213) — permanece igual.

---

## Tradeoffs y riesgos

| Riesgo | Mitigación |
|--------|-----------|
| `totalTrabalhado` llega en formato inesperado | `parseWorkedMinutes` tiene regex + fallback ISO + retorna 0 sin crash |
| Skeleton muy llamativo con color lime intenso | Alphas `0.04–0.08` — prácticamente invisible, solo diferencia la zona de carga |
| Skeleton muy pesado visualmente | 5 filas en la tabla, 4 metric cards — estructura equivalente al contenido real |
| Month nav siempre visible puede confundir mientras carga | El usuario puede cambiar de mes mientras carga, eso re-triggerea `carregar()` — comportamiento correcto |

---

## Verificación visual (QA rápido sin deploy)

```bash
cd D:/hermes_workspace/BatePontosPadrao/frontend
npm run dev
```

1. Login como admin.
2. Dashboard Admin → clic en cualquier colaborador de la tabla.
3. Verificar:
   - [ ] Se ve el skeleton mientras carga (no un spinner solitario).
   - [ ] Cuando termina de cargar: employee card, 4 metric cards, tabla con header de total.
   - [ ] La card "Total trabalhado" muestra un formato tipo `8h30`, no `NaN`, no `undefined`.
   - [ ] El month nav funciona antes y después de cargar.
   - [ ] Los 4 metric cards muestran `0h00`, `0`, `0`, `0` si no hay registros en ese mes.
   - [ ] El branding verde del site aparece solo como contraste sutil (tinte, no relleno sólido).
   - [ ] Los toggles Feriado/Faltou siguen funcionando.

---

## Commit sugerido (solo después de autorización explícita)

```bash
git add frontend/src/components/ui.tsx frontend/src/pages/RelatorioDetalhadoPage.tsx
git diff --cached --check
git commit -m "feat(frontend): add detailed report totals and skeleton loading"
git push origin main
```

No hacer commit/push sin autorización explícita del usuario.
