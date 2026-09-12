# Billing Mode para Empresas — Plan de Implementación

**Goal:** El superadmin puede crear empresas en modo `stripe` (pago) o `free_forever` (exento), y en cualquier momento puede cambiar una empresa de `free_forever` a `stripe`. Al hacer ese cambio, la empresa entra en un período de gracia de 7 días, durante el cual colaboradores ven un banner informativo y admins ven un banner de acción. Vencidos los 7 días sin regularizar, la empresa se inhabilita automáticamente en el siguiente login.

**Architecture:**
- Nuevo campo `billingMode` (`stripe` | `free_forever`) en `tb_empresas`.
- Nuevo campo `gracePeriodEndsAt` en `tb_empresas` para rastrear el deadline cuando se hace el switch.
- El middleware `exigirAssinaturaAtiva` incorpora la lógica de `free_forever` y grace period.
- El endpoint de login devuelve alertas en el payload `usuario` que el frontend consume para mostrar banners.
- No se crean tablas nuevas; se extienden `tb_empresas` y el middleware existente.

**Tech Stack:** TypeScript, Express, Prisma, PostgreSQL (Neon), React + Tailwind (frontend)

---

## Contexto del codebase

### Archivos clave
| Archivo | Rol |
|---|---|
| `backend/prisma/schema.prisma` | Modelo `Empresa` — aquí va el campo nuevo |
| `backend/src/middlewares/assinatura.ts` | Gate de suscripción — aquí va la lógica de `free_forever` y grace period |
| `backend/src/controllers/superadmin.controller.ts` | `criarEmpresa`, `atualizarEmpresa` — aquí va el campo `billingMode` |
| `backend/src/controllers/auth.controller.ts` | `login` — aquí se añade la alerta al payload |
| `backend/src/routes/superadmin.routes.ts` | Ruta nueva `PATCH /empresas/:id/billing-mode` |
| `frontend/src/pages/DashboardAdmin.tsx` | Banner para admin |
| `frontend/src/pages/Dashboard.tsx` | Banner para colaborador |
| `frontend/src/contexts/useAuth.tsx` | Contexto de auth — puede exponer la alerta |

### Estado actual de `tb_empresas`
```
id, nome, slug, ativo, logo_url, cor_primaria,
stripe_customer_id, trial_ends_at, criado_em, atualizado_em
```

### Lógica actual de `exigirAssinaturaAtiva`
1. `super_admin` → bypass siempre
2. Ruta en allowlist → bypass
3. Busca `tb_assinaturas` por `empresaId`
4. Si no hay assinatura → mira `empresa.trialEndsAt`; si está en el futuro → permite, si no → 403
5. Si hay assinatura → evalúa `status` (`active`, `past_due`, `trialing` vigente)

---

## Tareas

---

### Tarea 1: Migración de base de datos — agregar campos a `tb_empresas`

**Objetivo:** Agregar `billing_mode` y `grace_period_ends_at` a `tb_empresas` sin romper nada existente.

**Archivos:**
- Modify: `backend/prisma/schema.prisma`
- Create: `backend/prisma/migrations/YYYYMMDDHHMMSS_add_billing_mode/migration.sql`

**Paso 1: Editar `schema.prisma`**

En el modelo `Empresa`, después de `trialEndsAt`, agregar:

```prisma
billingMode       String    @default("stripe") @map("billing_mode") @db.VarChar(20)
gracePeriodEndsAt DateTime? @map("grace_period_ends_at") @db.Timestamptz(6)
```

El valor por defecto es `"stripe"` para no romper las empresas existentes (comportamiento actual = pagan con Stripe).

**Paso 2: Generar la migración**

```bash
cd backend
npx prisma migrate dev --name add_billing_mode
```

Esto crea el archivo de migración en `backend/prisma/migrations/`. Verificá que el SQL generado contenga:
```sql
ALTER TABLE "tb_empresas" ADD COLUMN "billing_mode" VARCHAR(20) NOT NULL DEFAULT 'stripe';
ALTER TABLE "tb_empresas" ADD COLUMN "grace_period_ends_at" TIMESTAMPTZ(6);
```

