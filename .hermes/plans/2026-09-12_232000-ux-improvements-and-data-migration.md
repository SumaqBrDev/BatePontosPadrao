# Plan: UX improvements + data migration (cursos/turmas/aulas)

> **Programador junior competente.** Lee cada paso, entiende qué se cambia y por qué,
> luego ejecuta. Ante cualquier duda, para y pregunta antes de actuar.

**Goal:** Cuatro mejoras independientes sobre la base de código actual.

**Tech stack:** React 18 + Vite + TypeScript + Tailwind (tokens CSS var), React Router v6,
Express + Prisma (backend), Neon PostgreSQL, Netlify (frontend), Render (backend).

**Rutas de archivos:** siempre relativas a `D:/hermes_workspace/BatePontosPadrao/`.

---

## Diagnóstico previo (read-only, ya confirmado)

| Entidad   | Filas en producción (empresa jumper-pomerode) |
|-----------|----------------------------------------------|
| Cursos    | **0** — no incluidas en migration/05_full_migration_jumper.sql |
| Turmas    | **0** — ídem |
| Aulas     | **0** — ídem |
| Colaboradores | 40 — migración sí funcionó |

**Conclusión:** la migración nunca incluyó cursos/turmas/aulas porque el script solo hace
`INSERT INTO tb_cargos` y `INSERT INTO tb_usuarios`. Hay que crearlos manualmente desde la
UI de administración (no hay datos fuente para importar automáticamente).

---

## TAREA 1 — Comunicar al admin que debe cargar cursos/turmas/aulas desde cero

*No hay datos que migrar automáticamente; el admin debe crearlos en el sistema.*

### Paso 1.1 — Abrir `frontend/src/pages/CursosPage.tsx` (línea 63-68, empty state)

Localizar el bloque vacío actual:
```tsx
<Card className="text-center py-20">
  <BookOpen size={40} className="mx-auto mb-4 text-slate-300" />
  <p className="text-slate-500 font-semibold text-sm">Nenhum curso cadastrado</p>
  <p className="text-xs text-slate-400 mt-1">Crie o primeiro curso para começar.</p>
</Card>
```

Reemplazarlo con un empty state más informativo que muestre un banner explicativo
cuando no hay cursos, con un botón de acción directo:
```tsx
<Card className="text-center py-16">
  <BookOpen size={40} className="mx-auto mb-4 text-slate-300" />
  <p className="text-slate-500 font-semibold text-sm">Nenhum curso cadastrado</p>
  <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto">
    Os cursos, turmas e aulas são gerenciados diretamente aqui.
    Clique em <strong>Novo Curso</strong> para começar.
  </p>
  <button
    onClick={() => setModal({ tipo: 'criar' })}
    className={`${btnPrimary} mt-4 mx-auto`}
  >
    <Plus size={16} /> Novo Curso
  </button>
</Card>
```

### Paso 1.2 — Hacer lo mismo en `TurmasPage.tsx` (línea 75-79) y `AulasPage.tsx`

Mismo patrón: empty state descriptivo. Verificar que el texto orienta al admin claramente.

### Paso 1.3 — Build + verificación visual
```bash
cd frontend && npm run build
```
Debe pasar sin errores. No hay tests E2E para estos componentes; validar visualmente en
`npm run dev` navegando a `/admin/cursos`, `/admin/turmas` y `/admin/cursos/:id`.

---

## TAREA 2 — Botón de retorno a página anterior en todas las páginas internas

**Regla:** toda página con subruta o que no sea el dashboard raíz del rol debe tener un
botón "← Volver" en la parte superior izquierda del contenido (no en el AppShell).

### Paso 2.1 — Crear componente `BackButton` en `frontend/src/components/ui.tsx`

Al final del archivo, antes del último export, agregar:

```tsx
/* ------------------------------------------------------------------ */
/* BackButton — standardized back navigation                           */
/* ------------------------------------------------------------------ */
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function BackButton({
  to,
  label = 'Voltar',
  className = '',
}: {
  to?: string;      // si se pasa, navega a esa ruta exacta; si no, usa navigate(-1)
  label?: string;
  className?: string;
}) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className={`inline-flex items-center gap-2 text-sm font-medium text-slate-600
        hover:text-slate-900 hover:bg-slate-100 px-3 py-2 rounded-lg
        transition-colors focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-primary/50 ${className}`}
    >
      <ArrowLeft size={16} />
      {label}
    </button>
  );
}
```

