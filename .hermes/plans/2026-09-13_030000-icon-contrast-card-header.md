# Contraste de Iconos, Cabecera de Tabla y Card Header de Equipe

> **Para programador junior competente.** Leer cada paso completo. Entender qué cambia y por qué antes de editar. Ante cualquier duda, parar y preguntar.

**Goal:** Tres mejoras de contraste visual independientes:

1. `RelatorioDetalhadoPage` — íconos de Ações (`CalendarOff` = faltou, `Sun` = feriado) son invisibles en estado inactivo (`text-slate-300`). Corregir colores base y añadir efecto de brillo en hover.
2. `RelatorioDetalhadoPage` — El `<thead>` de la tabla ya recibió tinte brand en la última sesión; verificar que quedó correcto y no hay regresión.
3. `GestaoUsuariosPage` — La sección de identidad de cada card (avatar + nombre + email) no tiene contraste visual. Darle un header con fondo de branding y tipografía contrastante.

**Tech stack:** React 18, TypeScript, Vite, Tailwind CSS con CSS custom props `--color-primary`, `--color-primary-text`. No hay backend involucrado.

**Archivos que cambian:**
- `frontend/src/pages/RelatorioDetalhadoPage.tsx` — botones de Ações
- `frontend/src/pages/GestaoUsuariosPage.tsx` — card header de equipe

**No cambia:**
- `frontend/src/components/ui.tsx` — no se necesitan nuevas primitivas
- Backend — cero cambios

---

## Contexto visual actual (lo que dice la pantalla)

### RelatorioDetalhadoPage — columna Ações

Cada fila de la tabla tiene dos botones al extremo derecho:
- `CalendarOff` → marca/desmarca "Faltou" (acción de admin)
- `Sun` → marca/desmarca "Feriado"

**Problema:** cuando el día NO está marcado, el ícono usa `text-slate-300`. Contra el fondo blanco de la tabla esto los hace prácticamente invisibles. El usuario no sabe que existen hasta que accidentalmente pasa el mouse por encima.

**Código actual (líneas 457-482 del archivo después de la última edición):**
```tsx
{ehAdmin && (
  <button
    onClick={() => { setStatusModal(…); setStatusJustificativa(''); }}
    className={`p-2 rounded-lg transition-all ${
      r.faltou
        ? 'text-red-600 bg-red-50'       // ← activo: correcto
        : 'text-slate-300 hover:text-red-600 hover:bg-red-50'  // ← PROBLEMA: slate-300 invisible
    }`}
    title={r.faltou ? 'Remover falta' : 'Marcar falta'}
    aria-label={r.faltou ? 'Remover falta' : 'Marcar falta'}
  >
    <CalendarOff size={15} />
  </button>
)}
<button
  onClick={() => { setStatusModal(…); setStatusJustificativa(''); }}
  className={`p-2 rounded-lg transition-all ${
    r.feriado
      ? 'text-amber-600 bg-amber-50'     // ← activo: correcto
      : 'text-slate-300 hover:text-amber-600 hover:bg-amber-50'  // ← PROBLEMA: slate-300 invisible
  }`}
  title={r.feriado ? 'Desmarcar feriado' : 'Marcar feriado'}
  aria-label={r.feriado ? 'Desmarcar feriado' : 'Marcar feriado'}
>
  <Sun size={15} />
</button>
```

**Fix:** cambiar el estado inactivo para que el color base sea suave pero visible, con un `brightness` intensificado al hacer hover.

### GestaoUsuariosPage — estructura actual de cada Card

```tsx
<Card className={`p-5 border-l-4 ${u.tipo === 'administrador' ? 'border-l-violet-500' : 'border-l-primary'} ...`}>
  <div className="flex items-start justify-between mb-4">
    <div className="flex items-center gap-3 min-w-0">
      <Avatar name={u.nomeCompleto} />           {/* círculo con iniciales */}
      <div className="min-w-0">
        <p className="font-semibold text-sm text-slate-900 truncate">{u.nomeCompleto}</p>
        <p className="text-xs text-slate-500 truncate">{u.email}</p>
      </div>
    </div>
  </div>
  {/* pills y botones de acciones abajo */}
```