**Paso 3: Verificar que el cliente Prisma se regeneró**

```bash
npx prisma generate
```

Esperado: sin errores. El tipo `Empresa` en TypeScript ahora debe incluir `billingMode` y `gracePeriodEndsAt`.

**Paso 4: Commit**

```bash
git add backend/prisma/schema.prisma backend/prisma/migrations/
git commit -m "feat(db): add billing_mode and grace_period_ends_at to tb_empresas"
```

---

### Tarea 2: Actualizar el middleware `exigirAssinaturaAtiva`

**Objetivo:** El middleware debe respetar `billingMode = 'free_forever'` (acceso sin restricción) y `billingMode = 'stripe'` con `gracePeriodEndsAt` activo (acceso con alerta hasta que venza, luego bloquea).

**Archivo:**
- Modify: `backend/src/middlewares/assinatura.ts`

**Lógica nueva completa** (reemplaza el bloque `if (!assinatura)` y lo que sigue):

```typescript
// Busca dados completos da empresa (agora inclui billingMode e gracePeriodEndsAt)
const empresa = await prisma.empresa.findUnique({
  where: { id: empresaId },
  select: {
    trialEndsAt: true,
    stripeCustomerId: true,
    billingMode: true,
    gracePeriodEndsAt: true,
  },
});

if (!empresa) {
  throw new ForbiddenError('Empresa não encontrada.');
}

// FREE FOREVER: acceso total, sin restricciones
if (empresa.billingMode === 'free_forever') {
  return next();
}

// MODO STRIPE: lógica existente + grace period
// Grace period activo (cambio de free_forever a stripe, aún dentro del plazo)
if (empresa.gracePeriodEndsAt && new Date(empresa.gracePeriodEndsAt) > new Date()) {
  // Acceso permitido, el frontend mostrará la alerta (la lleva el token JWT)
  return next();
}

// Grace period vencido sin regularizar → inhabilita la empresa
if (empresa.gracePeriodEndsAt && new Date(empresa.gracePeriodEndsAt) <= new Date()) {
  // Inhabilitar empresa automáticamente
  await prisma.empresa.update({
    where: { id: empresaId },
    data: { ativo: false },
  });
  throw new ForbiddenError(
    'O prazo de regularização expirou. A empresa foi inabilitada. Entre em contato com o suporte.',
    'EMPRESA_INABILITADA',
    { gracePeriodEndsAt: empresa.gracePeriodEndsAt }
  );
}

// Sin grace period: lógica original de Stripe (assinatura + trial)
const assinatura = await prisma.assinatura.findUnique({
  where: { empresaId },
  select: {
    status: true,
    trialEndsAt: true,
    currentPeriodEnd: true,
    cancelAtPeriodEnd: true,
    stripeCustomerId: true,
    stripeSubscriptionId: true,
  },
});

if (!assinatura) {
  // Fallback: trial en tb_empresas (legacy)
  if (empresa.trialEndsAt && new Date(empresa.trialEndsAt) > new Date()) {
    return next();
  }
  throw new ForbiddenError(
    'Sua assinatura expirou ou não está ativa. Acesse a página de assinatura para renovar.',
    'SUBSCRIPTION_REQUIRED',
    {
      trialEndsAt: empresa.trialEndsAt,
      daysRemaining: empresa.trialEndsAt
        ? Math.max(0, Math.ceil((new Date(empresa.trialEndsAt).getTime() - Date.now()) / 86400000))
        : 0,
    }
  );
}

// (resto del código existente sin cambios — evaluación de status de Stripe)
```

**Importante:** La lógica del grace period va ANTES de buscar `assinatura` en Stripe. De esa manera si la empresa está en grace period, no intentamos buscar una assinatura Stripe (que no va a existir todavía).

