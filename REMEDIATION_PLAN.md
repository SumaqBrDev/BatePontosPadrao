# REMEDIATION_PLAN.md — BatePontosPadrao

**Propósito:** plan de implementación paso a paso para que un agente de codificación (o un programador junior competente) ejecute la remediación de `AUDIT_REPORT.md`, sin necesidad de re-investigar el problema.

**Reglas de ejecución para quien implemente este plan:**
1. Trabajar **un ticket a la vez**, en el orden de las fases (0 → 8). No saltar de fase sin cerrar la anterior.
2. Antes de tocar código: `git status` para confirmar que no hay cambios sin commitear de otra tarea. Crear una rama `remediation/audit-fixes` desde `main` si no existe ya.
3. Cada ticket indica exactamente qué archivo(s) tocar, con snippets "antes/después" o instrucciones literales de reemplazo. No inventar rutas ni nombres de función que no aparezcan en este documento — si algo no cuadra con el código real al momento de implementar, **detenerse y reportarlo** en vez de improvisar.
4. Después de cada ticket: correr los comandos de validación indicados en ese ticket. Si algo falla, no continuar al siguiente ticket sin resolverlo.
5. Commits separados por ticket (o por grupo de tickets muy relacionados dentro de la misma fase), con mensaje que incluya el ID del ticket (ej. `fix(SEC-03): scope resetarSenha by empresaId`).
6. No hacer refactors oportunistas fuera del alcance de cada ticket.
7. Al terminar todas las fases, actualizar `AUDIT_REPORT.md` con la tabla de `REMEDIATION STATUS` (ver plantilla al final de este documento).

---

## FASE 0 — Contención inmediata (secretos)

### TICKET 0.1 — Rotar JWT_ACCESS_SECRET y JWT_REFRESH_SECRET en Render

**Severidad:** CRÍTICO · **Esfuerzo:** XS · **Riesgo:** Bajo (invalida todas las sesiones activas — es el comportamiento correcto y deseado)

**Por qué:** `create_render_service.cjs`/`.js` (raíz del repo) contienen los valores reales y actualmente activos de estos dos secretos, committeados en git.

**Esto NO lo hace el agente de codificación** — requiere acceso al dashboard de Render, que un agente automatizado no tiene. Pasos para un humano con acceso:

1. Generar dos nuevos secretos: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` (ejecutar dos veces, una por cada secreto).
2. En Render → servicio `bate-pontos-padrao-backend` → Environment → actualizar `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` con los nuevos valores.
3. Re-desplegar el servicio para que tome las nuevas variables.
4. Confirmar: todos los usuarios activos deberán volver a hacer login (comportamiento esperado, no es un bug).

**El agente de codificación debe:** dejar un comentario/nota en el PR de este ticket recordando que este paso manual es un prerrequisito de todo lo demás, pero no bloquear los tickets 0.2/0.3 por esto (son independientes).

---

### TICKET 0.2 — Eliminar los scripts con secretos del repositorio

**Severidad:** CRÍTICO · **Esfuerzo:** XS · **Riesgo:** Bajo — depende del ticket 0.1

**Archivos a eliminar (raíz del repo, NO `backend/`):**
- `create_render_service.cjs`
- `create_render_service.js`

**Pasos:**
1. Confirmar que ningún script (`package.json` de raíz/backend/frontend) referencia estos archivos: `grep -rn "create_render_service" --include="*.json" --include="*.md" .` (excluyendo `node_modules`). Si aparece alguna referencia en documentación (`README.md`, `DEPLOYMENT_*.md`), quitarla también.
2. `git rm create_render_service.cjs create_render_service.js`
3. Commit: `chore(SEC-01): remove scripts with committed JWT secrets from repo`

**Nota:** esto elimina los archivos del *working tree y del futuro historial*, pero no los borra de commits pasados (`081a281` y siguientes). Purgar el historial completo (`git filter-repo` o BFG) es una decisión más disruptiva (reescribe SHAs, requiere coordinar con todo el equipo) — **no lo hagas automáticamente**; déjalo como ítem pendiente de decisión humana en el ticket, listado en la sección "Validaciones manuales pendientes" del informe.

**Validación:** `git ls-files | grep create_render_service` → sin resultados.

**Criterio de aceptación:** los dos archivos ya no existen en el working tree; el ticket 0.1 (rotación) está confirmado como hecho antes de mergear esto (si no, hay una ventana donde el secreto sigue siendo válido pese a no estar en el repo — de todas formas, mergear esto no es riesgoso por sí mismo).

---

### TICKET 0.3 — Reconfigurar el remoto git sin el PAT embebido

**Severidad:** ALTO (exposición local, no en historial compartido) · **Esfuerzo:** XS

**Esto lo hace un humano en su propia máquina, no el agente de codificación** (toca configuración local de git, no el código del repo):

1. `git remote set-url origin https://github.com/SumaqBrDev/BatePontosPadrao.git` (sin token embebido).
2. Configurar un credential helper (`git config --global credential.helper manager` en Windows, o usar SSH) para que git pida autenticación de forma segura en vez de guardarla en la URL.
3. Si el PAT expuesto (`ghp_...`) se comparte entre varios repos de la organización (confirmado: es el mismo token visto en otro proyecto de este mismo ciclo de auditoría), revocarlo en GitHub → Settings → Developer settings → Personal access tokens, y generar uno nuevo con el scope mínimo necesario.

**El agente de codificación no necesita hacer nada en este ticket** — es puramente configuración de entorno local del desarrollador.

---

## FASE 1 — Seguridad alta

### TICKET 1.1 — Scoping por empresa en `resetarSenha` (IDOR cross-tenant)

**Severidad:** ALTO (SEC-03) · **Esfuerzo:** S

**Archivo:** `backend/src/controllers/auth.controller.ts`

**Contexto exacto (líneas 245-266, ya verificado):**
```ts
export async function resetarSenha(req: Request, res: Response) {
  // Apenas administradores; verificado pelo middleware exigirAdmin
  const { userId } = req.params;
  const { novaSenha } = req.body as { novaSenha: string };

  if (!novaSenha || novaSenha.length < 8) {
    throw new ValidationError('A nova senha deve ter no mínimo 8 caracteres.');
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: userId, deletedAt: null },
  });
  if (!usuario) throw new NotFoundError('Usuário');

  const hash = await bcrypt.hash(novaSenha, 12);
  await prisma.usuario.update({
    where: { id: userId },
    data: { senhaHash: hash, trocarSenha: true },
  });

  return res.json({ sucesso: true, mensagem: 'Senha redefinida. Usuário deverá trocar no próximo acesso.' });
}
```

**Problema:** no filtra por `empresaId`. Cualquier `administrador` de CUALQUIER empresa puede resetear la contraseña de un usuario de OTRA empresa (incluyendo otros `administrador`/`super_admin`) si conoce su `userId` (UUID).

**El resto de `admin.controller.ts` ya resuelve exactamente este mismo problema con el patrón**: `...(isSuperAdmin ? {} : { empresaId })`. Usa el mismo patrón aquí, y además bloquea el reset contra `administrador`/`super_admin` (mismo criterio que `toggleInhabilitado`, líneas 388-390 de `admin.controller.ts`).

**Reemplazar la función completa por:**
```ts
export async function resetarSenha(req: Request, res: Response) {
  // Apenas administradores; verificado pelo middleware exigirAdmin
  const { userId } = req.params;
  const { novaSenha } = req.body as { novaSenha: string };

  if (!novaSenha || novaSenha.length < 8) {
    throw new ValidationError('A nova senha deve ter no mínimo 8 caracteres.');
  }

  const empresaId = req.usuario!.empresaId;
  const isSuperAdmin = req.usuario!.tipo === 'super_admin';

  const usuario = await prisma.usuario.findFirst({
    where: { id: userId, deletedAt: null, ...(isSuperAdmin ? {} : { empresaId }) },
  });
  if (!usuario) throw new NotFoundError('Usuário');

  // Mesmo critério de toggleInhabilitado (admin.controller.ts): administradores
  // não podem ser alvo de reset por outro administrador comum, apenas por super_admin.
  if (!isSuperAdmin && (usuario.tipo === 'administrador' || usuario.tipo === 'super_admin')) {
    throw new ForbiddenError('Não é possível redefinir a senha de administradores.');
  }

  const hash = await bcrypt.hash(novaSenha, 12);
  await prisma.usuario.update({
    where: { id: userId },
    data: { senhaHash: hash, trocarSenha: true },
  });

  return res.json({ sucesso: true, mensagem: 'Senha redefinida. Usuário deverá trocar no próximo acesso.' });
}
```
No hace falta agregar ningún import nuevo — `ForbiddenError` ya está importado en la línea 5 del archivo.

**Tests a agregar** (nuevo archivo o añadir a un archivo existente de auth, ej. `backend/src/__tests__/auth-routes.test.ts` — revisar primero si ya cubre `resetarSenha` antes de duplicar):
1. Admin de la empresa A intenta resetear la contraseña de un usuario de la empresa B → debe responder 404 (no 403, para no confirmar la existencia del usuario a un tenant no relacionado — sigue el mismo patrón que el resto de `admin.controller.ts`, que usa `findFirst` + `NotFoundError`, nunca `ForbiddenError` por cross-tenant).
2. Admin de la empresa A resetea la contraseña de un colaborador de su propia empresa A → 200 OK, verificar que `senhaHash` cambió y `trocarSenha` quedó en `true`.
3. Admin de la empresa A intenta resetear la contraseña de OTRO administrador (misma empresa) → 403.
4. `super_admin` resetea la contraseña de un usuario de cualquier empresa, incluyendo un `administrador` → 200 OK (el bypass de super_admin debe seguir funcionando).

**Validación:** `cd backend && npx jest auth` (o el nombre del archivo de test relevante) — debe pasar, incluyendo los 4 casos nuevos.

**Criterio de aceptación:** ya no es posible resetear la contraseña de un usuario de otra empresa; el 404 no distingue "no existe" de "existe en otra empresa" (mismo comportamiento que el resto del sistema).