**Problema:** avatar + nombre + email flotan sobre el fondo blanco de la card. No hay separación visual entre la zona de identidad y la zona de acciones. El `border-l-4` da color al borde izquierdo pero no distingue el encabezado.

**Fix:** envolver avatar + nombre + email en un bloque con fondo de tinte primario, esquinas redondeadas en la parte superior, y texto con el color contrastante correcto.

---

## Tarea 1 — Corregir iconos de Ações en `RelatorioDetalhadoPage.tsx`

**Archivo:** `frontend/src/pages/RelatorioDetalhadoPage.tsx`

**Objetivo:** Hacer visibles los íconos en estado inactivo manteniendo la semántica de colores:
- `CalendarOff` (faltou) → rojo
- `Sun` (feriado) → ámbar/amarillo

**Regla de diseño:**
- **Estado inactivo:** color suave del tono correcto (red-300 / amber-300) sobre fondo transparente. Visible sin distraer.
- **Hover:** color intenso (red-500 / amber-500) + fondo sutil (red-50 / amber-50) + `filter brightness-125` para dar efecto de brillo.
- **Estado activo** (ya marcado): color sólido (red-600 / amber-600) + fondo (red-50 / amber-50). Sin cambio.

### Paso 1.1 — Localizar los botones exactos

Buscar en el archivo la sección de la columna de Ações. Está dentro del bloque `<tbody>`, en el `<td className="p-4 pr-6 text-center">` que es el último de cada `<tr>`.

### Paso 1.2 — Reemplazar las clases del botón CalendarOff (faltou)

**ANTES:**
```tsx
className={`p-2 rounded-lg transition-all ${
  r.faltou
    ? 'text-red-600 bg-red-50'
    : 'text-slate-300 hover:text-red-600 hover:bg-red-50'
}`}
```

**DESPUÉS:**
```tsx
className={`p-2 rounded-lg transition-all ${
  r.faltou
    ? 'text-red-600 bg-red-50 hover:bg-red-100 hover:brightness-110'
    : 'text-red-300 hover:text-red-600 hover:bg-red-50 hover:brightness-125'
}`}
```

Qué cambió:
- Inactivo: de `text-slate-300` (gris casi invisible) a `text-red-300` (rojo suave, claramente visible).
- Activo: se agrega `hover:bg-red-100 hover:brightness-110` para el efecto de brillo al pasar el mouse cuando ya está marcado.
- Inactivo hover: se agrega `hover:brightness-125` para dar intensidad extra al brillo.

### Paso 1.3 — Reemplazar las clases del botón Sun (feriado)

**ANTES:**
```tsx
className={`p-2 rounded-lg transition-all ${
  r.feriado
    ? 'text-amber-600 bg-amber-50'
    : 'text-slate-300 hover:text-amber-600 hover:bg-amber-50'
}`}
```

**DESPUÉS:**
```tsx
className={`p-2 rounded-lg transition-all ${
  r.feriado
    ? 'text-amber-600 bg-amber-50 hover:bg-amber-100 hover:brightness-110'
    : 'text-amber-400 hover:text-amber-600 hover:bg-amber-50 hover:brightness-125'
}`}
```

Qué cambió:
- Inactivo: de `text-slate-300` a `text-amber-400`. Se usa amber-400 (no amber-300) porque el amarillo es inherentemente más claro y necesita un tono más oscuro para ser legible.
- Mismo patrón de brillo en hover que el botón anterior.

**Nota para el junior:** `brightness-125` es un filtro CSS que aumenta el brillo del elemento en un 25%. En Tailwind v4 se aplica directamente como clase. Esto genera el efecto de "destello" que pidió el usuario al pasar el mouse.