**Paso 1: Editar el archivo**

Abrí `backend/src/middlewares/assinatura.ts`. Reemplazá el bloque que comienza en la línea 65 (`const empresaId = req.usuario.empresaId;`) hasta la línea `next()` que cierra el flujo de la assinatura, con la lógica nueva de arriba.

**Paso 2: Compilar para verificar tipos**

```bash
cd backend
npm run build
```

Esperado: sin errores de TypeScript.

**Paso 3: Commit**

```bash
git add backend/src/middlewares/assinatura.ts
git commit -m "feat(middleware): support free_forever billing mode and grace period"
```

---

### Tarea 3: Nuevo endpoint `PATCH /api/super/empresas/:id/billing-mode`

**Objetivo:** El superadmin puede cambiar el `billingMode` de una empresa. Si cambia de `free_forever` a `stripe`, el sistema setea `gracePeriodEndsAt = now + 7 días`. Si cambia de `stripe` a `free_forever`, limpia `gracePeriodEndsAt`.

**Archivos:**
- Modify: `backend/src/controllers/superadmin.controller.ts`
- Modify: `backend/src/routes/superadmin.routes.ts`

**Paso 1: Agregar función en `superadmin.controller.ts`**

Al final del archivo (antes del `export` de otras funciones o al final), agregar:

```typescript
const billingModeSchema = z.object({
  billingMode: z.enum(['stripe', 'free_forever']),
});

// PATCH /api/super/empresas/:id/billing-mode
export async function atualizarBillingMode(req: Request, res: Response) {
  const { id } = req.params;
  const { billingMode } = billingModeSchema.parse(req.body);

  const empresa = await prisma.empresa.findUnique({ where: { id } });
  if (!empresa) throw new NotFoundError('Empresa');

  const antigoBillingMode = empresa.billingMode;
  let gracePeriodEndsAt: Date | null = empresa.gracePeriodEndsAt;

  // Transição free_forever → stripe: iniciar grace period de 7 dias
  if (antigoBillingMode === 'free_forever' && billingMode === 'stripe') {
    gracePeriodEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }

  // Transição stripe → free_forever: limpar grace period
  if (billingMode === 'free_forever') {
    gracePeriodEndsAt = null;
  }

  const atualizada = await prisma.empresa.update({
    where: { id },
    data: {
      billingMode,
      gracePeriodEndsAt,
      // Reativar se estava inabilitada por grace period vencido
      ...(billingMode === 'free_forever' && !empresa.ativo ? { ativo: true } : {}),
    },
    select: {
      id: true,
      nome: true,
      slug: true,
      billingMode: true,
      gracePeriodEndsAt: true,
      ativo: true,
    },
  });

  return res.json({ sucesso: true, dados: atualizada });
}
```

**Paso 2: Registrar la ruta en `superadmin.routes.ts`**

Agregar este import al bloque de imports del controller:
```typescript
import {
  // ...existing imports...
  atualizarBillingMode,
} from '../controllers/superadmin.controller';
```

Agregar la ruta (después de `router.patch('/empresas/:id', atualizarEmpresa);`):
```typescript
router.patch('/empresas/:id/billing-mode', atualizarBillingMode);
```

⚠️ **Esta ruta DEBE ir ANTES de `router.get('/empresas/:id', obterEmpresa)`** o Express la va a capturar con el parámetro dinámico. Verificá el orden en el archivo.

**Paso 3: Build**

```bash
cd backend && npm run build
```

**Paso 4: Commit**

```bash
git add backend/src/controllers/superadmin.controller.ts backend/src/routes/superadmin.routes.ts
git commit -m "feat(superadmin): add PATCH /empresas/:id/billing-mode endpoint"
```

---

### Tarea 4: Actualizar `criarEmpresa` para aceptar `billingMode`

**Objetivo:** Al crear una empresa, el superadmin puede especificar `billingMode: 'stripe' | 'free_forever'`. El default es `'stripe'`.