---

### TICKET 1.2 — Rate-limiting específico en el reset de contraseña admin

**Severidad:** ALTO (agrava SEC-03) · **Esfuerzo:** XS · **Depende de:** 1.1 (hacerlos en el mismo PR es razonable)

**Archivo:** `backend/src/server.ts`

**Contexto:** hoy solo existen dos limiters: `limiter` genérico (200 req/15min, aplicado a todo `/api`) y `loginLimiter` (10 req/15min, aplicado solo a `/api/auth/login`, líneas 93-101). El endpoint `/api/auth/admin/reset-password/:userId` solo tiene el límite genérico de 200/15min, insuficiente para un endpoint que combina con un control de acceso sensible.

**Pasos — en `backend/src/server.ts`, justo después del bloque de `loginLimiter` (después de la línea 98, antes de la línea 100 `app.use('/api', limiter);`):**

Agregar:
```ts
const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyGenerator: getRealIp,
  message: { sucesso: false, codigo: 'RATE_LIMIT', mensagem: 'Muitas tentativas de redefinição de senha. Aguarde 15 minutos.' },
});
```

Y después de la línea `app.use('/api/auth/login', loginLimiter);` (línea 101), agregar:
```ts
app.use('/api/auth/admin/reset-password', resetPasswordLimiter);
```

**Importante — orden de middlewares en Express:** este `app.use` debe ir ANTES de `app.use('/api/auth', authRoutes)` (línea 113), igual que `loginLimiter` ya está antes de esa línea. No lo muevas después.

**Validación:** arrancar el servidor localmente (o en un entorno de test) y confirmar con una prueba manual/test de integración que la request número 11 en 15 minutos a `POST /api/auth/admin/reset-password/:userId` responde 429.

**Criterio de aceptación:** el endpoint tiene un límite propio de 10 intentos/15min, independiente del límite genérico de 200/15min.

---

### TICKET 1.3 — Aplicar `exigirAssinaturaAtiva` a las rutas que hoy lo evaden

**Severidad:** ALTO (SEC-04) · **Esfuerzo:** M · **⚠️ Requiere decisión de producto antes de implementar (ver nota abajo)**

**Contexto verificado:** `exigirAssinaturaAtiva` (`backend/src/middlewares/assinatura.ts`) es un middleware bien implementado, con su propio allowlist interno (líneas 40-59: `/api/stripe/*`, `/api/auth/*`, `/api/public/*`, `/api/super/*` siempre pasan). El problema NO es el middleware en sí — es que **nunca se monta** en `admin.routes.ts`, `ponto.routes.ts`, `professor.routes.ts` ni `empresa.routes.ts`. Confirmado: solo aparece usado en `stripe.routes.ts` (líneas 24 y 38); en `server.ts` está importado (línea 20) pero nunca se usa (`app.use(exigirAssinaturaAtiva)` no existe en ningún lado de ese archivo).

**⚠️ ANTES DE IMPLEMENTAR:** confirmar con el responsable de producto si el bloqueo por suscripción vencida debía aplicar a estas rutas desde el principio, o si es una feature deliberadamente incompleta (ej. "por ahora solo bloqueamos en el frontend, el backend se endurecerá después"). El comentario del propio middleware (líneas 19-23 de `assinatura.ts`) documenta la intención de que SÍ debería aplicarse ampliamente. Si la respuesta es "sí, aplicar ahora", continuar con los pasos de abajo. Si la respuesta es "no todavía", saltar este ticket y dejarlo documentado como decisión diferida.

**Pasos (asumiendo luz verde para implementar):**

**a) `backend/src/routes/admin.routes.ts`** — agregar el import y montar el middleware router-wide, después de los dos `.use()` existentes:
```ts
// Import a agregar junto a los demás imports de middlewares (línea 4):
import { exigirAssinaturaAtiva } from '../middlewares/assinatura';

// Después de la línea 54 (`router.use(exigirConsentimentoVigente);`), agregar:
router.use(exigirAssinaturaAtiva);
```
(El orden importa: `autenticar`+`exigirAdmin` ya corrieron en la línea 52, así que `req.usuario` existe cuando `exigirAssinaturaAtiva` lo necesita.)

**b) `backend/src/routes/ponto.routes.ts`** — mismo patrón, después de `router.use(exigirConsentimentoVigente);` (línea 13):
```ts
import { exigirAssinaturaAtiva } from '../middlewares/assinatura'; // junto a los demás imports

// después de la línea 13:
router.use(exigirAssinaturaAtiva);
```

**c) `backend/src/routes/professor.routes.ts`** — mismo patrón, después de `router.use(exigirConsentimentoVigente);` (línea 18):
```ts
import { exigirAssinaturaAtiva } from '../middlewares/assinatura';

// después de la línea 18:
router.use(exigirAssinaturaAtiva);
```

**d) `backend/src/routes/empresa.routes.ts`** — ⚠️ **CUIDADO: este archivo es distinto a los otros tres.** Tiene una ruta pública (`GET /empresa/config`, línea 12, sin ningún middleware de auth) y dos rutas protegidas con middlewares inline (no `router.use()` a nivel de router). Si agregas `router.use(exigirAssinaturaAtiva)` a nivel de router, **romperás la ruta pública** porque el middleware lanza `UnauthorizedError` si `req.usuario` no existe (líneas 27-29 de `assinatura.ts`), y esa ruta pública nunca pasa por `autenticar`. En su lugar, agrégalo **solo a las dos rutas protegidas**, después de `exigirAdmin` en cada una:
```ts
import { exigirAssinaturaAtiva } from '../middlewares/assinatura'; // junto a los demás imports

// Reemplazar las líneas 15-16 por:
router.get('/admin/empresa', autenticar, exigirAdmin, exigirAssinaturaAtiva, obterMinhaEmpresa);
router.patch('/admin/empresa', autenticar, exigirAdmin, exigirAssinaturaAtiva, atualizarMinhaEmpresa);
```
La línea 12 (`GET /empresa/config`) **no se toca**.

**Consecuencia esperada en los tests — MUY IMPORTANTE:** después de este cambio, cualquier test existente que llame a rutas de `/api/admin/*`, `/api/ponto/*`, `/api/professor/*` o `/api/admin/empresa` mediante `supertest`/`request(app)` **empezará a fallar con 403 `SUBSCRIPTION_REQUIRED`**, a menos que ese test mockee `prisma.assinatura.findUnique` (o `prisma.empresa.findUnique` para el caso de trial) devolviendo un estado que pase el chequeo (`status: 'active'`, o `status: 'trialing'` con `trialEndsAt` en el futuro).

**Pasos para los tests:**
1. Ejecutar `cd backend && npx jest 2>&1 | grep -B2 "SUBSCRIPTION_REQUIRED\|403"` para identificar qué archivos de test empiezan a fallar por este cambio.
2. Para cada archivo de test afectado, buscar dónde ya se mockea `prisma` (patrón `jest.mock('../utils/prisma', ...)`) y agregar/extender el mock de `prisma.assinatura.findUnique` para devolver, por defecto, `{ status: 'active', trialEndsAt: null, currentPeriodEnd: null, cancelAtPeriodEnd: false, stripeCustomerId: 'cus_test', stripeSubscriptionId: 'sub_test' }` — así todos los tests existentes de esos endpoints siguen probando lo que probaban antes, ahora con una suscripción activa simulada.
3. Si algún archivo de test específicamente quiere probar el caso "suscripción vencida bloquea acceso a estas rutas", puede sobreescribir el mock puntualmente en ese `it(...)` para devolver `status: 'canceled'` y verificar el 403.

**Test nuevo a agregar** (en un archivo nuevo `backend/src/__tests__/subscription-gate-coverage.test.ts`, o el que el equipo prefiera):
- Empresa con `assinatura.status = 'canceled'` → `GET /api/admin/usuarios` responde 403 `SUBSCRIPTION_REQUIRED` (hoy pasaría con 200 — este test debe fallar ANTES del fix y pasar DESPUÉS).
- Mismo caso para `POST /api/ponto/marcar`.
- Mismo caso para `PATCH /api/admin/empresa`.
- Empresa con `assinatura.status = 'active'` → las mismas rutas siguen respondiendo 200 (regresión).
- `GET /api/empresa/config` (ruta pública) sigue respondiendo 200 sin necesitar ningún token — regresión explícita de que este ticket no rompió el endpoint público.

**Validación:** `cd backend && npm run build && npx jest` — build sin errores de tipos, suite completa en verde (incluyendo los tests nuevos y los mocks agregados a los existentes).

**Criterio de aceptación:** una empresa con suscripción cancelada/vencida ya no puede usar `/api/admin/*`, `/api/ponto/*`, `/api/professor/*` ni `/api/admin/empresa` llamando la API directamente; el frontend (`ProtectedRoute.tsx`) sigue funcionando igual (no se toca).

---

### TICKET 1.4 — Rotación de refresh token (single-use)

**Severidad:** ALTO (SEC-05) · **Esfuerzo:** M

**Contexto verificado:** el modelo `Sessao` (schema.prisma, líneas 117-133) ya tiene un campo `token` marcado `@unique`, y `isActive`/`expiraEm`. **No hace falta ninguna migración de base de datos** — la rotación se puede implementar reescribiendo el mismo campo `token` de la fila `Sessao` existente en cada refresh, en vez de agregar una tabla/columna nueva de "familia de tokens".

**Archivo:** `backend/src/controllers/auth.controller.ts`, función `refreshToken` (líneas 154-199).