**IMPORTANTE:** `useNavigate` y `ArrowLeft` ya están importados en páginas individuales;
en `ui.tsx` necesitamos importarlos al tope del archivo si no están ya. Verificar los
imports existentes antes de editar.

### Paso 2.2 — Páginas que necesitan BackButton (con destino explícito)

| Página | Archivo | Destino explícito | Posición en JSX |
|--------|---------|-------------------|-----------------|
| AulasPage (detalle de curso) | `pages/AulasPage.tsx` | `/admin/cursos` | Ya tiene un botón, reemplazarlo con `<BackButton to="/admin/cursos" label="Voltar para Cursos" />` |
| CursosPage | `pages/CursosPage.tsx` | `/admin` | Agregar arriba del action row |
| TurmasPage | `pages/TurmasPage.tsx` | `/admin` | Agregar arriba del action row |
| CargosPage | `pages/CargosPage.tsx` | `/admin` | Agregar arriba del action row |
| GestaoUsuariosPage | `pages/GestaoUsuariosPage.tsx` | `/admin` | Agregar arriba del action row |
| EmpresaConfigPage | `pages/EmpresaConfigPage.tsx` | `/admin` | Agregar al inicio del contenido |
| RelatorioDetalhadoPage | `pages/RelatorioDetalhadoPage.tsx` | `/admin/relatorio` o `-1` | Agregar en el header de la página |
| ProfessorTurmaDetailPage | `pages/ProfessorTurmaDetailPage.tsx` | `/professor` | Verificar si ya existe; si no, agregar |
| SuperAdminEmpresaDetail | `pages/SuperAdminEmpresaDetail.tsx` | `/super` | Agregar arriba del contenido |
| SuperAdminEmpresaForm | `pages/SuperAdminEmpresaForm.tsx` | `/super` | Agregar arriba del formulario |
| SubscriptionPage | `pages/SubscriptionPage.tsx` | `/admin` | Agregar arriba |

**Páginas que NO necesitan BackButton** (son dashboards raíz):
`DashboardAdmin.tsx`, `DashboardColaborador.tsx`, `SuperAdminDashboard.tsx`,
`EspelhoPage.tsx`, `LoginPage.tsx`, `TrocaSenhaPage.tsx`,
`ConsentimentosPage.tsx`, `ReconsentimentoPage.tsx`, páginas legales.

### Paso 2.3 — Patrón de implementación (ejemplo para CursosPage)

Importar en el archivo:
```tsx
import { BackButton } from '../components/ui';
```

En el JSX, al inicio del `<div className="space-y-4">`:
```tsx
<div className="space-y-4">
  {/* Back navigation */}
  <BackButton to="/admin" label="Dashboard" />

  {/* Action row — existente */}
  <div className="flex items-center justify-between gap-3">
    ...
  </div>
```

### Paso 2.4 — Build + smoke
```bash
cd frontend && npm run build
```
Sin errores de TypeScript. Navegar manualmente a varias páginas y confirmar que el botón aparece y navega correctamente.

---

## TAREA 3 — Botones Cancelar / Guardar siempre visibles en páginas con edición

**Regla:** toda página que tenga formulario de edición inline (no modal) debe mostrar
los botones "Cancelar" y "Guardar" siempre visibles, sin que el usuario tenga que hacer
scroll, usando las clases existentes `btnOutline` y `btnPrimary`.

**Páginas con edición inline (no modal) que necesitan ajuste:**

| Página | Formulario | Botones actuales | Acción |
|--------|-----------|-----------------|--------|
| `EmpresaConfigPage.tsx` | Tabs de branding/jornada/info | Botón Save al fondo de cada tab | Agregar barra sticky inferior |
| `SuperAdminEmpresaDetail.tsx` | Campos inline | Botón al fondo | Agregar barra sticky inferior |

Las demás páginas usan modales (`Modal` de `ui.tsx`) que ya tienen botones siempre
visibles — NO modificarlas.

### Paso 3.1 — Patrón: barra de acción sticky

Agregar al final del contenido editable, **fuera** del scroll, una barra pegada al fondo:

```tsx
{/* Sticky action bar — visible at all times during editing */}
<div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8
                py-3 bg-white/95 backdrop-blur border-t border-slate-200
                flex items-center justify-end gap-3 shadow-[0_-2px_8px_rgba(15,23,42,0.06)]">
  <button
    type="button"
    onClick={handleCancel}       {/* implementar: restaura los valores originales */}
    className={btnOutline}
    disabled={saving}
  >
    Cancelar
  </button>
  <button
    type="button"
    onClick={handleSave}
    className={btnPrimary}
    disabled={saving}
  >
    {saving ? <Spinner /> : <Save size={16} />}
    {saving ? 'Guardando...' : 'Guardar'}
  </button>
</div>
```