**Archivo:**
- Modify: `backend/src/controllers/superadmin.controller.ts`

**Paso 1: Extender `criarEmpresaSchema`**

En el schema Zod de creación (línea ~13), agregar:
```typescript
billingMode: z.enum(['stripe', 'free_forever']).default('stripe'),
```

**Paso 2: Pasar `billingMode` al `tx.empresa.create`**

En la función `criarEmpresa`, en el bloque de `data` del `tx.empresa.create` (línea ~228):
```typescript
const empresa = await tx.empresa.create({
  data: {
    nome: body.nome,
    slug: body.slug,
    logoUrl: body.logoUrl ?? null,
    corPrimaria: body.corPrimaria ?? null,
    billingMode: body.billingMode,  // ← agregar esta línea
  },
});
```

**Paso 3: Build y commit**

```bash
cd backend && npm run build
git add backend/src/controllers/superadmin.controller.ts
git commit -m "feat(superadmin): criarEmpresa accepts billingMode field"
```

---

### Tarea 5: Login devuelve alerta de grace period en el payload

**Objetivo:** El endpoint de login devuelve un campo `alerta` con tipo e información cuando la empresa está en grace period. El frontend lo usa para mostrar el banner correcto.

**Archivo:**
- Modify: `backend/src/controllers/auth.controller.ts`

**Lógica:** Al hacer login, si el usuario es `administrador` o `colaborador`, buscar la empresa y calcular si hay grace period activo. Agregar al response:

```typescript
alerta: null | {
  tipo: 'grace_period_admin' | 'grace_period_colaborador';
  gracePeriodEndsAt: string; // ISO
  diasRestantes: number;
}
```

**Paso 1: En la función `login`, después de crear el JWT, agregar:**

```typescript
// Verificar grace period para empresas en transición a Stripe
let alerta: {
  tipo: 'grace_period_admin' | 'grace_period_colaborador';
  gracePeriodEndsAt: string;
  diasRestantes: number;
} | null = null;

if (usuario.empresaId && (usuario.tipo === 'administrador' || usuario.tipo === 'colaborador')) {
  const emp = await prisma.empresa.findUnique({
    where: { id: usuario.empresaId },
    select: { billingMode: true, gracePeriodEndsAt: true },
  });

  if (
    emp &&
    emp.billingMode === 'stripe' &&
    emp.gracePeriodEndsAt &&
    new Date(emp.gracePeriodEndsAt) > new Date()
  ) {
    const diasRestantes = Math.ceil(
      (new Date(emp.gracePeriodEndsAt).getTime() - Date.now()) / 86400000
    );
    alerta = {
      tipo: usuario.tipo === 'administrador' ? 'grace_period_admin' : 'grace_period_colaborador',
      gracePeriodEndsAt: emp.gracePeriodEndsAt.toISOString(),
      diasRestantes,
    };
  }
}
```

**Paso 2: Incluir `alerta` en el response:**

En el bloque `return res.json(...)`, agregar `alerta` al objeto `usuario` del response:

```typescript
return res.json({
  sucesso: true,
  dados: {
    accessToken,
    refreshToken,
    usuario: {
      // ...campos existentes...
      alerta,  // ← agregar al final
    },
  },
});
```

**Paso 3: Build y commit**

```bash
cd backend && npm run build
git add backend/src/controllers/auth.controller.ts
git commit -m "feat(auth): login payload includes grace_period alert when empresa switches to stripe"
```

---

### Tarea 6: Banner en el frontend — DashboardAdmin (admin)

**Objetivo:** Si `usuario.alerta.tipo === 'grace_period_admin'`, mostrar un banner persistente en el dashboard del admin con mensaje de acción y días restantes.

**Archivo:**
- Modify: `frontend/src/pages/DashboardAdmin.tsx`

**Paso 1: Leer `alerta` desde el contexto de auth**