**Contexto exacto actual:**
```ts
export async function refreshToken(req: Request, res: Response) {
  const { refreshToken: token } = req.body as { refreshToken?: string };

  if (!token) throw new UnauthorizedError('Refresh token não fornecido.');

  let decoded: { sub: string };
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as { sub: string };
  } catch {
    throw new UnauthorizedError('Refresh token inválido ou expirado.');
  }

  const sessao = await prisma.sessao.findFirst({
    where: { token, isActive: true, expiraEm: { gt: new Date() } },
  });

  if (!sessao) throw new UnauthorizedError('Sessão não encontrada ou expirada.');

  // D1 — sessão absoluta: rejeita refresh após 10 minutos do login
  // (Sessao.criadoEm ancora o login) e invalida a sessão expirada.
  if (Date.now() - sessao.criadoEm.getTime() >= SESSAO_MAX_MS) {
    await prisma.sessao.updateMany({
      where: { token, isActive: true },
      data: { isActive: false },
    });
    throw new UnauthorizedError('Sessão expirada. Faça login novamente.');
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: decoded.sub, deletedAt: null },
    include: {
      empresa: {
        select: { id: true, slug: true },
      },
    },
  });

  if (!usuario || !usuario.ativo) throw new UnauthorizedError('Usuário inativo.');

  const base = await montarPayload(usuario);

  // D1 — o novo access token carrega o loginAt original (Sessao.criadoEm).
  const { accessToken } = gerarTokens({ ...base, loginAt: sessao.criadoEm.getTime() });

  return res.json({ sucesso: true, dados: { accessToken } });
}
```

**Problema:** solo se emite un nuevo `accessToken`; el `refreshToken` original nunca se invalida ni se reemplaza, así que sigue siendo válido y reutilizable hasta que expire la sesión absoluta de 10 minutos.

**Cambio necesario:** en cada refresh, generar TAMBIÉN un nuevo refresh token, y sobreescribir el campo `token` de la fila `Sessao` existente con el nuevo valor (misma fila, mismo `id`, mismo `criadoEm` — así el tope de sesión absoluta de 10 minutos sigue funcionando exactamente igual). Como `token` es `@unique`, en el instante en que se sobreescribe, el valor viejo deja de existir en la tabla — cualquier intento posterior de usar el refresh token viejo falla en el `findFirst` de arriba con "Sessão não encontrada" (el mismo error que ya existe hoy para tokens inválidos, sin necesitar lógica nueva de detección).

**Reemplazar el cuerpo de la función por:**
```ts
export async function refreshToken(req: Request, res: Response) {
  const { refreshToken: token } = req.body as { refreshToken?: string };

  if (!token) throw new UnauthorizedError('Refresh token não fornecido.');

  let decoded: { sub: string };
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as { sub: string };
  } catch {
    throw new UnauthorizedError('Refresh token inválido ou expirado.');
  }

  const sessao = await prisma.sessao.findFirst({
    where: { token, isActive: true, expiraEm: { gt: new Date() } },
  });

  if (!sessao) throw new UnauthorizedError('Sessão não encontrada ou expirada.');

  // D1 — sessão absoluta: rejeita refresh após 10 minutos do login
  // (Sessao.criadoEm ancora o login) e invalida a sessão expirada.
  if (Date.now() - sessao.criadoEm.getTime() >= SESSAO_MAX_MS) {
    await prisma.sessao.updateMany({
      where: { token, isActive: true },
      data: { isActive: false },
    });
    throw new UnauthorizedError('Sessão expirada. Faça login novamente.');
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: decoded.sub, deletedAt: null },
    include: {
      empresa: {
        select: { id: true, slug: true },
      },
    },
  });

  if (!usuario || !usuario.ativo) throw new UnauthorizedError('Usuário inativo.');

  const base = await montarPayload(usuario);

  // D1 — o novo access token carrega o loginAt original (Sessao.criadoEm).
  const { accessToken, refreshToken: novoRefreshToken } = gerarTokens({ ...base, loginAt: sessao.criadoEm.getTime() });

  // Rotação de refresh token: sobrescreve o token da MESMA sessão (mesmo id,
  // mesmo criadoEm — a sessão absoluta de 10min continua ancorada igual).
  // Como `token` é @unique, o valor antigo deixa de existir na tabela a
  // partir daqui: uma tentativa de reuso do token antigo cai no `findFirst`
  // acima como "Sessão não encontrada", sem precisar de lógica nova.
  await prisma.sessao.update({
    where: { id: sessao.id },
    data: { token: novoRefreshToken },
  });

  return res.json({ sucesso: true, dados: { accessToken, refreshToken: novoRefreshToken } });
}
```

**⚠️ Cambio de contrato de API — el frontend debe actualizarse en el mismo PR:** la respuesta de `POST /api/auth/refresh` ahora incluye también `refreshToken` (antes solo devolvía `accessToken`). Buscar en `frontend/src/services/api.ts` dónde se consume la respuesta de este endpoint (probablemente en el interceptor de axios que maneja el refresh automático) y actualizar el código para **guardar el nuevo `refreshToken` recibido** (reemplazando el anterior en `localStorage` o donde se almacene), no solo el `accessToken`. Si el frontend sigue usando el refresh token viejo después de la primera renovación automática, la sesión se romperá con "Sessão não encontrada" en el segundo refresh.

**Tests a agregar** (en el archivo de test que ya cubra `auth-session`/`auth-routes`):
1. Login → refresh con el refresh token original → 200, devuelve `accessToken` Y `refreshToken` nuevos.
2. Reusar el refresh token ORIGINAL (el de antes del paso 1) por segunda vez → 401 "Sessão não encontrada ou expirada." (antes de este fix, este mismo test pasaría con 200 — debe fallar antes del fix y pasar después).
3. Usar el nuevo `refreshToken` (el devuelto en el paso 1) para un segundo refresh → 200 OK (confirma que la rotación encadenada sigue funcionando).
4. La sesión sigue expirando a los 10 minutos absolutos aunque se haya rotado el token varias veces en el medio (verificar que `criadoEm` no cambia al hacer `update`, solo `token`).

**Validación:** `cd backend && npm run build && npx jest` — sin errores de tipos, suite en verde. Además, correr manualmente (o con un test de integración) el flujo completo login → refresh → refresh con el token viejo para confirmar el 401.

**Criterio de aceptación:** un refresh token usado una vez ya no es válido para un segundo uso; el frontend sigue funcionando de punta a punta sin desloguear al usuario prematuramente (validar con el flujo de refresh automático del interceptor de axios).

---

### TICKET 1.5 — Transacción/lock en `marcarPonto` (condición de carrera)

**Severidad:** ALTO · **Esfuerzo:** S

**Archivo:** `backend/src/controllers/ponto.controller.ts`, función `marcarPonto` (líneas 162-249).

**Contexto exacto del problema (líneas 194-227):**
```ts
  // Determina próxima marcação disponível
  let proximaTipo: TipoMarcacao | null = null;
  for (const tipo of sequenciaPermitida) {
    const campo = CAMPO_MAP[tipo];
    if (!registro || registro[campo] === null) {
      proximaTipo = tipo;
      break;
    }
  }

  if (!proximaTipo) {
    console.warn(`[Ponto] Todas as marcações já registradas: usuarioId=${usuarioId}, data=${hoje}`);
    throw new ValidationError('Todas as marcações do dia já foram registradas.');
  }

  // Captura data e hora atual ajustada para o fuso da empresa
  const agora = toTimeTzString(fuso);

  const campo = CAMPO_MAP[proximaTipo];

  if (!registro) {
    registro = await prisma.registroPonto.create({
      data: {
        usuarioId,
        dataRegistro: dataHoje,
        [campo]: agora,
      },
    });
  } else {
    registro = await prisma.registroPonto.update({
      where: { id: registro.id },
      data: { [campo]: agora },
    });
  }
```

**Problema:** entre el `findUnique` (línea 180-182, más arriba en la función) y este `update`, no hay ninguna verificación de que el campo siga siendo `null` en el momento exacto de escribir. Dos requests concurrentes que leen el mismo estado pueden calcular el mismo `proximaTipo` y la segunda escritura pisa silenciosamente a la primera.

**Fix: usar un `updateMany` condicionado (optimistic concurrency check) en vez de un `update` incondicional por `id`, verificando que el campo siga `null` justo antes de escribir. Si el `updateMany` afecta 0 filas, significa que otra request ya escribió ese campo primero — se debe re-leer el registro y devolver un error claro en vez de pisar el dato.**

Reemplazar el bloque de escritura (líneas 214-227) por:
```ts
  if (!registro) {
    // Create é naturalmente seguro contra a corrida (unique constraint
    // usuarioId_dataRegistro): se duas requests tentam criar o registro do
    // dia ao mesmo tempo, a segunda falha com P2002 — tratada abaixo.
    try {
      registro = await prisma.registroPonto.create({
        data: {
          usuarioId,
          dataRegistro: dataHoje,
          [campo]: agora,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ValidationError('Marcação já processada por outra requisição simultânea. Tente novamente.');
      }
      throw err;
    }
  } else {
    // WU-remediation: verifica que o campo AINDA esteja null no momento da
    // escrita (não apenas no momento da leitura acima) — evita que duas
    // requests concorrentes (duplo-clique, retry, duas abas) sobrescrevam
    // silenciosamente a marcação uma da outra.
    const atualizados = await prisma.registroPonto.updateMany({
      where: { id: registro.id, [campo]: null },
      data: { [campo]: agora },
    });
    if (atualizados.count === 0) {
      throw new ValidationError('Esta marcação já foi registrada por outra requisição simultânea.');
    }
    registro = await prisma.registroPonto.findUniqueOrThrow({ where: { id: registro.id } });
  }
```

**Nota:** `Prisma` ya está importado en este archivo (línea 5: `import { Prisma, RegistroPonto } from '@prisma/client';`), así que no hace falta agregar ningún import nuevo.

**Tests a agregar** (en el archivo de test de ponto, ej. `backend/src/__tests__/ponto-attendance.test.ts`):
1. Simular dos llamadas "concurrentes" a `marcarPonto` para el mismo usuario/día (llamando la función dos veces seguidas con un mock de Prisma que simula que la segunda `updateMany` afecta 0 filas porque la primera ya escribió el campo) → la segunda debe lanzar `ValidationError`, no sobreescribir silenciosamente.
2. El caso normal (una sola marcación, sin concurrencia) sigue funcionando exactamente igual que antes (regresión).
3. El caso de creación concurrente del registro del día (dos requests simultáneas donde `registro` es `null` para ambas) → una tiene éxito, la otra recibe el error de `P2002` traducido a `ValidationError`.