**Colores:**
- "Guardar" usa `btnPrimary` → fondo `bg-primary` (color del branding de la empresa) con texto `text-primary-text`. Visualmente prominente.
- "Cancelar" usa `btnOutline` → borde gris, fondo blanco. Visualmente secundario.
- No usar colores custom; las clases `btnPrimary` / `btnOutline` ya adaptan al branding.

### Paso 3.2 — `EmpresaConfigPage.tsx` — implementar handleCancel

La página ya tiene estado `config` original. Implementar:
```tsx
const handleCancel = () => {
  if (!config) return;
  setNome(config.nome);
  setLogoUrl(config.logoUrl || '');
  setCorPrimaria(config.corPrimaria || '#1e4fd6');
  setCargaHoraria(config.cargaHorariaDiaria);
  setTempoAlmoco(config.tempoAlmocoMaximo);
  setSabadoSimplificado(config.sabadoSimplificado ?? true);
  setErro('');
  setSuccess(false);
};
```

Mover el botón Save existente a la barra sticky. Eliminar el botón Save que actualmente
está al fondo del tab content (para no duplicar).

### Paso 3.3 — `SuperAdminEmpresaDetail.tsx` — ídem

Verificar dónde están los botones actuales de guardado. Moverlos a la barra sticky.
Implementar `handleCancel` que restaure el estado original desde `empresa` (ya en estado).

### Paso 3.4 — Build
```bash
cd frontend && npm run build
```

---

## TAREA 4 — Tabla de pontos del dashboard admin: cabecera distinguible + navegación por mes

**Requerimiento:** la tabla "Equipe" en `DashboardAdmin.tsx` debe:
1. Tener cabecera visualmente distinguible (fondo del color primario de la empresa, texto blanco).
2. Permitir navegar mes anterior / mes siguiente con botones `←` / `→`.
3. Actualizar los datos de la tabla al cambiar el mes (llamar al backend con `?mes=&ano=`).
4. Bloquear navegación a meses futuros.

### Paso 4.1 — Agregar estado de mes/año en `DashboardAdmin.tsx`

Al inicio del componente (junto a los `useState` existentes), agregar:

```tsx
// Month navigation for the team table
const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
const [mes, setMes] = useState(now.getMonth() + 1);   // 1-12
const [ano, setAno] = useState(now.getFullYear());
const mesAtualNum = now.getMonth() + 1;
const anoAtualNum = now.getFullYear();
```

**Eliminar** las líneas existentes:
```tsx
const mesAtual = new Date().toLocaleDateString('pt-BR', { month: 'long' });
const anoAtual = new Date().getFullYear();
```

Agregar constante de nombres de mes (ya existe en `RelatorioDetalhadoPage.tsx`, copiarla):
```tsx
const MESES = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
];
const mesNome = MESES[mes - 1];
```

### Paso 4.2 — Actualizar `carregar` para aceptar mes/año como parámetros

Cambiar la firma de `carregar` para aceptar el mes/año actual del estado:

```tsx
const carregar = useCallback(async (m: number, a: number) => {
  setLoading(true);
  try {
    const [relRes, empRes, subRes] = await Promise.all([
      api.get('/admin/relatorio/geral', { params: { mes: m, ano: a } }),
      api.get('/admin/empresa').catch(() => null),
      api.get('/stripe/status').catch(() => null),
    ]);
    const apenasColaboradores = relRes.data.dados.filter((r: ResumoItem) => r.tipo === 'colaborador');
    setRelatorio(apenasColaboradores);
    setTotalColaboradores(relRes.data.totalColaboradores ?? apenasColaboradores.length);
    if (empRes?.data?.dados) setEmpresaInfo(empRes.data.dados);
    if (subRes?.data?.sucesso && subRes.data.dados) {
      setSubscriptionStatus({ ... }); // igual que antes
    }
  } finally {
    setLoading(false);
  }
}, []);
```

Actualizar el `useEffect`:
```tsx
useEffect(() => { carregar(mes, ano); }, [carregar, mes, ano]);
```

### Paso 4.3 — Agregar funciones de navegación de mes