Al principio de `DashboardAdmin`, donde ya existe `const { usuario: logado } = useAuth();`, el objeto `logado` ya incluye `alerta` si el backend lo devolvió en el login. Verificá que el tipo en `useAuth` incluya el campo (ver Tarea 8).

**Paso 2: Agregar el banner como primer elemento del JSX**

Justo después del `<div className="space-y-6">` que abre el contenido, agregar:

```tsx
{logado?.alerta?.tipo === 'grace_period_admin' && (
  <div className="bg-red-50 border border-red-300 rounded-xl p-4 flex items-start gap-3">
    <AlertCircle size={22} className="text-red-600 shrink-0 mt-0.5" />
    <div>
      <p className="text-sm font-semibold text-red-800">
        Regularize sua assinatura
      </p>
      <p className="text-xs text-red-700 mt-1">
        Sua empresa foi migrada para o plano pago. Você tem{' '}
        <strong>{logado.alerta.diasRestantes} dia{logado.alerta.diasRestantes !== 1 ? 's' : ''}</strong>{' '}
        para regularizar antes que o acesso seja bloqueado.{' '}
        <button
          onClick={() => navigate('/admin/assinatura')}
          className="underline font-semibold"
        >
          Assinar agora
        </button>
      </p>
    </div>
  </div>
)}
```

El ícono `AlertCircle` ya está importado en el archivo.

**Paso 3: Commit**

```bash
git add frontend/src/pages/DashboardAdmin.tsx
git commit -m "feat(frontend): show grace period banner for admin"
```

---

### Tarea 7: Banner en el frontend — Dashboard (colaborador)

**Objetivo:** Si `usuario.alerta.tipo === 'grace_period_colaborador'`, mostrar un banner informativo en el dashboard del colaborador.

**Archivo:**
- Modify: `frontend/src/pages/Dashboard.tsx`

**Paso 1: Leer `alerta` desde el contexto de auth**

Igual que en Tarea 6. El objeto `logado` ya viene del `useAuth()` con el campo `alerta`.

**Paso 2: Identificar dónde está el JSX principal**

Buscar el `return (` principal del componente y localizar el contenedor raíz.

**Paso 3: Agregar el banner**

Antes del contenido principal del dashboard, agregar:

```tsx
{logado?.alerta?.tipo === 'grace_period_colaborador' && (
  <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3 mx-4 mt-4">
    <AlertTriangle size={22} className="text-amber-600 shrink-0 mt-0.5" />
    <div>
      <p className="text-sm font-semibold text-amber-800">
        Informação importante
      </p>
      <p className="text-xs text-amber-700 mt-1">
        As condições de uso desta empresa foram atualizadas. Por favor, notifique o seu administrador
        para que regularize a situação em até{' '}
        <strong>{logado.alerta.diasRestantes} dia{logado.alerta.diasRestantes !== 1 ? 's' : ''}</strong>.
      </p>
    </div>
  </div>
)}
```

Importar `AlertTriangle` de `lucide-react` si no está importado.

**Paso 4: Commit**

```bash
git add frontend/src/pages/Dashboard.tsx
git commit -m "feat(frontend): show grace period informational banner for colaborador"
```

---

### Tarea 8: Actualizar tipos en el contexto de auth

**Objetivo:** El tipo `UsuarioLogado` en el contexto de auth debe incluir el campo `alerta` para que TypeScript no se queje en las Tareas 6 y 7.

**Archivo:**
- Modify: `frontend/src/contexts/useAuth.tsx` (o donde esté definida la interfaz `Usuario`/`UsuarioLogado`)

**Paso 1: Buscar la definición de la interfaz**

```bash
# Buscar en el frontend
grep -r "interface Usuario\|type Usuario\|UsuarioLogado" frontend/src/
```

**Paso 2: Agregar el campo `alerta`**

```typescript
alerta?: {
  tipo: 'grace_period_admin' | 'grace_period_colaborador';
  gracePeriodEndsAt: string;
  diasRestantes: number;
} | null;
```