**Validación:** `cd backend && npx jest ponto` — suite en verde, incluyendo los 3 casos nuevos.

**Criterio de aceptación:** ya no es posible perder silenciosamente una marcación por una carrera de escritura; el usuario recibe un mensaje de error claro en vez de un 200 engañoso cuando eso ocurre.

---

## FASE 2 — Integridad funcional

### TICKET 2.1 — `editarPonto`: validar coherencia también contra el valor ya persistido

**Severidad:** MEDIO · **Esfuerzo:** S

**Archivo:** `backend/src/controllers/ponto.controller.ts`, función `editarPonto` (líneas 369-491).

**Contexto exacto (líneas 438-448):**
```ts
  // Converte strings HH:mm para Date (offset do fuso da empresa)
  const hEntrada = parseHoraParaDate(body.horaEntrada, ponto.dataRegistro, fuso);
  const sAlmoco  = parseHoraParaDate(body.saidaAlmoco, ponto.dataRegistro, fuso);
  const rAlmoco  = parseHoraParaDate(body.retornoAlmoco, ponto.dataRegistro, fuso);
  const hSaida    = parseHoraParaDate(body.horaSaida, ponto.dataRegistro, fuso);

  // Validação de Coerência
  if (hEntrada && sAlmoco && hEntrada >= sAlmoco) throw new ValidationError('Entrada deve ser antes da saída para o almoço.');
  if (sAlmoco && rAlmoco && sAlmoco >= rAlmoco) throw new ValidationError('Saída almoço deve ser antes do retorno.');
  if (rAlmoco && hSaida && rAlmoco >= hSaida) throw new ValidationError('Retorno almoço deve ser antes da saída final.');
  if (hEntrada && hSaida && hEntrada >= hSaida) throw new ValidationError('Entrada deve ser antes da saída final.');
```

**Problema:** `parseHoraParaDate` devuelve `null` cuando el campo correspondiente no vino en el body (PATCH parcial). Si `body.horaEntrada` no se envía, `hEntrada` es `null`, y el chequeo `if (hEntrada && sAlmoco && ...)` se salta por completo — nunca compara el `saidaAlmoco` nuevo contra el `horaEntrada` YA PERSISTIDO en `ponto`.

**Fix:** para cada validación, usar el valor recién parseado SI vino en el body, o el valor ya persistido en `ponto` si no vino — así la comparación siempre se hace contra el estado final que va a quedar guardado, no contra `null`.

Justo antes del bloque `// Validação de Coerência`, agregar estas cuatro constantes (el patrón `??` ya se usa más abajo en el mismo archivo, líneas 454-457, así que es consistente con el estilo existente):
```ts
  // Para a validação de coerência, cada campo deve refletir o valor FINAL que
  // ficará persistido (o novo, se veio no body; o já existente, se não veio) —
  // não apenas o que veio neste PATCH parcial, senão um campo omitido escapa
  // da checagem contra o valor real já salvo.
  const hEntradaFinal = body.horaEntrada !== undefined ? hEntrada : ponto.horaEntrada;
  const sAlmocoFinal  = body.saidaAlmoco !== undefined ? sAlmoco  : ponto.saidaAlmoco;
  const rAlmocoFinal  = body.retornoAlmoco !== undefined ? rAlmoco  : ponto.retornoAlmoco;
  const hSaidaFinal    = body.horaSaida !== undefined ? hSaida   : ponto.horaSaida;

  // Validação de Coerência (contra o valor FINAL, não apenas o que veio no PATCH)
  if (hEntradaFinal && sAlmocoFinal && hEntradaFinal >= sAlmocoFinal) throw new ValidationError('Entrada deve ser antes da saída para o almoço.');
  if (sAlmocoFinal && rAlmocoFinal && sAlmocoFinal >= rAlmocoFinal) throw new ValidationError('Saída almoço deve ser antes do retorno.');
  if (rAlmocoFinal && hSaidaFinal && rAlmocoFinal >= hSaidaFinal) throw new ValidationError('Retorno almoço deve ser antes da saída final.');
  if (hEntradaFinal && hSaidaFinal && hEntradaFinal >= hSaidaFinal) throw new ValidationError('Entrada deve ser antes da saída final.');
```
y **eliminar** el bloque original de 4 líneas de validación que usaba `hEntrada`/`sAlmoco`/`rAlmoco`/`hSaida` directamente (las variables `hEntrada`/`sAlmoco`/`rAlmoco`/`hSaida` originales se siguen usando más abajo, sin cambios, en el `prisma.registroPonto.update` de las líneas 450-460 — no las borres, solo el bloque de validación).

**Nota de tipos:** `ponto.horaEntrada`/`saidaAlmoco`/`retornoAlmoco`/`horaSaida` (el registro leído de Prisma) son de tipo `Date | null`, igual que `hEntrada`/etc. (el resultado de `parseHoraParaDate`), así que la comparación `>=`  entre `Date` sigue funcionando igual (JS compara `Date` por valor numérico automáticamente en operadores relacionales).

**Tests a agregar** (en el archivo de test de ponto):
1. Un registro ya tiene `horaEntrada = 09:00` persistido. Un admin hace `PATCH /ponto/editar/:id` enviando SOLO `{ saidaAlmoco: '08:00', justificativa: '...' }` (sin tocar `horaEntrada`) → debe responder con `ValidationError` ("Entrada deve ser antes da saída para o almoço"), NO debe guardar el registro inconsistente.
2. El mismo caso pero enviando `saidaAlmoco: '10:00'` (coherente con el `horaEntrada` de 09:00 ya persistido) → 200 OK, se guarda correctamente.
3. Un PATCH que sí envía todos los campos y son coherentes entre sí → sigue funcionando igual que antes (regresión).

**Validación:** `cd backend && npx jest ponto` — suite en verde.

**Criterio de aceptación:** un PATCH parcial que crearía una inconsistencia horaria contra el valor ya persistido es rechazado, no solo cuando la inconsistencia está toda dentro del mismo PATCH.

---

### TICKET 2.2 — Acotar el regex de CORS de Cloudflare Tunnel

**Severidad:** MEDIO (SEC-06) · **Esfuerzo:** XS

**Archivo:** `backend/src/server.ts`, líneas 38-42.

**Contexto exacto:**
```ts
// Patterns for dynamic origins that can't be listed statically (e.g. Cloudflare Tunnel)
const allowedOriginPatterns = [
  /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/,
  /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/,
];
```

**Problema:** cualquiera puede levantar un túnel gratuito y anónimo en `trycloudflare.com` (subdominio aleatorio, sin autenticación), y ese origen pasa el chequeo CORS con `credentials: true` (línea 54).

**⚠️ Antes de implementar, confirmar con el equipo:** ¿todavía se usa un túnel Cloudflare para desarrollo/soporte remoto? Si la respuesta es "no, ya no se usa", la opción más simple es **eliminar por completo** el array `allowedOriginPatterns` y la línea que lo consulta (línea 51: `if (allowedOriginPatterns.some(p => p.test(origin))) return callback(null, true);`). Si la respuesta es "sí, seguimos usándolo para X propósito", reemplazar el regex genérico por un subdominio fijo conocido, por ejemplo:
```ts
const allowedOriginPatterns = [
  /^https:\/\/bate-pontos-suporte\.trycloudflare\.com$/, // ajustar al subdominio real usado por el equipo
];
```

**Validación:** prueba manual — un origen `https://algo-aleatorio-12345.trycloudflare.com` ya no debe pasar el chequeo CORS (se puede probar con `curl -H "Origin: https://algo-aleatorio-12345.trycloudflare.com" -I https://<backend-url>/health` y confirmar que la respuesta no incluye el header `Access-Control-Allow-Origin` con ese valor).

**Criterio de aceptación:** el CORS ya no acepta cualquier subdominio anónimo de trycloudflare.com/cloudflareaccess.com.

---

### TICKET 2.3 — `fileFilter` en la subida de Excel

**Severidad:** MEDIO (SEC-07) · **Esfuerzo:** XS

**Archivo:** `backend/src/routes/admin.routes.ts`, línea 49.

**Contexto exacto:**
```ts
// WU5 — multer memoryStorage: Excel importa buffers em memória (sem disco).
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
```

**Problema:** sin `fileFilter`, cualquier archivo de hasta 10MB (sea o no un `.xlsx` real) llega hasta `ExcelJS.Workbook().xlsx.load(buffer)` en `excel.controller.ts` (función `lerPlanilha`, línea 349-366). Riesgo de "zip bomb" (un `.xlsx` es un zip; el límite de 10MB aplica a la entrada, no al tamaño descomprimido).

**Fix:**
```ts
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const mimetypesPermitidos = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    ];
    const extensaoValida = file.originalname.toLowerCase().endsWith('.xlsx');
    if (mimetypesPermitidos.includes(file.mimetype) && extensaoValida) {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos .xlsx são aceitos.'));
    }
  },
});
```

**Nota importante:** cuando `fileFilter` rechaza un archivo, multer pasa el error al siguiente middleware de error de Express, NO lanza una excepción capturable directamente por `express-async-errors`. Verificar (leyendo `backend/src/middlewares/errorHandler.ts`) que un `Error` genérico (no una de las clases custom como `ValidationError`) se traduce a una respuesta 400/422 razonable, y no a un 500 genérico sin mensaje útil. Si el error handler actual solo maneja las clases custom (`ValidationError`, `NotFoundError`, etc.) y cualquier otro `Error` cae a un 500 genérico, envolver el `cb(...)` para lanzar una de esas clases en su lugar, por ejemplo usando un middleware intermedio que capture el error de multer explícitamente antes de llegar al controller — revisar el patrón ya usado en el proyecto para errores de multer (si no existe ninguno, el mínimo aceptable es que el usuario reciba un mensaje claro de "archivo inválido", no un 500 opaco).