```tsx
const irMesAnterior = () => {
  if (mes === 1) {
    setMes(12);
    setAno(a => a - 1);
  } else {
    setMes(m => m - 1);
  }
};

const irMesSeguinte = () => {
  // Block future months
  if (ano === anoAtualNum && mes >= mesAtualNum) return;
  if (mes === 12) {
    setMes(1);
    setAno(a => a + 1);
  } else {
    setMes(m => m + 1);
  }
};

const esMesFuturo = ano > anoAtualNum || (ano === anoAtualNum && mes >= mesAtualNum);
```

### Paso 4.4 — Reemplazar el header de la tabla con cabecera visual y controles de mes

**Antes** (líneas ~282-284):
```tsx
<div className="px-6 py-4 border-b border-slate-200">
  <SectionHeading title={`Equipe — ${mesAtual} ${anoAtual}`} />
</div>
```

**Después:**
```tsx
<div
  className="px-6 py-4 flex items-center justify-between gap-3"
  style={{ backgroundColor: primaria, borderRadius: '16px 16px 0 0' }}
>
  {/* Month label */}
  <p className="text-sm font-bold text-white capitalize">
    Equipe — {mesNome} {ano}
  </p>
  {/* Month navigation */}
  <div className="flex items-center gap-1">
    <button
      type="button"
      onClick={irMesAnterior}
      className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15
                 transition-colors focus-visible:outline-none focus-visible:ring-2
                 focus-visible:ring-white/50"
      aria-label="Mês anterior"
    >
      <ChevronLeft size={18} />
    </button>
    <button
      type="button"
      onClick={irMesSeguinte}
      disabled={esMesFuturo}
      className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15
                 transition-colors disabled:opacity-30 disabled:cursor-not-allowed
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
      aria-label="Mês seguinte"
    >
      <ChevronRight size={18} />
    </button>
  </div>
</div>
```

**También actualizar** el `MetricCard` de "Período" (línea ~193):
```tsx
<MetricCard
  label="Período"
  value={mesNome}
  sub={String(ano)}
  icon={<Clock size={18} />}
  tone="violet"
/>
```

Y el subtitle del `AppShell`:
```tsx
<AppShell
  title={empresaInfo?.nome || 'Painel Administrativo'}
  subtitle={`Visão geral · ${mesNome} ${ano}`}
>
```

### Paso 4.5 — Agregar import de `ChevronLeft` en `DashboardAdmin.tsx`

La línea de imports ya tiene `ChevronRight`. Agregar `ChevronLeft`:
```tsx
import { Users, Clock, AlertTriangle, TrendingUp, ChevronRight, ChevronLeft, UserCog, Palette, BookOpen, GraduationCap, Briefcase, Calendar, AlertCircle } from 'lucide-react';
```

### Paso 4.6 — Actualizar la cabecera de la tabla (`<thead>`) para que use color primario

**Reemplazar:**
```tsx
<tr className={theadCls}>
  <th className={`${thCls} text-left pl-6`}>Colaborador</th>
  ...
</tr>
```

**Con:**
```tsx
<tr style={{ backgroundColor: primaria + '18' }}>
  <th className={`${thCls} text-left pl-6`} style={{ color: primaria }}>Colaborador</th>
  <th className={`${thCls} text-center`} style={{ color: primaria }}>Dias Reg.</th>
  <th className={`${thCls} text-center`} style={{ color: primaria }}>Completos</th>
  <th className={`${thCls} text-center`} style={{ color: primaria }}>Parciais</th>
  <th className={`${thCls} text-center`} style={{ color: primaria }}>Irregular</th>
  <th className={`${thCls} pr-6`} />
</tr>
```

Esto aplica el color primario de la empresa tanto al fondo (alpha 18%) como al texto de la cabecera, usando el branding configurado.

### Paso 4.7 — Mensaje de vacío más descriptivo para meses sin datos

**Reemplazar:**
```tsx
<td colSpan={6} className="text-center py-16 text-slate-500 font-medium">
  Nenhum colaborador encontrado para este mês.
</td>
```

**Con:**
```tsx
<td colSpan={6} className="text-center py-16 text-slate-500 font-medium">
  Nenhum registro encontrado para {mesNome} {ano}.
</td>
```

### Paso 4.8 — Build + verificación funcional
```bash
cd frontend && npm run build
```
Luego en dev:
```bash
cd frontend && npm run dev
```
1. Entrar como admin, ir al dashboard.
2. Verificar que la cabecera de la tabla tiene color del branding.
3. Hacer clic en `←` — tabla debe recargarse con datos del mes anterior.
4. Hacer clic en `→` hasta llegar al mes actual — botón debe quedar deshabilitado.
5. Verificar que los datos cambian correctamente (puede ser 0 si no hay datos históricos).