---

## Tarea 2 — Verificar thead de la tabla (sin cambios esperados)

**Archivo:** `frontend/src/pages/RelatorioDetalhadoPage.tsx`

En la última sesión ya se editó el `thead` de la tabla. Verificar que la línea actual diga:
```tsx
<tr className="border-b border-primary/15 bg-primary/[0.06] text-xs font-semibold text-slate-500">
```

Si tiene esas clases → **no tocar nada**. La tarea está cumplida.

Si por alguna razón todavía dice `border-slate-200 text-xs font-semibold text-slate-500` → reemplazarla por la versión de arriba.

---

## Tarea 3 — Card header con branding en `GestaoUsuariosPage.tsx`

**Archivo:** `frontend/src/pages/GestaoUsuariosPage.tsx`

**Objetivo:** La zona de identidad (avatar + nombre + email) de cada card debe tener:
- Fondo con tinte del color primario de la empresa (adapta automáticamente al branding configurado).
- Nombre en color primario intenso (legible).
- Email en color primario suave (jerarquía clara).
- Para admin: mismo tratamiento pero en violeta.
- La separación visual entre la zona de identidad y la zona de acciones (pills + botones) debe ser clara.

### Paso 3.1 — Entender la estructura a modificar

La card actualmente empieza en la línea 466:
```tsx
<Card key={u.id} className={`p-5 border-l-4 ${u.tipo === 'administrador' ? 'border-l-violet-500' : 'border-l-primary'} hover:-translate-y-0.5 hover:shadow-md transition-all ${u.ativo ? '' : 'opacity-60'}`}>
  <div className="flex items-start justify-between mb-4">
    <div className="flex items-center gap-3 min-w-0">
      <Avatar name={u.nomeCompleto} />
      <div className="min-w-0">
        <p className="font-semibold text-sm text-slate-900 truncate">{u.nomeCompleto}</p>
        <p className="text-xs text-slate-500 truncate">{u.email}</p>
      </div>
    </div>
  </div>
  {/* pills y acciones */}
```

### Paso 3.2 — Qué cambia en la Card contenedora

El `p-5` del `Card` se quita del wrapper porque la card ahora tiene dos zonas con padding propio:
- Zona header: con fondo de color y `px-4 py-4`
- Zona cuerpo: `p-4` o `p-5`

El `border-l-4` ya no es necesario con el header de color; se puede eliminar para simplificar.

**ANTES del `<Card>`:**
```tsx
<Card key={u.id} className={`p-5 border-l-4 ${u.tipo === 'administrador' ? 'border-l-violet-500' : 'border-l-primary'} hover:-translate-y-0.5 hover:shadow-md transition-all ${u.ativo ? '' : 'opacity-60'}`}>
```

**DESPUÉS:**
```tsx
<Card key={u.id} className={`overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all ${u.ativo ? '' : 'opacity-60'}`}>
```

Cambios:
- Se quita `p-5` — el padding se mueve a las zonas internas.
- Se quita `border-l-4` y sus condicionales — reemplazado por el header de color.
- Se agrega `overflow-hidden` — necesario para que el header con fondo no desborde las esquinas redondeadas del Card.

### Paso 3.3 — Insertar la zona de header de identidad

Inmediatamente después de `<Card ...>`, reemplazar el bloque antiguo de identidad:

**ANTES (el bloque completo de identidad que se elimina, líneas 467-475):**
```tsx
<div className="flex items-start justify-between mb-4">
  <div className="flex items-center gap-3 min-w-0">
    <Avatar name={u.nomeCompleto} />
    <div className="min-w-0">
      <p className="font-semibold text-sm text-slate-900 truncate">{u.nomeCompleto}</p>
      <p className="text-xs text-slate-500 truncate">{u.email}</p>
    </div>
  </div>
</div>
```