**Tests a agregar** (en `backend/src/__tests__/excel-import.test.ts` o `excel-import-utils.test.ts`, el que corresponda a estos endpoints):
1. Subir un archivo con extensión `.txt` renombrado a `.xlsx` (mismo contenido, mimetype incorrecto) → rechazado antes de llegar a `ExcelJS.load()`.
2. Subir un `.xlsx` real y válido → sigue funcionando igual que antes (regresión).

**Validación:** `cd backend && npx jest excel` — suite en verde.

**Criterio de aceptación:** archivos que no son `.xlsx` reales son rechazados por `fileFilter` antes de que su contenido llegue a ExcelJS.

---

## FASE 3 — Arquitectura

### TICKET 3.1 — Helper único de tenant-scoping (`escopoEmpresa`)

**Severidad:** MEDIO (COD-02, COD-03) · **Esfuerzo:** M

**Contexto:** el patrón `...(isSuperAdmin ? {} : { empresaId })` está duplicado 13-14 veces en `admin.controller.ts` (7 sitios: líneas 51, 101, 193, 233, 266, 313, 384), `excel.controller.ts` (2 sitios), `empresa.controller.ts`, `ponto.controller.ts` (varios sitios). Además, `getEmpresaId(req)` está copiado verbatim en `excel.controller.ts:342-346`, `pedagogico.controller.ts:65-69`, `professor.controller.ts:77-79`.

**Este ticket es de MAYOR riesgo de regresión que los anteriores** porque toca el corazón del aislamiento multi-tenant en más de 15 sitios. Hazlo en su propio PR, separado de todo lo demás, y corre la suite completa después de cada archivo tocado (no esperes a terminar los 4 archivos para probar).

**Paso 1 — crear el helper compartido.** Nuevo archivo `backend/src/utils/tenant.ts`:
```ts
import { Request } from 'express';
import { ForbiddenError } from './errors';

/**
 * Retorna o filtro Prisma de escopo por empresa: `{}` para super_admin (acesso
 * a todas as empresas), ou `{ empresaId }` para os demais papéis. Uso:
 * `prisma.usuario.findMany({ where: { deletedAt: null, ...escopoEmpresa(req) } })`
 */
export function escopoEmpresa(req: Request): { empresaId?: string } {
  const isSuperAdmin = req.usuario!.tipo === 'super_admin';
  return isSuperAdmin ? {} : { empresaId: req.usuario!.empresaId! };
}

/**
 * Retorna o empresaId do usuário autenticado, lançando ForbiddenError se for
 * super_admin (sem empresa própria) — usado nos fluxos que exigem uma empresa
 * concreta (ex.: importação de Excel, criação de curso).
 */
export function getEmpresaId(req: Request): string {
  const empresaId = req.usuario!.empresaId;
  if (!empresaId) throw new ForbiddenError('Super admin não tem empresa associada.');
  return empresaId;
}
```

**Paso 2 — reemplazar cada ocurrencia de `getEmpresaId` local por el import compartido:**
- En `backend/src/controllers/excel.controller.ts`: eliminar la función local `getEmpresaId` (líneas 342-346) y agregar `import { getEmpresaId } from '../utils/tenant';` junto a los demás imports.
- En `backend/src/controllers/pedagogico.controller.ts`: mismo cambio (eliminar la función local, agregar el import).
- En `backend/src/controllers/professor.controller.ts`: mismo cambio.

**Paso 3 — reemplazar cada ocurrencia del patrón `isSuperAdmin ? {} : { empresaId }` por `escopoEmpresa(req)`:**

En `admin.controller.ts`, cada uno de los 7 sitios sigue el mismo patrón: hay una línea `const empresaId = req.usuario!.empresaId;` y otra `const isSuperAdmin = req.usuario!.tipo === 'super_admin';` seguidas de un uso de `...(isSuperAdmin ? {} : { empresaId })` (a veces con campos extra al lado, como `tipo: 'colaborador' as const` en `listarUsuarios`, línea 101). Para cada uno de esos 7 sitios:
1. Quitar las dos líneas `const empresaId = ...` y `const isSuperAdmin = ...` si ya no se usan para nada más en la función (revisar caso por caso — en algunas funciones `empresaId` se sigue necesitando para otra cosa además del filtro, ej. en `criarUsuario` línea 118 se usa para el `throw` de `ForbiddenError` si es super_admin sin empresa — en esos casos, dejar la variable y solo reemplazar el spread del filtro).
2. Reemplazar `...(isSuperAdmin ? {} : { empresaId })` por `...escopoEmpresa(req)` (y si había campos extra al lado como en `listarUsuarios`, mantenerlos: `...escopoEmpresa(req), tipo: 'colaborador' as const`).
3. Agregar `import { escopoEmpresa } from '../utils/tenant';` en la parte superior del archivo.

Repetir el mismo proceso en `excel.controller.ts` (2 sitios: `exportarExcelAdmin` línea 61, `exportarExcelEmpresa` línea 83) y en `empresa.controller.ts`/`ponto.controller.ts` donde aplique el mismo patrón exacto (revisar cada archivo con `grep -n "isSuperAdmin ? {} : { empresaId }"` para no dejar ninguno sin migrar).

**No toques** los sitios que usan un patrón DIFERENTE de scoping explícito con comparación manual (ej. `admin.controller.ts:426-428`, `listarConsentimentosUsuario`, que compara `alvo.empresaId !== admin.empresaId` con un `throw ForbiddenError` en vez de filtrar en el `where` — ese patrón es intencionalmente distinto porque necesita devolver 403 explícito, no 404 silencioso, y está fuera del alcance de este ticket).

**Validación después de CADA archivo tocado:** `cd backend && npx jest <nombre-relacionado>` (ej. `npx jest admin`, luego `npx jest excel`, etc.) antes de pasar al siguiente archivo. Al final: `cd backend && npm run build && npx jest` completo — 27/27 suites, 305/305 tests (el mismo número de antes; si cambió, algo se rompió).

**Criterio de aceptación:** una sola implementación de la regla de tenant-scoping, usada de forma idéntica en los 4 archivos; la suite de tests completa sigue en verde con el mismo conteo de tests que antes de este ticket (este ticket no debería requerir tests NUEVOS, es un refactor puro — si algún test empieza a fallar, es una regresión real a investigar, no un test desactualizado).

---

### TICKET 3.2 — Usar `utils/timezone.ts` en vez de `toLocaleString` hardcodeado

**Severidad:** MEDIO (ARCH-01) · **Esfuerzo:** M

**Contexto:** `admin.controller.ts` y `excel.controller.ts` hand-rollean "ahora en horario de Brasil" con el patrón `new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }))`, ignorando el `fusoHorario` configurable de cada empresa (`ConfiguracaoEmpresa.fusoHorario`, default `America/Sao_Paulo` pero configurable — el propio schema/utils soportan explícitamente otros husos como `America/Lima`). `ponto.controller.ts` ya usa correctamente `agoraEm(fuso)`/`toUTCNoon(...)` de `backend/src/utils/timezone.ts`, resolviendo el `fuso` real de la empresa vía la función local `fusoHorarioDaEmpresa(empresaId)` (definida en el mismo archivo, líneas 51-55).

**Sitios exactos a corregir en `admin.controller.ts`:**
- Línea 39 (`listarRelatorioGeral`): `const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));`
- Línea 272 (`obterRelatorioDetalhado`): mismo patrón.
- Línea 299 (`preencherDiasFaltantes`): mismo patrón (variable `nowBRT`).

**Sitios exactos a corregir en `excel.controller.ts`:**
- Línea 73 (`exportarExcelEmpresa`): mismo patrón (variable `nowBRT`).
- Línea 240 (`gerarExcel`): mismo patrón (variable `nowBRT`).
- Línea 23-24 (`fmtHora`): usa `t.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', ... })` — este caso es distinto (formatea una hora ya guardada, no calcula "ahora"), pero tiene el mismo problema de raíz: el huso está hardcodeado en vez de venir de la empresa.

**Paso 1 — cada función que hoy calcula "ahora" en BRT necesita el `empresaId` disponible y una forma de resolver su `fuso`.** La función `fusoHorarioDaEmpresa` ya existe en `ponto.controller.ts` (líneas 51-55) pero es privada a ese archivo. Muévela a un lugar compartido:

Crear/extender `backend/src/utils/timezone.ts` agregando (al final del archivo, después de `toUTCNoon`):
```ts
import prisma from './prisma';

/**
 * WU3 — fuso da empresa (ConfiguracaoEmpresa.fusoHorario) com fallback
 * America/Sao_Paulo; super_admin (sem empresa) usa o padrão.
 * Movido de ponto.controller.ts para ser reutilizável por outros controllers.
 */
export async function fusoHorarioDaEmpresa(empresaId: string | null | undefined): Promise<string> {
  if (!empresaId) return FUSO_PADRAO;
  const config = await prisma.configuracaoEmpresa.findUnique({ where: { empresaId } });
  return resolverFusoHorario(config?.fusoHorario);
}
```
**Nota:** revisar si `utils/prisma.ts` importar aquí crea un ciclo de imports (`prisma.ts` no debería depender de `timezone.ts`, así que debería ser seguro, pero confírmalo con `npx madge --circular backend/src` después de este cambio).

Luego, en `ponto.controller.ts`, eliminar la función local `fusoHorarioDaEmpresa` (líneas 51-55) y agregarla al import existente de `'../utils/timezone'` (línea 6-14) en vez de redefinirla.

**Paso 2 — en `admin.controller.ts` y `excel.controller.ts`, reemplazar cada sitio:**

Ejemplo para `admin.controller.ts:39` (`listarRelatorioGeral`) — antes:
```ts
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const m = mes ? parseInt(mes) - 1 : now.getMonth();
  const a = ano ? parseInt(ano) : now.getFullYear();
```
después:
```ts
  const fuso = await fusoHorarioDaEmpresa(empresaId);
  const now = agoraEm(fuso);
  const m = mes ? parseInt(mes) - 1 : now.getMonth();
  const a = ano ? parseInt(ano) : now.getFullYear();
```
(agregar `import { agoraEm, fusoHorarioDaEmpresa } from '../utils/timezone';` en la parte superior del archivo). Repetir el mismo reemplazo mecánico en los otros 3 sitios de `admin.controller.ts`/`excel.controller.ts` listados arriba — en cada uno, la variable `empresaId` ya existe en el scope de la función (verificar caso por caso; en `preencherDiasFaltantes` y `exportarExcelEmpresa`/`gerarExcel` confirmar que `empresaId`/`usuarioId` esté disponible antes de este punto de la función para poder resolver el fuso correcto — en `gerarExcel`, que recibe `usuarioId` como parámetro, puede hacer falta resolver primero el `empresaId` del usuario con una query, ya que hoy esa función no tiene el `empresaId` a mano).

