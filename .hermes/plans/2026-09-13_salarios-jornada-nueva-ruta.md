# Salários e Jornada — Nueva Ruta Dedicada

> **Goal:** Mover la sección "Salários e jornada" del DashboardAdmin a una ruta propia
> `/admin/salarios`, con acceso desde el menú lateral, link al relatorio detallado por
> colaborador, leyenda de clasificación de días mejorada, y nota de horas extras reordenada.

---

## Contexto

| Pieza | Ubicación actual |
|---|---|
| Cards de salario | `DashboardAdmin.tsx` línea 323–347 |
| Menú lateral | `AppShell.tsx` — sección `useNavItems()` rol `administrador` |
| Ruta del relatorio | `/admin/relatorio?userId=<uuid>` (`RelatorioDetalhadoPage.tsx`) |
| Tipo de datos | `SalarioMensalColaborador` en `types/contrato.ts` |
| Ruta router | `App.tsx` bloque `administrador` |

---

## Cambios planificados

### T1 — Crear `SalariosJornadaPage.tsx`

**Archivo a crear:** `frontend/src/pages/SalariosJornadaPage.tsx`

Es una extracción+mejora del bloque de salarios del DashboardAdmin.

**Contenido de la página:**
- Usa `AppShell` con title `Salários e Jornada` y subtitle dinámico del mes
- Selector de mes/año (igual al DashboardAdmin — copiar `mesSelecionado`, `anoSelecionado`,
  `irMesAnterior`, `irMesSeguinte`, `bloqueiaMesSeguinte`)
- `GET /api/admin/salario-mensal?mes=&ano=` — mismo endpoint
- Grid de cards, una por colaborador

**Mejoras en cada card:**

1. **Header de la card** — añadir link al relatorio:
   ```tsx
   // Al lado del nombre, agregar un Link/button
   <Link
     to={`/admin/relatorio?userId=${salario.usuarioId}&mes=${mesSelecionado}&ano=${anoSelecionado}`}
     className="ml-auto text-xs text-primary hover:underline flex items-center gap-1"
   >
     <ExternalLink size={12} /> Ver relatorio
   </Link>
   ```

2. **Reordenar el bloque de horas extras:**
   - Orden ACTUAL: grid pagamento/horas → `[nota extras amber]` → grid excedente/estimado → classificação
   - Orden NUEVO:  grid pagamento/horas → grid excedente/estimado → `[nota extras amber]` → classificação
   - La nota de horas extras se mueve DESPUÉS del grid de excedente/estimado.

3. **Leyenda de clasificación de días — mejorar legibilidad:**

   Reemplazar el grid de 5 iconos emoji sin etiqueta de texto visible por:

   ```tsx
   <div className="border-t border-slate-100 pt-3">
     <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
       Classificação dos dias
     </p>
     <div className="grid grid-cols-5 gap-1">
       {[
         { label: 'Completo',    count: salario.diasCompletos,   bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
         { label: 'Parcial',     count: salario.diasParciais,    bg: 'bg-amber-50',   text: 'text-amber-700',   dot: 'bg-amber-400'  },
         { label: 'Irregular',   count: salario.diasIrregulares, bg: 'bg-red-50',     text: 'text-red-700',     dot: 'bg-red-500'    },
         { label: 'Falta',       count: salario.diasFalta,       bg: 'bg-slate-100',  text: 'text-slate-700',   dot: 'bg-slate-400'  },
         { label: 'Não lab.',    count: salario.diasNaoLaborais, bg: 'bg-slate-50',   text: 'text-slate-500',   dot: 'bg-slate-300'  },
       ].map(({ label, count, bg, text, dot }) => (
         <div key={label} className={`${bg} ${text} rounded p-2 text-center`}>
           <span className={`inline-block w-2 h-2 rounded-full ${dot} mb-1`} />
           <p className="text-[10px] leading-tight font-medium">{label}</p>
           <p className="text-sm font-bold tabular-nums">{count}</p>
         </div>
       ))}
     </div>
   </div>
   ```
   — Esto reemplaza emoji por dot de color + etiqueta de texto + número en grande.
   — Es legible sin `title` tooltip. Sin emoji.

### T2 — Limpiar `DashboardAdmin.tsx`

- Eliminar el bloque `<section>` de "Salários e jornada" completo (líneas 323–347).
- Conservar el import de `SalarioMensalColaborador` si sigue en uso, de lo contrario quitarlo.
- Conservar el `useState(salarios)` y el fetch de `/admin/salario-mensal` si sigue habiendo
  una referencia en el dashboard. Si no queda ninguna, eliminar ambos también.
- Verificar que no queden imports sin usar (TypeScript los marcará).

### T3 — Registrar ruta en `App.tsx`

En el bloque `administrador`:
```tsx
const SalariosJornadaPage = lazy(() => import('./pages/SalariosJornadaPage'));
// ...
<Route path="/admin/salarios" element={<Suspense fallback={<Spinner />}><SalariosJornadaPage /></Suspense>} />
```

### T4 — Agregar ítem en el menú lateral (`AppShell.tsx`)

En `useNavItems()`, rol `administrador`, sin sección (bloque principal):
```ts
{ to: '/admin/salarios', label: 'Salários', icon: <Banknote size={18} /> },
```
Importar `Banknote` desde `lucide-react` (ya disponible en la lib, no requiere install).

Posición sugerida: después de `Relatórios` y antes de `Configurações`.

---

## Archivos afectados

| Archivo | Acción |
|---|---|
| `frontend/src/pages/SalariosJornadaPage.tsx` | **Crear** |
| `frontend/src/pages/DashboardAdmin.tsx` | Eliminar bloque salarios + limpiar imports/state |
| `frontend/src/App.tsx` | Agregar lazy import + ruta `/admin/salarios` |
| `frontend/src/components/AppShell.tsx` | Agregar ítem `Salários` al menú lateral |

---

## Verificación

```bash
cd frontend && npm run build
```
- Build sin errores TypeScript ni imports sin usar.
- Navegación: menú lateral → "Salários" → abre `/admin/salarios` con el grid de cards.
- Cada card muestra link "Ver relatorio" → abre `/admin/relatorio?userId=...`.
- Nota amber de horas extras aparece DESPUÉS del grid de excedente/estimado.
- Leyenda de clasificación muestra dot de color + texto + número (sin emoji).
- DashboardAdmin ya no muestra la sección de salarios.

---

## Riesgos / notas

- `RelatorioDetalhadoPage` ya acepta `?userId=` + `?mes=` + `?ano=`; verificar que
  los tres params sean leídos (actualmente lee `userId`, confirmar mes/ano).
- Si `RelatorioDetalhadoPage` no lee `mes`/`ano` de los query params, el link puede
  ignorarlos — pero el usuario llega igual al relatorio del trabajador correcto.
  Se puede mejorar en un segundo paso si hace falta.