**Paso 3: Build del frontend**

```bash
cd frontend && npm run build
```

Esperado: sin errores de TypeScript.

**Paso 4: Commit**

```bash
git add frontend/src/contexts/
git commit -m "feat(frontend): add alerta field to UsuarioLogado type"
```

---

### Tarea 9: UI en el panel Superadmin para cambiar billing mode

**Objetivo:** En la vista de detalle de empresa del superadmin, agregar un selector de `billingMode` con botón de guardar.

**Archivos:**
- Identify: buscar la página/componente del superadmin que muestra el detalle de una empresa. Probablemente en `frontend/src/pages/SuperAdmin*.tsx` o similar.

**Paso 1: Encontrar el componente**

```bash
grep -r "superadmin\|super_admin\|SuperAdmin\|listarEmpresas" frontend/src/ --include="*.tsx" -l
```

**Paso 2: Agregar sección "Modo de Faturamento"**

En la vista de detalle de empresa, agregar un bloque:

```tsx
{/* Modo de Faturamento */}
<section className="border border-slate-200 rounded-xl p-4 space-y-3">
  <h3 className="font-semibold text-sm text-slate-700">Modo de Faturamento</h3>
  <div className="flex items-center gap-3">
    <select
      value={billingMode}
      onChange={e => setBillingMode(e.target.value as 'stripe' | 'free_forever')}
      className={inputCls}
    >
      <option value="stripe">Stripe (pago)</option>
      <option value="free_forever">Gratuito permanente</option>
    </select>
    <button onClick={handleSaveBillingMode} className={btnPrimary}>
      Salvar
    </button>
  </div>
  {empresa.gracePeriodEndsAt && (
    <p className="text-xs text-amber-600">
      ⚠️ Grace period ativo até {new Date(empresa.gracePeriodEndsAt).toLocaleDateString('pt-BR')}
    </p>
  )}
</section>
```

**Paso 3: Handler `handleSaveBillingMode`**

```typescript
const handleSaveBillingMode = async () => {
  try {
    await api.patch(`/super/empresas/${empresa.id}/billing-mode`, { billingMode });
    // recarregar empresa
    await carregarEmpresa();
    // mostrar toast de sucesso
  } catch (err) {
    // mostrar erro
  }
};
```

**Paso 4: Estado local**

```typescript
const [billingMode, setBillingMode] = useState<'stripe' | 'free_forever'>(empresa.billingMode ?? 'stripe');
```

**Paso 5: Build y commit**

```bash
cd frontend && npm run build
git add frontend/src/pages/
git commit -m "feat(superadmin-ui): add billing mode selector on empresa detail"
```

---

### Tarea 10: Devolver `billingMode` y `gracePeriodEndsAt` en `obterEmpresa` y `listarEmpresas`

**Objetivo:** El frontend del superadmin necesita estos campos para mostrar el estado actual.

**Archivo:**
- Modify: `backend/src/controllers/superadmin.controller.ts`

**Paso 1: En `listarEmpresas`**, agregar al map de `dados`:
```typescript
billingMode: emp.billingMode,
gracePeriodEndsAt: emp.gracePeriodEndsAt,
```

**Paso 2: En `obterEmpresa`**, agregar al objeto `dados` del response:
```typescript
billingMode: empresa.billingMode,
gracePeriodEndsAt: empresa.gracePeriodEndsAt,
```

**Paso 3: Build y commit**

```bash
cd backend && npm run build
git add backend/src/controllers/superadmin.controller.ts
git commit -m "feat(superadmin): expose billingMode and gracePeriodEndsAt in empresa responses"
```

---

### Tarea 11: Tests — middleware y endpoint

**Objetivo:** Cobertura mínima de los nuevos caminos críticos.

**Archivo:**
- Create: `backend/src/__tests__/billing-mode.test.ts`

**Paso 1: Escribir los tests**

Los tests deben cubrir:

```typescript
// 1. free_forever → middleware permite acceso sin assinatura
// 2. stripe con gracePeriodEndsAt en el futuro → permite acceso
// 3. stripe con gracePeriodEndsAt vencido → 403 + empresa.ativo = false
// 4. PATCH /billing-mode free_forever→stripe → setea gracePeriodEndsAt
// 5. PATCH /billing-mode stripe→free_forever → limpia gracePeriodEndsAt, reactiva empresa
// 6. Login con grace period activo → alerta en payload
```

**Paso 2: Seguir el patrón de tests existentes**

Mirá `backend/src/__tests__/admin-usuarios-fixes.test.ts` como referencia del patrón de mocks y helpers de token que usa el proyecto.

**Paso 3: Correr los tests**

```bash
cd backend && npm test -- --testPathPattern=billing-mode
```

**Paso 4: Commit**

```bash
git add backend/src/__tests__/billing-mode.test.ts
git commit -m "test(billing-mode): cover free_forever, grace period, and billing mode switch"
```

---

## Orden de ejecución recomendado

```
Tarea 1 → Tarea 2 → Tarea 3 → Tarea 4 → Tarea 5
                                              ↓
                          Tarea 8 → Tarea 6 → Tarea 7 → Tarea 9 → Tarea 10 → Tarea 11
```

Las tareas 1-5 son backend puro y pueden ejecutarse en secuencia sin tocar el frontend.
Las tareas 6-9 son frontend y dependen del tipo en Tarea 8 (hacé la 8 primero).
La Tarea 10 puede hacerse en paralelo con las de frontend.

---

## Verificación final end-to-end

Después de completar todas las tareas, verificar manualmente:

1. **Login superadmin** → panel de empresa muestra `billingMode`.
2. **Crear empresa** con `billingMode: 'free_forever'` → el admin de esa empresa puede entrar sin Stripe.
3. **Cambiar a `stripe`** desde el panel superadmin → response incluye `gracePeriodEndsAt = now + 7d`.
4. **Login como admin** de esa empresa → payload incluye `alerta.tipo = 'grace_period_admin'` y `diasRestantes ≤ 7`.
5. **Login como colaborador** de esa empresa → payload incluye `alerta.tipo = 'grace_period_colaborador'`.
6. **Dashboard admin** → banner rojo visible.
7. **Dashboard colaborador** → banner amarillo visible.
8. **Simular vencimiento** (setear `gracePeriodEndsAt = now - 1 segundo` en la DB) → al hacer cualquier llamada autenticada → 403 + empresa queda `ativo = false` en DB.
9. **Cambiar de vuelta a `free_forever`** → `gracePeriodEndsAt = null`, empresa se reactiva (`ativo = true`).

---

## Riesgos y consideraciones

| Riesgo | Mitigación |
|---|---|
| El campo `billingMode` es `String` en Prisma, no `enum` — typos posibles | Validar siempre con Zod `.enum(['stripe', 'free_forever'])` en todos los endpoints que lo reciban |
| El grace period se inhabilita en el middleware, no por un cron | El bloqueo ocurre en el PRIMER request post-vencimiento. Si nadie entra, la empresa sigue "viva" en DB pero prácticamente inaccesible. Aceptable para MVP. |
| El campo `alerta` viene solo en el login, no en cada refresh de token | Si el grace period se activa mientras el usuario ya está logueado, no verá el banner hasta el próximo login. Aceptable para MVP (el access token dura 10 minutos, a los 10 minutos el refresh genera nuevo token pero el `alerta` NO se recalcula ahí — ver abajo). |
| `refreshToken` no recalcula `alerta` | Para MVP es aceptable. Si se quiere fix: en `auth.controller.ts → refreshToken()`, repetir la consulta de `gracePeriodEndsAt` y devolver `alerta` también en el refresh response. No está en este plan pero es extensión directa. |
| La empresa puede reactivarse solo cambiando a `free_forever` | Es el comportamiento esperado (superadmin tiene control total). |