**Paso 3 — `fmtHora`:** esta función no tiene acceso al `fuso` en su firma actual (solo recibe `t: string | Date | null`). Agregar un parámetro `fuso: string` con default `FUSO_PADRAO` para no romper otros call-sites de golpe, y pasar el `fuso` real en cada lugar donde se llama dentro de `excel.controller.ts` (ya resuelto en el paso 2 de cada función):
```ts
function fmtHora(t: string | Date | null, fuso: string = FUSO_PADRAO): string {
  if (!t) return '';
  if (t instanceof Date) {
    return t.toLocaleTimeString('pt-BR', { timeZone: fuso, hour: '2-digit', minute: '2-digit' });
  }
  return String(t).slice(0, 5);
}
```
(agregar `FUSO_PADRAO` al import de `'../utils/timezone'`).

**Frontend — mismo problema, 4 páginas:** `RelatorioDetalhadoPage.tsx` (líneas 56,64-66,65,83), `DashboardColaborador.tsx` (líneas 53,91,117,202), `EspelhoPage.tsx` (líneas 65,75), `ProfessorTurmaDetailPage.tsx` (línea 47) hardcodean el mismo patrón `toLocaleString('en-US',{timeZone:'America/Sao_Paulo'})`. Este ticket **solo cubre el backend** — el fix de frontend depende de que la API exponga el `fusoHorario` de la empresa al frontend (confirmar si `EmpresaConfigPage.tsx:382`/`SuperAdminEmpresaDetail.tsx:193` ya lo reciben del backend; si sí, extraer una función compartida `frontend/src/utils/timezone.ts` con la misma lógica de `Intl.DateTimeFormat` que usa el backend, y actualizar las 4 páginas para usarla con el `fusoHorario` real de la empresa en vez del literal hardcodeado). Trátalo como un ticket separado (3.2b) si el tiempo no alcanza en el mismo PR — no es bloqueante para el fix del backend.

**Tests a agregar:**
1. Crear una empresa de prueba con `ConfiguracaoEmpresa.fusoHorario = 'America/Lima'` (UTC-5, sin horario de verano). Llamar `GET /api/admin/relatorio/geral` cerca de la medianoche BRT/hora de Lima (o mockear `Date` si el test framework lo permite) y confirmar que el mes/año calculado coincide con la hora de Lima, no con la de São Paulo.
2. Regresión: una empresa SIN `ConfiguracaoEmpresa` (o con `fusoHorario` no seteado) sigue calculando todo en `America/Sao_Paulo` (comportamiento legado, default).

**Validación:** `cd backend && npx jest` completo.

**Criterio de aceptación:** el "hoy"/mes/año calculado en reportes admin y exports de Excel coincide con el huso horario real configurado por la empresa, no siempre con São Paulo.

---

### TICKET 3.3 — Eliminar la ruta muerta `GET /status` duplicada

**Severidad:** MEDIO (ARCH-02) · **Esfuerzo:** XS

**Archivo:** `backend/src/routes/stripe.routes.ts`.

**Contexto exacto:**
```ts
router.get('/status', ...adminComAssinatura, obterStatusAssinatura);   // línea 28
// ...
router.get('/status', autenticar, (req, res, next) => {                // líneas 33-38
  if (req.usuario!.tipo === 'super_admin') {
    return next();
  }
  return exigirAdmin(req, res, next);
}, exigirAssinaturaAtiva, obterStatusAssinatura);
```

**Problema:** Express despacha siempre a la PRIMERA definición que matchea método+ruta. La segunda (líneas 33-38) nunca se ejecuta para ningún caller, porque `adminComAssinatura` (línea 24: `[autenticar, exigirAdmin, exigirAssinaturaAtiva]`) ya permite `tipo === 'administrador' || 'super_admin'` (`exigirAdmin` en `middlewares/auth.ts:62-67` acepta ambos). El bypass de super_admin que la segunda definición intenta agregar ya está cubierto por `exigirAssinaturaAtiva` mismo (que en su propia línea 32 hace `if (req.usuario.tipo === 'super_admin') return next();`).

**Fix:** eliminar por completo las líneas 33-38 (la segunda definición de `GET /status`). Dejar solo la línea 28.

**Validación:** `cd backend && npm run build && npx jest stripe` (o el archivo de test que cubra este endpoint) — el comportamiento observable no debe cambiar (la ruta viva ya cubría todos los casos).

**Criterio de aceptación:** una sola definición de `GET /status` en el archivo; el endpoint sigue respondiendo igual para `administrador` y `super_admin`.

---

### TICKET 3.4 — Archivar documentación de despliegue obsoleta

**Severidad:** MEDIO (ARCH-04) · **Esfuerzo:** XS

**Contexto:** `DEPLOYMENT_GCP.md`/`DEPLOYMENT_UBUNTU.md` (raíz del repo, 15 jul) describen una vía de despliegue abandonada. El despliegue real y vigente es Netlify (frontend) + Render (backend), confirmado por `netlify.toml`/`render.yaml` (15-18 ago) y `frontend/.env.production` (`VITE_API_URL` apunta al host de Render).

**Pasos (elegir una opción, no ambas):**
- **Opción A (recomendada, más simple):** crear una carpeta `docs/archived/` y mover ambos archivos ahí con un encabezado agregado al inicio de cada uno: `> ⚠️ ARCHIVADO — este documento describe una vía de despliegue abandonada. El despliegue real vigente es Netlify (frontend) + Render (backend), ver netlify.toml y render.yaml en la raíz del repo.`
- **Opción B:** eliminarlos directamente con `git rm`, si el equipo confirma que no aportan valor histórico.

**Validación:** ninguna automatizada — es un cambio de documentación.

**Criterio de aceptación:** no queda ninguna documentación de despliegue activa que contradiga Netlify+Render.

---

## FASE 4 — Configuración / hardcoding

### TICKET 4.1 — CORS: depender solo de `CORS_ORIGINS`

**Severidad:** BAJO · **Esfuerzo:** XS

**Archivo:** `backend/src/server.ts`, líneas 28-36.

**Contexto:** el array `allowedOrigins` mezcla `CORS_ORIGINS` (env var) con 6 valores hardcodeados, incluyendo 2 dominios Netlify de producción (`https://educore360.netlify.app`, `https://bate-pontos-padrao.netlify.app`).

**Antes de tocar esto:** confirmar que `CORS_ORIGINS` en Render (variable real de producción) ya incluye estos 2 dominios Netlify. Si no los incluye, agrégalos ahí primero (fuera del código), para no romper CORS en producción al hacer este cambio.

**Fix:**
```ts
const allowedOrigins = Array.from(new Set(
  (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174,http://localhost:8082,http://127.0.0.1:8082,http://localhost:4173,http://127.0.0.1:4173')
    .split(',').map(s => s.trim()).filter(Boolean)
));
```
(los defaults de desarrollo local se mantienen como fallback cuando `CORS_ORIGINS` no está seteada, pero los dominios de producción ya no están hardcodeados — solo llegan vía env var).

**Validación:** prueba manual post-deploy en un entorno de staging, confirmando que el frontend en Netlify sigue pudiendo llamar a la API.

**Criterio de aceptación:** CORS 100% configurable por env var sin necesitar redeploy de código para cambiar los orígenes de producción.

---

### TICKET 4.2 — `TRIAL_PERIOD_DAYS` a variable de entorno

**Severidad:** BAJO · **Esfuerzo:** XS

**Archivo:** `backend/src/controllers/stripe.controller.ts` (líneas 77, 91, 149, 193 — buscar `TRIAL_PERIOD_DAYS` con `grep -n TRIAL_PERIOD_DAYS backend/src/controllers/stripe.controller.ts` para confirmar las líneas exactas al momento de implementar, ya que el número de línea puede haber cambiado con los tickets anteriores).

**Fix:** reemplazar la constante hardcodeada `const TRIAL_PERIOD_DAYS = 30;` (o donde esté definida) por:
```ts
const TRIAL_PERIOD_DAYS = parseInt(process.env.TRIAL_PERIOD_DAYS || '30', 10);
```
Y documentar la nueva variable opcional en `backend/.env.example`.

**Validación:** `cd backend && npx jest` (tests relacionados a checkout/trial deben seguir pasando con el default de 30).

**Criterio de aceptación:** cambiar la duración del trial ya no requiere redeploy de código.

---

### TICKET 4.3 — Email de contacto DPO/LGPD

**Severidad:** BAJO · **Esfuerzo:** XS · **Requiere decisión legal/negocio antes de implementar**

**Archivo:** `frontend/src/pages/ConsentimentosPage.tsx` (líneas 375, 378).

**Contexto:** `mailto:privacidade@batepontos.com.br` está marcado en un comentario de línea 380 como placeholder "aguardando definição legal/DPO".

**Este ticket queda BLOQUEADO hasta que el equipo confirme el email de contacto real del DPO.** No inventar un valor. Una vez confirmado, reemplazar el literal por una variable de entorno de frontend (`VITE_DPO_CONTACT_EMAIL`) consumida en ambos lugares, con el valor real configurado en Netlify.

---

### TICKET 4.4 — Forzar `SEED_ADMIN_PASSWORD` en producción

**Severidad:** BAJO/MEDIO (condicional) · **Esfuerzo:** XS

**Archivo:** `backend/prisma/seed.ts` (líneas 59-61, buscar `SEED_ADMIN_PASSWORD` para confirmar el número de línea exacto).