---

## TAREA 5 — Commit y deploy

### Paso 5.1 — Verificar que no hay archivos no relacionados en el stage
```bash
cd D:/hermes_workspace/BatePontosPadrao
git status --short
```
Solo deben estar los archivos de las 4 tareas. **No** hacer `git add -A`.

### Paso 5.2 — Agregar solo los archivos modificados
```bash
git add frontend/src/components/ui.tsx
git add frontend/src/pages/DashboardAdmin.tsx
git add frontend/src/pages/CursosPage.tsx
git add frontend/src/pages/TurmasPage.tsx
git add frontend/src/pages/AulasPage.tsx
git add frontend/src/pages/CargosPage.tsx
git add frontend/src/pages/GestaoUsuariosPage.tsx
git add frontend/src/pages/EmpresaConfigPage.tsx
git add frontend/src/pages/RelatorioDetalhadoPage.tsx
git add frontend/src/pages/SuperAdminEmpresaDetail.tsx
git add frontend/src/pages/SuperAdminEmpresaForm.tsx
git add frontend/src/pages/SubscriptionPage.tsx
# Agregar cualquier otra página que se haya tocado
```

### Paso 5.3 — Commit y push
```bash
git diff --cached --check           # debe pasar sin trailing whitespace
git commit -m "feat(ux): back navigation, sticky save bar, branded table header, month nav"
git push origin main
```

### Paso 5.4 — Verificar deploy en Netlify
```bash
npx netlify api listSiteDeploys --data '{"site_id":"dece5ea1-a238-4d38-8589-74fbb15e241a","per_page":3}'
```
Confirmar que el deploy más reciente tiene `state: "ready"` y que el `commit_ref` coincide
con el hash del push.

---

## Resumen de archivos a tocar

| Archivo | Tarea | Tipo de cambio |
|---------|-------|----------------|
| `frontend/src/components/ui.tsx` | T2 | Agregar `BackButton` component |
| `frontend/src/pages/DashboardAdmin.tsx` | T4 | Estado mes/año, controles navegación, cabecera branded |
| `frontend/src/pages/CursosPage.tsx` | T1 + T2 | Empty state mejorado + BackButton |
| `frontend/src/pages/TurmasPage.tsx` | T1 + T2 | Empty state mejorado + BackButton |
| `frontend/src/pages/AulasPage.tsx` | T1 + T2 | Empty state mejorado + reemplazar botón Voltar existente |
| `frontend/src/pages/CargosPage.tsx` | T2 | BackButton |
| `frontend/src/pages/GestaoUsuariosPage.tsx` | T2 | BackButton |
| `frontend/src/pages/EmpresaConfigPage.tsx` | T2 + T3 | BackButton + barra sticky |
| `frontend/src/pages/SuperAdminEmpresaDetail.tsx` | T2 + T3 | BackButton + barra sticky |
| `frontend/src/pages/SuperAdminEmpresaForm.tsx` | T2 | BackButton |
| `frontend/src/pages/RelatorioDetalhadoPage.tsx` | T2 | BackButton |
| `frontend/src/pages/SubscriptionPage.tsx` | T2 | BackButton |

**Backend:** ningún cambio necesario — el endpoint `/admin/relatorio/geral` ya acepta
`?mes=&ano=` como parámetros (verificado en `admin.controller.ts` líneas 36-42).

---

## Notas importantes para el junior

1. **`btnPrimary` y `btnOutline`** ya están en `ui.tsx` como constantes de string de clases.
   Importarlos con `import { BackButton, btnPrimary, btnOutline } from '../components/ui'`.

2. **`primaria` variable:** cada página de admin ya la define como
   `const primaria = empresaBranding?.corPrimaria || '#1e4fd6'`. No crear una nueva — usar la existente.

3. **No tocar el backend** para ninguna de estas 4 tareas. Todo es frontend puro.

4. **No agregar `import React`** innecesario — el proyecto usa el JSX transform automático
   de Vite (React 17+).

5. **Antes de implementar cada tarea**, leer el archivo completo para entender el contexto
   de los useState existentes y dónde insertar los cambios.

6. **Si `tsc` falla** después de agregar `BackButton` a `ui.tsx` con el import de `useNavigate`,
   mover el import al archivo específico (añadir el hook inline en el componente) o verificar
   que `react-router-dom` está como dependencia del proyecto — ya lo está.