**DESPUÉS (nuevo header de identidad):**
```tsx
{/* Identity header — brand-tinted background */}
<div className={`px-4 py-4 flex items-center gap-3 ${
  u.tipo === 'administrador'
    ? 'bg-violet-500/[0.08] border-b border-violet-200/60'
    : 'bg-primary/[0.08] border-b border-primary/15'
}`}>
  <Avatar
    name={u.nomeCompleto}
    className={u.tipo === 'administrador' ? 'bg-violet-100 text-violet-700' : ''}
  />
  <div className="min-w-0">
    <p className={`font-semibold text-sm truncate ${
      u.tipo === 'administrador' ? 'text-violet-900' : 'text-primary'
    }`}>
      {u.nomeCompleto}
    </p>
    <p className={`text-xs truncate mt-0.5 ${
      u.tipo === 'administrador' ? 'text-violet-700/70' : 'text-primary/70'
    }`}>
      {u.email}
    </p>
  </div>
</div>
```

Qué logra cada parte:
- `bg-primary/[0.08]` / `bg-violet-500/[0.08]` → tinte muy sutil del color de la empresa. No es sólido (no es una caja verde brillante), es apenas suficiente para diferenciar la zona.
- `border-b border-primary/15` → línea separadora entre el header y el cuerpo de la card.
- `text-primary` para el nombre → usa el color de la empresa directamente, que siempre tiene suficiente contraste.
- `text-primary/70` para el email → mismo color con 70% de opacidad → jerarquía visual clara.
- `Avatar` para admin: `bg-violet-100 text-violet-700` → el círculo de iniciales en tono violeta en vez del verde/azul primario.

### Paso 3.4 — Ajustar el cuerpo de la card

El contenido que va después del header (pills + botones) ahora necesita su propio padding porque se quitó el `p-5` del Card.

Localizar exactamente el bloque de pills (empieza con `<div className="flex flex-wrap items-center gap-2 mb-4">`). Envolverlo junto a las acciones en:

**ANTES (el bloque de cuerpo, sin padding propio):**
```tsx
<div className="flex flex-wrap items-center gap-2 mb-4">
  {/* status pills */}
</div>

{/* Actions */}
<div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100">
  {/* botones */}
</div>
```

**DESPUÉS (agrega wrapper con padding):**
```tsx
<div className="p-4">
  <div className="flex flex-wrap items-center gap-2 mb-4">
    {/* status pills — sin cambios */}
  </div>

  {/* Actions */}
  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
    {/* botones — sin cambios */}
  </div>
</div>
```

El único cambio es el wrapper `<div className="p-4">` que da padding al cuerpo, y `pt-3` en lugar de `pt-4` para el borde de acciones (ahora el header tiene su propio espaciado, el cuerpo queda más compacto).

---

## Tarea 4 — Verificación

### Paso 4.1 — Lint

```bash
cd D:/hermes_workspace/BatePontosPadrao/frontend
npm run lint
```

Resultado esperado: exit code `0`.

Errores comunes:
- **`'brightness' is not a valid Tailwind class`** → en Tailwind v4 `hover:brightness-125` es válido. Si el linter lo marca como error, verificar la versión de Tailwind y agregar `plugins: [require('@tailwindcss/filters')]` si fuera necesario (poco probable, pero verifica primero).
- **JSX sin cerrar** → si un tag `<div>` que se modificó no tiene su cierre correspondiente. Contar abre/cierra.

### Paso 4.2 — Build

```bash
npm run build
```

Resultado esperado: `✓ built in ...`, sin errores de TypeScript.

Errores comunes:
- **`Type error: JSX element ... has no corresponding closing tag`** → un `<div>` quedó abierto. Re-leer las líneas modificadas y contar la profundidad de indentación.
- **`Type error: Property 'className' does not exist...`** → el `Avatar` recibió una prop nueva (`className`) pero la definición de `Avatar` en `ui.tsx` ya acepta `className?: string`. No debería ocurrir porque ya está definida.