**Contexto:** `const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';` — el super_admin creado por el seed queda con una contraseña pública y documentada si se corre manualmente sin la variable seteada.

**Fix:** hacer que el script falle explícitamente en vez de usar el fallback, cuando corre contra un entorno que se identifica como producción:
```ts
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;
if (!ADMIN_PASSWORD && process.env.NODE_ENV === 'production') {
  throw new Error(
    'SEED_ADMIN_PASSWORD é obrigatória em produção — não é seguro usar a senha padrão pública documentada no repositório.'
  );
}
const adminPassword = ADMIN_PASSWORD || 'Admin@123'; // fallback só em dev/test
```
(ajustar el resto del archivo para usar `adminPassword` en vez de `ADMIN_PASSWORD` donde corresponda, o renombrar consistentemente — revisar el archivo completo antes de aplicar para no dejar una referencia a la constante vieja sin actualizar).

**Validación:** correr `NODE_ENV=production npx ts-node prisma/seed.ts` sin `SEED_ADMIN_PASSWORD` seteada en un entorno de prueba (nunca contra la DB real) → debe fallar con el mensaje de error, no crear el usuario.

**Criterio de aceptación:** el seed nunca puede crear un superadmin con la contraseña pública por defecto si `NODE_ENV=production`.

---

## FASE 5 — Mocks / integraciones

Sin tickets adicionales — el único hallazgo de esta categoría (contraseña por defecto del seed) ya está cubierto por el ticket 4.4.

---

## FASE 6 — Testing

### TICKET 6.1 — Cobertura de tests para `stripe.controller.ts`

**Severidad:** informativo (gap de cobertura) · **Esfuerzo:** M

**Contexto:** no se encontró ningún archivo de test dedicado a `stripe.controller.ts` (checkout, portal, cancel, webhook) en `backend/src/__tests__/`.

**Pasos:**
1. Confirmar primero que realmente no existe cobertura (buscar con `grep -rl "stripe.controller\|criarCheckoutSession\|stripeWebhook" backend/src/__tests__`).
2. Si no existe, crear `backend/src/__tests__/stripe-controller.test.ts` siguiendo el mismo patrón de mocking de Prisma ya usado en otros archivos de test del proyecto (`jest.mock('../utils/prisma', ...)`), y mockeando el SDK de `stripe` (no llamar a la API real de Stripe en tests).
3. Cobertura mínima: creación de checkout session (empresa sin suscripción previa), creación de portal session, cancelación de suscripción, y el webhook con firma válida/inválida (usando `stripe.webhooks.constructEvent` real con una clave de test conocida, o mockeado).

**Validación:** `cd backend && npx jest stripe` — nueva suite en verde.

**Criterio de aceptación:** el flujo de pagos tiene cobertura de test automatizada.

---

### TICKET 6.2 — Tests de regresión para cada fix de Fases 1-2

Ya especificados dentro de cada ticket individual de las Fases 1 y 2 (secciones "Tests a agregar" de los tickets 1.1, 1.3, 1.4, 1.5, 2.1, 2.3). No hace falta un ticket separado — asegúrate de que ninguno de esos tests quedó pendiente antes de dar por cerrada cada fase.

---

## FASE 7 — Frontend / accesibilidad

### TICKET 7.1 — `Modal` compartido: Escape, focus-trap, retorno de foco

**Severidad:** MEDIO (A11Y-01) · **Esfuerzo:** M

**Archivo:** `frontend/src/components/ui.tsx`, componente `Modal` (líneas 264-289).

**Nota:** este archivo no se leyó línea por línea durante la fase de auditoría (el hallazgo viene del subagente de accesibilidad); antes de implementar, leer el componente completo para confirmar su estructura exacta (props, JSX) y no asumir nombres de props que no existan.

**Requisitos del fix:**
1. Cerrar con tecla `Escape` (agregar un `useEffect` con `document.addEventListener('keydown', ...)` que llame a la prop `onClose` cuando `e.key === 'Escape'`, limpiando el listener en el cleanup).
2. Focus-trap: al abrir, mover el foco al primer elemento enfocable dentro del modal; al presionar `Tab` en el último elemento enfocable, volver al primero (y viceversa con `Shift+Tab`). Puede implementarse a mano (query de `[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])` dentro del contenedor del modal) o, si el proyecto ya tiene o puede agregar una dependencia ligera para esto, evaluarlo con el equipo — no agregar una dependencia nueva sin confirmar primero si ya existe algo utilizable en `node_modules` (revisar `package.json` de frontend).
3. Retorno de foco: guardar una referencia (`document.activeElement`) antes de abrir el modal, y devolver el foco a ese elemento al cerrarlo.
4. Bloquear el scroll del body mientras el modal está abierto (agregar `overflow: hidden` al `<body>` al montar, quitarlo al desmontar) — el propio `AppShell.tsx` (líneas 186-189) ya tiene este patrón implementado para el drawer móvil; puedes replicarlo.
5. Agregar `overscroll-behavior: contain` al contenedor `fixed inset-0` del overlay.

**Impacto:** este componente se usa en la mayoría de formularios de gestión de la app (`UsuarioForm.tsx`, modales de `GestaoUsuariosPage.tsx`, `CursosPage.tsx`, etc.) — un solo cambio bien probado arregla la accesibilidad de todos ellos a la vez. Por eso mismo, probar manualmente (o con Playwright si el skill `playwright-cli` está disponible en la sesión de implementación) al menos 3 modales distintos después del cambio, no solo uno.

**Validación:** prueba manual con teclado (Tab, Shift+Tab, Escape) en al menos 3 modales distintos de la app.

**Criterio de aceptación:** todos los modales de la app cierran con Escape, atrapan el foco mientras están abiertos, y devuelven el foco al elemento que los abrió.

---

### TICKET 7.2 — `aria-live` en toasts de confirmación

**Severidad:** MEDIO (A11Y-03) · **Esfuerzo:** S

**Prioridad:** `frontend/src/pages/DashboardColaborador.tsx` (líneas 123-131) — el toast de confirmación de marcación de ponto es la función principal de esa página y hoy no se anuncia a lectores de pantalla.

**Fix:** en el contenedor del toast (revisar la implementación exacta antes de tocar — puede ser un componente compartido o inline por página), agregar `role="status"` y `aria-live="polite"`. Ejemplo de referencia que ya lo hace bien en este mismo repo: `frontend/src/pages/ConsentimentosPage.tsx` (líneas 356-361) — copiar el mismo patrón.

**Si existe un componente de toast compartido** (revisar `frontend/src/components/ui.tsx` u otro archivo de componentes base), arreglarlo ahí una sola vez en vez de por página.

**Validación:** prueba manual con un lector de pantalla (NVDA/VoiceOver) confirmando que el mensaje se anuncia al completarse la acción.

**Criterio de aceptación:** el usuario recibe confirmación audible/anunciada de que su marcación de ponto se registró.

---

### TICKET 7.3 — Teclado en tarjetas clicables y zona de subida de logo

**Severidad:** MEDIO (A11Y-02, A11Y-04) · **Esfuerzo:** S

**Archivos:**
- `frontend/src/pages/CursosPage.tsx` (líneas ~71-75)
- `frontend/src/pages/SuperAdminDashboard.tsx` (líneas ~74-78)
- `frontend/src/pages/ProfessorTurmasPage.tsx` (líneas ~80-84)
- `frontend/src/pages/EmpresaConfigPage.tsx` (líneas ~239-255, zona de logo)

**Fix para las 3 tarjetas (`Card` con `onClick` de navegación):** agregar `role="button"`, `tabIndex={0}`, y un `onKeyDown` que dispare la misma navegación en `Enter`/`Space`:
```tsx
<Card
  onClick={() => navigate(...)}
  role="button"
  tabIndex={0}
  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(...); } }}
  ...
>
```
(ajustar `navigate(...)` al valor real usado en cada archivo — leer el `onClick` actual de cada tarjeta antes de escribir el `onKeyDown` para que llame exactamente la misma función/argumentos).

**Fix para la zona de logo (`EmpresaConfigPage.tsx`):** el `<input type="file" className="hidden">` interno no es alcanzable con Tab. Opción más simple: envolver visualmente el mismo comportamiento en un `<button type="button">` que dispare `inputRef.current?.click()` al hacer click o `Enter`/`Space`, en vez de depender de un `<div>` con drag-and-drop como único punto de entrada. Mantener el drag-and-drop existente para mouse, pero asegurar que el `<button>` (o el `<div>` con `role="button"`+`tabIndex`+`onKeyDown` equivalente al patrón de arriba) sea el punto de entrada accesible por teclado.

**Validación:** prueba manual navegando cada uno de los 4 componentes solo con teclado (sin mouse).

**Criterio de aceptación:** las 3 tarjetas y la zona de subida de logo son completamente operables sin mouse.

---

### TICKET 7.4 — Labels asociados con `htmlFor`/`id`

**Severidad:** MEDIO (A11Y-05) · **Esfuerzo:** S

**Archivos:** `frontend/src/components/UsuarioForm.tsx`, `frontend/src/pages/GestaoUsuariosPage.tsx`, `frontend/src/pages/CursosPage.tsx`, `frontend/src/pages/EmpresaConfigPage.tsx`, `frontend/src/pages/TrocaSenhaPage.tsx`.

**Patrón del problema:** un `<label>` está como hermano del `<input>`/`<select>` dentro del mismo `<div>`, sin `htmlFor`/`id` que los conecte programáticamente (el `<label>` no envuelve el control ni referencia su `id`).

**Fix (repetir en cada campo de cada archivo listado):** agregar un `id` único al control, y `htmlFor={ese mismo id}` al `<label>` correspondiente. Si el proyecto usa una clase compartida `labelCls` como se documentó en la auditoría, el fix es puramente de atributos (`htmlFor`/`id`), no de estructura ni de estilos — no cambiar el JSX más allá de agregar estos dos atributos por campo.

**Excepción ya correcta, usar como referencia:** `frontend/src/pages/SolicitarAssinaturaPage.tsx` ya implementa `htmlFor`/`id` correctamente — copiar ese patrón exacto en los archivos listados arriba.

**Validación:** prueba manual con lector de pantalla, confirmando que el label se anuncia al enfocar cada control.

**Criterio de aceptación:** todo `<label>` en los 5 archivos listados está programáticamente asociado a su control.

---

### TICKET 7.5 — QA visual completo contra staging

**Severidad:** — · **Esfuerzo:** M · **Depende de:** un entorno de staging con base de datos de prueba (nunca producción)

**Contexto:** esta auditoría no pudo levantar la app en vivo porque `backend/.env` apunta a una instancia Neon real, y no era seguro conectarse a ella desde una sesión de auditoría automatizada.

**Pasos:** una vez exista un entorno de staging separado (base de datos de prueba, no la de producción):
1. Levantar `backend` y `frontend` apuntando a esa base de datos de staging.
2. Ejecutar un pase de QA visual con el skill `playwright-cli` (si está disponible) o manualmente: navegación de rutas principales, formularios (Onboarding de empresa, gestión de usuarios/cursos/turmas), modales (verificar los fixes del ticket 7.1), responsive desktop/tablet/mobile.
3. Confirmar con teclado y, si es posible, un lector de pantalla real, los hallazgos marcados "REQUIERE VALIDACIÓN MANUAL" en `AUDIT_REPORT.md` sección Q (contraste de color con `palette.ts`, orden de foco real en los modales ya arreglados, etc.).

**Criterio de aceptación:** checklist de la sección 13 del encargo de auditoría original, completado con evidencia (capturas de pantalla) contra staging.

---

## FASE 8 — Deuda técnica restante

### TICKET 8.1 — Evaluar eliminación de `xlsx` (frontend)

**Severidad:** BAJO (resuelve DEP-01) · **Esfuerzo:** XS

**Contexto:** `frontend/package.json` declara `xlsx@0.18.5` (vulnerabilidad conocida sin fix disponible en npm), pero no se encontró ningún `import ... from 'xlsx'` en `frontend/src` — el parsing real de Excel ocurre en el backend vía `exceljs`.

**Pasos:**
1. Confirmar con `grep -rn "from 'xlsx'\|require('xlsx')\|from \"xlsx\"" frontend/src` que efectivamente no hay ningún uso (ni siquiera dinámico) — si aparece algún resultado, este ticket no aplica, reportarlo y detenerse.
2. Si no hay ningún uso: `cd frontend && npm uninstall xlsx`.
3. `cd frontend && npm run build` — debe seguir compilando sin errores (si algo depende transitivamente de `xlsx` de forma no evidente, el build fallaría aquí).

**Validación:** `cd frontend && npm run build && npm run lint` — ambos en verde; `npm audit` ya no reporta la vulnerabilidad de `xlsx`.

**Criterio de aceptación:** sin la dependencia sin uso ni su vulnerabilidad asociada.

---

### TICKET 8.2 — `exceljs`: downgrade o aceptación documentada del riesgo

**Severidad:** ALTO (DEP-02) · **Esfuerzo:** S-M · **Depende de:** ticket 2.3 (el `fileFilter` ya reduce la superficie de ataque real)

**Contexto:** `npm audit` marca `exceljs@4.4.0` en rango vulnerable; el fix disponible implica un downgrade a `3.4.0` (`isSemVerMajor: true`, cambio incompatible).

**Pasos:**
1. Leer el detalle exacto de la vulnerabilidad: `cd backend && npm audit --json | grep -A 20 exceljs` (o el comando equivalente para ver el detalle completo).
2. Evaluar si la vulnerabilidad específica es explotable en el contexto real de uso de este proyecto (archivos `.xlsx` subidos solo por administradores autenticados de la propia empresa, ya con `fileFilter` del ticket 2.3 aplicado) — si el vector de ataque requiere un archivo malicioso y ahora hay `fileFilter` + autenticación + scoping de tenant, el riesgo residual puede ser aceptable.
3. **Si el equipo decide NO hacer el downgrade:** documentar la decisión y el riesgo aceptado en un comentario en `backend/package.json` (o en `SECURITY.md` si existe) cerca de la dependencia, y en la sección de riesgos residuales de `AUDIT_REPORT.md`.
4. **Si el equipo decide SÍ hacer el downgrade:** `cd backend && npm install exceljs@3.4.0`, correr toda la suite de tests relacionada a Excel (`npx jest excel`), y revisar el CHANGELOG de exceljs entre 3.4.0 y 4.4.0 para confirmar que ninguna API usada en `excel.controller.ts`/`utils/excelImport.ts` cambió de forma incompatible.

**Validación:** `cd backend && npm run build && npx jest excel` — sin errores, si se optó por el downgrade.

**Criterio de aceptación:** o bien la vulnerabilidad está resuelta, o bien el riesgo residual está documentado explícitamente con la justificación de por qué se acepta.

---

### TICKET 8.3 — Eliminar dependencias sin uso restantes

**Severidad:** BAJO · **Esfuerzo:** XS

**Pasos:** mismo procedimiento del ticket 8.1, aplicado a:
- `serverless-http` (`backend/package.json`) — confirmar con `grep -rn "serverless-http" backend/src` (0 resultados esperados) antes de `npm uninstall`.
- `@stripe/react-stripe-js` (`frontend/package.json`) — confirmar con `grep -rn "react-stripe-js" frontend/src` (0 resultados esperados; el proyecto usa `@stripe/stripe-js` con `loadStripe`, no los componentes React) antes de `npm uninstall`.

**Validación:** build y lint de ambos proyectos en verde después de cada eliminación.

**Criterio de aceptación:** `package.json` de ambos proyectos sin dependencias declaradas que no se usan en el código fuente propio.

---

### TICKET 8.4 — N+1 query en `listarEmpresas` (superadmin)

**Severidad:** MEDIO (COD-04) · **Esfuerzo:** S

**Archivo:** `backend/src/controllers/superadmin.controller.ts`, función `listarEmpresas` (líneas ~52-96 — confirmar el rango exacto al leer el archivo completo antes de implementar, ya que no fue releído verbatim durante la elaboración de este plan).

**Contexto (según el hallazgo de auditoría, a verificar contra el código real antes de tocar):** la función mapea cada empresa a dos llamadas `prisma.usuario.count()` ejecutadas vía `Promise.all` por empresa, resultando en `1 + 2N` queries para listar N empresas.

**Fix esperado:** reemplazar las N×2 llamadas a `count()` por una sola consulta agregada, por ejemplo:
```ts
const conteos = await prisma.usuario.groupBy({
  by: ['empresaId', 'tipo'],
  where: { empresaId: { in: empresas.map(e => e.id) }, deletedAt: null },
  _count: true,
});
```
y luego construir un mapa `empresaId → { colaboradores, admins }` en memoria a partir de `conteos`, en vez de una query por empresa. **Leer la función completa primero** para entender exactamente qué dos conteos calcula hoy (probablemente colaboradores activos y administradores) y replicar la misma semántica con el `groupBy`.

**Tests a agregar:** un test que liste ≥3 empresas con distinta cantidad de usuarios/tipos, y confirme que los conteos devueltos por el endpoint coinciden exactamente con los que devolvía la implementación anterior (test de regresión de comportamiento, no solo de performance).

**Validación:** `cd backend && npx jest superadmin` (o el archivo de test correspondiente).

**Criterio de aceptación:** el endpoint hace un número constante de queries independiente de cuántas empresas existan, con los mismos resultados que antes.

---

### TICKET 8.5 — Deduplicar filtros financieros y eliminar código muerto

**Severidad:** MEDIO/BAJO (COD-05, COD-06, ARCH-05) · **Esfuerzo:** S

**Parte A — filtros financieros duplicados:** `superadmin.controller.ts`, funciones `listarEmpresasFinanceiro` y `exportarRelatorioFinanceiro` (~líneas 390-472 y 552-616 — confirmar rango exacto leyendo el archivo). Extraer la construcción de `assinaturaWhere`/`andClauses` (status, rango de fechas de trial/período, cláusula OR de búsqueda) a una función compartida, ej. `construirFiltroFinanceiro(query)` en el mismo archivo o en `utils/`, y hacer que ambas funciones la llamen en vez de duplicar la lógica.

**Parte B — código muerto:**
1. `backend/src/controllers/excel.controller.ts`, función `preencherEspelhoWorksheet` (líneas 176-235): confirmar con `grep -rn "preencherEspelhoWorksheet" backend/src` que efectivamente no tiene ningún caller, y eliminarla.
2. `frontend/src/pages/SolicitarAssinaturaPage.tsx.fixed`: confirmar que no está importado en ningún lado (`grep -rn "SolicitarAssinaturaPage.tsx.fixed\|SolicitarAssinaturaPage\.fixed" frontend/src` — un archivo `.fixed` no es un módulo válido para el bundler, así que no debería tener ningún import real) y eliminarlo con `git rm`.

**Validación:** `cd backend && npm run build && npx jest` y `cd frontend && npm run build && npm run lint` — ambos en verde después de los 3 cambios.

**Criterio de aceptación:** sin duplicación de lógica financiera entre listado y exportación; sin funciones ni archivos muertos.

---

## Plantilla para actualizar AUDIT_REPORT.md al finalizar

Al terminar todas las fases (o las que se hayan aprobado), agregar al final de `AUDIT_REPORT.md` una sección `# REMEDIATION STATUS` con esta tabla, una fila por ticket de este plan:

| ID | Estado | Evidencia de corrección | Tests | Validación |
|---|---|---|---|---|
| 0.1 | ... | ... | — | ... |
| 0.2 | ... | ... | — | ... |
| 1.1 | ... | commit `<hash>`, archivo:línea del fix | `auth-routes.test.ts` casos 1-4 | `npx jest auth` OK |
| ... | ... | ... | ... | ... |

Estados permitidos: `RESUELTO` / `PARCIALMENTE RESUELTO` / `NO RESUELTO` / `NO APLICA`. No marcar `RESUELTO` sin evidencia verificable (commit real + test real + comando de validación corrido con resultado observado, no asumido).