### Paso 4.3 — Verificar el `dist` generado

```bash
git checkout -- frontend/dist/index.html
git status --short
```

Solo deben aparecer:
```
M frontend/src/pages/RelatorioDetalhadoPage.tsx
M frontend/src/pages/GestaoUsuariosPage.tsx
```

---

## Resumen exacto de qué cambia por archivo

### `frontend/src/pages/RelatorioDetalhadoPage.tsx`

| Línea aprox. | Cambio |
|---|---|
| ~460 | `className` del botón `CalendarOff`: inactivo `text-slate-300` → `text-red-300 hover:brightness-125`; activo agrega `hover:bg-red-100 hover:brightness-110` |
| ~472 | `className` del botón `Sun`: inactivo `text-slate-300` → `text-amber-400 hover:brightness-125`; activo agrega `hover:bg-amber-100 hover:brightness-110` |

**No tocar:** helpers, estado, modales, thead (ya correcto), cards de métricas, skeleton. Solo los dos `className` de los botones de Ações.

### `frontend/src/pages/GestaoUsuariosPage.tsx`

| Sección | Cambio |
|---|---|
| `Card` className | Quitar `p-5`, `border-l-4`, condicionales de border-l. Agregar `overflow-hidden`. |
| Bloque de identidad (avatar+nombre+email) | Reemplazar por un `<div>` con fondo brand-tint, padding propio, nombre en `text-primary`, email en `text-primary/70`. |
| Cuerpo (pills + acciones) | Envolver en `<div className="p-4">` para suplir el padding que se quitó del Card. |

---

## Tradeoffs y advertencias

| Riesgo | Mitigación |
|---|---|
| `bg-primary/[0.08]` puede resultar demasiado sutil si el color primario es muy claro | Cambiar a `bg-primary/[0.12]` si visualmente es indistinguible |
| `text-primary/70` puede no tener suficiente contraste WCAG AA para el email | Si el primario del sitio es suficientemente oscuro (#1e4fd6 sí cumple), está bien; de lo contrario usar `text-primary/80` |
| Quitar `border-l-4` reduce un visual hint de tipo de usuario | El header de color por tipo (violet vs primary) cumple la misma función de forma más clara |
| `hover:brightness-125` en algunos browsers afecta toda la caja incluyendo el fondo | Se aplica solo en hover, y los fondos de los botones son transparentes en estado inactivo, así que el efecto recae sobre el ícono |

---

## QA visual rápido (sin deploy)

```bash
npm run dev
```

1. Login como admin → abrir Equipe.
   - [ ] Las cards muestran el header azul/violeta con nombre y email contrastantes.
   - [ ] El resto de la card (pills, botones) sigue siendo blanco.
   - [ ] La card de administrador usa tinte violeta en el header.
   - [ ] Las cards mantienen el efecto `-translate-y-0.5` en hover.
   - [ ] Las cards inactivas (`ativo: false`) siguen con `opacity-60`.

2. Login como admin → Relatórios → abrir cualquier colaborador.
   - [ ] Los íconos de `CalendarOff` se ven en rojo suave (no grises).
   - [ ] Los íconos de `Sun` se ven en ámbar/amarillo (no grises).
   - [ ] Al pasar el mouse encima, se intensifican (brillo).
   - [ ] Los días marcados como faltou/feriado siguen mostrando el color sólido activo.
   - [ ] Los toggles feriado/faltou siguen funcionando (abren el modal de justificativa).

---

## Commit sugerido (solo con autorización explícita del usuario)

```bash
git add frontend/src/pages/RelatorioDetalhadoPage.tsx frontend/src/pages/GestaoUsuariosPage.tsx
git diff --cached --check
git commit -m "fix(frontend): improve action icon contrast and collaborator card header"
git push origin main
```

No hacer commit/push sin autorización.
