# AUDIT_REPORT.md — BatePontosPadrao

**Fecha de auditoría:** 2026-09-01
**Modo:** AUDIT MODE — READ ONLY (ninguna modificación de código, configuración, dependencias ni base de datos)
**Metodología:** inventario directo + 9 subagentes de auditoría independientes (arquitectura, hardcoding/mocks, dependencias, 3 ángulos de calidad de código, seguridad, accesibilidad) + 1 verificación adversarial adicional sobre el hallazgo más grave + 1 revisión adversarial final de todo el informe (sustituto de `codex-review`, ver sección D)

---

## A. Resumen ejecutivo

Esta base de código está notablemente mejor cuidada que la auditada previamente en este mismo ciclo (DiretorioPeruano): tiene rate-limiting real, Helmet, 27/27 suites de test pasando (305 tests), un build de frontend que efectivamente corre `tsc` (type-check real), y un aislamiento multi-tenant (`empresaId`) aplicado correctamente en la inmensa mayoría de los endpoints. Aun así, la auditoría encontró **1 hallazgo CRÍTICO** (secretos JWT reales y activos commiteados en git en dos scripts sueltos de la raíz del repo) y **6 hallazgos ALTOS**, entre ellos un endpoint de reset de contraseña sin control de tenant (IDOR cross-tenant) y un paywall de suscripción que solo existe en el frontend — cualquier cliente que llame la API directamente evade el bloqueo por falta de pago. También se detectó una condición de carrera real en el registro de marcaciones de punto (pérdida silenciosa de un evento) y una dependencia (`xlsx`) con una vulnerabilidad conocida sin parche disponible.

Ningún hallazgo requiere una reescritura. La prioridad inmediata, independiente del resto de la remediación, es **rotar los secretos JWT expuestos ya** (sección W, FASE 0).

## B. Stack detectado (evidencia: `package.json` ×3, `render.yaml`, `netlify.toml`, `backend/prisma/schema.prisma`)

| Capa | Tecnología | Evidencia |
|---|---|---|
| Frontend | React 19 + Vite 8 + TypeScript, Tailwind CSS 4, react-hook-form + zod, react-router-dom 7 | `frontend/package.json` |
| Backend | Express 4 + TypeScript, arquitectura monolítica (no serverless) | `backend/package.json`, `backend/src/server.ts` |
| Base de datos | PostgreSQL (Neon) vía Prisma 5.22.0 | `backend/prisma/schema.prisma` |
| Auth | JWT propio (access + refresh) con tabla `Sessao`, bcrypt | `backend/src/controllers/auth.controller.ts` |
| Pagos | Stripe (suscripciones mensuales/anuales) | `backend/package.json`, `backend/src/controllers/stripe.controller.ts` |
| Multi-tenancy | `empresaId` en modelos + roles `usuario`/`administrador`/`super_admin` | `backend/prisma/schema.prisma`, `backend/src/middlewares/auth.ts` |
| Import/Export | ExcelJS (backend), xlsx (frontend, declarado pero sin uso confirmado) | `backend/package.json`, `frontend/package.json` |
| Tests | Jest (backend, 27 archivos/305 tests); sin tests automatizados en frontend | `backend/src/__tests__/` |
| Infra | Sin Docker, sin CI/CD (`.github/workflows` ausente) | confirmado por ausencia |
| Despliegue real | Netlify (frontend) + Render (backend) — ver hallazgo ARCH-04 | `netlify.toml`, `render.yaml`, `frontend/.env.production` |

## C. Estado de Git inicial

- Rama: `main`, sincronizada con `origin/main`.
- HEAD: `4cc567fa15164a5f65ac2a32bd32d4a34bbb1310` ("fix(branding): rename portal to educore360", 2026-08-24).
- Working tree: 1 archivo modificado (`frontend/dist/index.html`, artefacto de build) + 3 archivos nuevos no trackeados (`docs/cookie-policy-draft.md`, `docs/privacy-policy-draft.md`, `docs/terms-of-service-draft.md`) — trabajo en progreso del usuario, no tocado.
- Remoto `origin`: contiene el mismo GitHub Personal Access Token en texto plano ya visto en la auditoría previa de este ciclo (mismo token, otro repo de la misma organización) — exposición **local a este checkout**, no compartida en el historial de git (ver SEC-02, matiz importante detectado en la revisión adversarial).

## D. Skills verificadas

| Capacidad pedida | Skill instalado real | Estado | Notas |
|---|---|---|---|
| `architecture-review` | `architecture-review` (instalado en la sesión anterior) | **DISPONIBLE, PERO CON DESAJUSTE DE ALCANCE** | Al leer su `SKILL.md`, este skill está diseñado para decidir si pivotar de stack tecnológico ANTE una nueva funcionalidad mayor ("Deep architecture review before major features... Ask the user about usage patterns... Do not propose solutions yet"), no para auditar la arquitectura existente en busca de problemas. No hay ninguna funcionalidad nueva en discusión en este encargo, así que invocarlo tal cual habría requerido inventar un requisito ficticio. Se usó en su lugar un subagente dedicado, grounded explícitamente en las guías estáticas de arquitectura (`architecture-review-guide.md`, `code-quality-universal.md`) del skill `code-review-skill` — que sí aplican a una auditoría de estado actual. |
| `code-review-skill` | `code-review-skill` (instalado en la sesión anterior) | **DISPONIBLE — usado como material de referencia** | No es un orquestador automático (es una guía de metodología + referencias por lenguaje/tema), así que se usó tal como está pensado: se pasó como material de fundamento a los subagentes de arquitectura y calidad de código, citando sus reglas concretas (ver hallazgos con referencia a "architecture-review-guide.md"/"code-quality-universal.md" en la sección K). |
| `security-review` | `security-review` | **DISPONIBLE — adaptado y ejecutado** | Este skill está diseñado para revisar el diff de una PR ("Focus ONLY on security implications newly added by this PR"), pero este repo no tiene diff real (al día con `origin/main`, solo cambios no relacionados con seguridad). Se adaptó su propio procedimiento de 3 pasos (identificar → verificar falsos positivos en paralelo → filtrar confianza&lt;8) tratando todo `backend/src` como alcance, siguiendo exactamente sus categorías, exclusiones y precedentes. |
| `code-review` | `code-review` | **DISPONIBLE — ejecutado** | Igual que en la auditoría anterior: se adaptó su procedimiento de 8 ángulos (sin el ángulo B "removed-behavior", que no aplica sin diff) a una auditoría de estado completo, y se cerró con `ReportFindings` (10 hallazgos, ver sección L). |
| `web-design-guidelines` | `web-design-guidelines` | **DISPONIBLE — ejecutado (revisión estática)** | Igual que la vez anterior, no se pudo levantar la app en vivo (ver sección P), así que se aplicó como revisión de código JSX/TSX contra las guías reales obtenidas por `WebFetch`. |
| `codex-review` | — | **NO DISPONIBLE** | Sigue sin existir ningún skill/agente con ese nombre exacto en este entorno. Sustituido por un subagente adversarial independiente (ver siguiente subsección). |

### Resultado de la segunda revisión independiente (sustituto de codex-review)

Se re-verificaron 8 hallazgos de la muestra (incluyendo el único CRÍTICO y los 5 ALTOS de mayor impacto) contra el código real. **Las 8 se confirmaron factualmente**, con 3 precisiones cosméticas (conteo exacto de caracteres del secreto, ubicación exacta del archivo, atribución exacta del mecanismo de bypass en una ruta muerta de Stripe) que no cambian ninguna conclusión. La revisión aportó además 3 hallazgos genuinamente omitidos por el análisis original, ya incorporados a este informe:

1. **CORS con regex de Cloudflare Tunnel + `credentials:true`** (nuevo, SEC-06) — mismo patrón que se advirtió podía existir "en otro proyecto" y que de hecho también está presente aquí.
2. **Subida de Excel sin `fileFilter`** (nuevo, SEC-07) — riesgo de DoS por "zip bomb", no de RCE.
3. **Falta de rate-limiting específico en el endpoint de reset de contraseña** — agrava la explotabilidad práctica del hallazgo SEC-03 (IDOR), aunque no cambia su severidad base.

También se confirmó, como hallazgo positivo adicional, que la idempotencia del webhook de Stripe es sólida en la práctica (respaldada por una constraint `@unique` en base de datos, pese a un patrón check-then-act en el código de aplicación) — se documenta en la sección J como INFORMATIVO, no como riesgo.

## E. Skills instaladas (relevantes)

`architecture-review`, `code-review-skill`, `code-review`, `security-review`, `web-design-guidelines`, `playwright-cli` (no usado en esta ejecución por la restricción de datos de la sección P).

## F. Capacidades no disponibles

- `codex-review` — sin skill/agente equivalente instalado; sustituido por subagente adversarial (sección D).

## G. Comandos ejecutados

| Comando | Directorio | Resultado |
|---|---|---|
| `git status`, `git log`, `git remote -v`, `git ls-files` | raíz | ver secciones C, J, M |
| `npm run build` (`prisma generate && tsc`) | `backend/` | ✅ exit 0 |
| `npx jest --silent=false` | `backend/` | ✅ 27/27 suites, 305/305 tests |
| `npm run lint` (eslint) | `frontend/` | ✅ exit 0 |
| `npm run build` (`tsc -b && vite build`) | `frontend/` | ✅ exit 0, type-check real incluido |
| `npm audit` / `npm audit --omit=dev` | raíz, `backend/`, `frontend/` | ver sección O |
| Verificación de host de `DATABASE_URL` | `backend/.env` | Neon cloud (no localhost) → se decidió **no** levantar la app (ver sección P) |
| `npm test` (`vitest`/similar) en un cuarto subproyecto | N/A | no aplica — este proyecto no tiene un worker/subproyecto adicional como el auditado antes |

## H. Resultado de build/lint/type-check/tests

- **Backend build:** ✅ exitoso (`prisma generate` + `tsc`, sin errores de tipos).
- **Backend tests:** ✅ 27/27 suites, 305/305 tests, ~49s.
- **Frontend lint:** ✅ exit 0.
- **Frontend build:** ✅ exitoso — a diferencia de otros proyectos auditados en este ciclo, `tsc -b` se ejecuta realmente antes de `vite build`, por lo que el build sí actúa como type-check real del frontend.
- **Frontend tests:** no existen tests automatizados de frontend en el repo (confirmado por ausencia de `__tests__`/`.test.tsx` bajo `frontend/src`).

## I. Hallazgos consolidados

Total: **1 CRÍTICO, 6 ALTO, 11 MEDIO, 9 BAJO, ~9 INFORMATIVO**.

## J. Seguridad

| ID | Título | Criticidad | Archivo:línea |
|---|---|---|---|
| SEC-01 | `create_render_service.cjs` y `create_render_service.js` (raíz del repo, mismo commit `081a281`) contienen `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET` reales en texto plano (64 caracteres hex) — confirmado que son los **mismos valores actualmente activos** en `backend/.env` — más hostname/usuario de la base de datos Neon | **CRÍTICO** | `create_render_service.cjs:19-21`, `create_render_service.js:19-21` |
| SEC-02 | GitHub PAT en texto plano en `.git/config` (remoto `origin`) — exposición **local a este checkout**, no compartida en el historial de git (a diferencia de SEC-01) | ALTO | `.git/config` |
| SEC-03 | `resetarSenha` sin filtro de `empresaId` — IDOR cross-tenant de reset de contraseña, incluso contra cuentas `administrador`/`super_admin`. Mitigado por IDs `uuid()` no adivinables; agravado por la falta de rate-limiting específico en este endpoint (solo el limiter genérico de `/api`, 200 req/15min) | ALTO (confirmado dos veces, degradado de una hipótesis CRÍTICO inicial) | `backend/src/controllers/auth.controller.ts:245-266`, ruta en `backend/src/routes/auth.routes.ts:13` |
| SEC-04 | `exigirAssinaturaAtiva` (paywall de suscripción) solo se aplica en `stripe.routes.ts`; importado sin usar en `server.ts`; nunca montado en `admin/ponto/professor/empresa.routes.ts` — el bloqueo por suscripción vencida solo existe en el frontend | ALTO | `backend/src/middlewares/assinatura.ts:19-23,55-63`, `backend/src/server.ts` (import muerto) |
| SEC-05 | Refresh token JWT sin rotación ni invalidación al usarse, sin detección de reuso — mitigado por sesión absoluta de 10 minutos | ALTO | `backend/src/controllers/auth.controller.ts:154-199`, `backend/src/middlewares/auth.ts:6` (`SESSAO_MAX_MS`) |
| SEC-06 | CORS: allowlist de regex acepta cualquier subdominio de `trycloudflare.com`/`cloudflareaccess.com` (túneles anónimos autoservicio) combinado con `credentials:true`. Mitigante real: la app usa `Authorization: Bearer` vía `localStorage`, no cookies (`withCredentials` no se usa en el cliente axios) | MEDIO | `backend/src/server.ts` (~líneas 38-55, allowlist de regex) |
| SEC-07 | Subida de Excel (`multer`) sin `fileFilter` — no valida mimetype/extensión antes de pasar el buffer a `ExcelJS.load()`; riesgo de DoS tipo "zip bomb" (límite de 10MB aplica solo a la entrada, no a la salida descomprimida), no de RCE | MEDIO | `backend/src/routes/admin.routes.ts:49`, `backend/src/controllers/excel.controller.ts:349-357` |
| SEC-08 | `backend/init_db.js`: contraseña real hardcodeada (`localhost`, bajo impacto) y referencias a archivos SQL inexistentes — script legado roto, no wireado a ningún build/deploy activo | BAJO | `backend/init_db.js:6` |
| SEC-09 | `solicitarAssinatura` (self-signup público): asigna contraseña temporal fija `'TempPass123!'` a toda cuenta admin creada por este flujo; mitigado por `trocarSenha: true` forzando cambio, pero existe ventana de uso mientras el email es conocido | BAJO | `backend/src/controllers/stripe.controller.ts:161` |

**Hallazgos positivos (INFORMATIVO):** sin SQL/NoSQL injection (cero `$queryRaw`/`$executeRawUnsafe` en todo el código); verificación de firma del webhook de Stripe correcta (raw body + `constructEvent`); **idempotencia del webhook sólida en la práctica** pese a un patrón check-then-act en el código de aplicación, porque está respaldada por una constraint `stripeEventId @unique` en la base de datos — un evento duplicado que gana la carrera del `create()` simplemente falla por violación de constraint antes de aplicar el efecto de negocio dos veces (verificado independientemente); rate-limiting real y correctamente aplicado en `/api/auth/login` (10 intentos/15min, respeta `cf-connecting-ip`); ningún endpoint permite auto-escalar el propio rol; sin bypass de auth/rol basado en `NODE_ENV` en ningún middleware; Prisma 5.22.0 no está deprecado según el registro npm (solo desactualizado 2 versiones mayores).

## K. Arquitectura

| ID | Título | Criticidad | Archivo:línea |
|---|---|---|---|
| ARCH-01 | Timezone hardcodeado a `America/Sao_Paulo` en ≥5 sitios del backend (`admin.controller.ts`, `excel.controller.ts`) y 4 páginas del frontend, evadiendo el propio módulo `utils/timezone.ts` (que sí honra el `fusoHorario` configurable por empresa, correctamente usado por `ponto.controller.ts`) | MEDIO (bug real de corrección de datos cross-tenant para empresas configuradas fuera de BRT) | `backend/src/controllers/admin.controller.ts:39,272,299`, `excel.controller.ts:73,240`, 4 páginas de `frontend/src/pages/` |
| ARCH-02 | Ruta duplicada e inalcanzable `GET /status` en `stripe.routes.ts` — la segunda definición nunca se ejecuta (Express despacha a la primera) | MEDIO | `backend/src/routes/stripe.routes.ts` (dos registros de `/status`) |
| ARCH-03 | Sin capa de servicios/repositorio: 12 controladores acceden a Prisma directamente; 2 archivos (`pedagogico.controller.ts` 747 líneas, `superadmin.controller.ts` 837 líneas) mezclan CRUD de 4-5 entidades distintas cada uno | MEDIO | `backend/src/services/` (solo `consent.service.ts`), `backend/src/controllers/pedagogico.controller.ts`, `superadmin.controller.ts` |
| ARCH-04 | Documentación de despliegue obsoleta y contradictoria: `DEPLOYMENT_GCP.md`/`DEPLOYMENT_UBUNTU.md` (15 jul) describen una vía abandonada; el despliegue real y vigente es Netlify+Render (`netlify.toml`/`render.yaml`, 15-18 ago, coincide con `VITE_API_URL` de producción) | MEDIO | `DEPLOYMENT_GCP.md`, `DEPLOYMENT_UBUNTU.md` vs `netlify.toml`, `render.yaml`, `frontend/.env.production` |
| ARCH-05 | `frontend/src/pages/SolicitarAssinaturaPage.tsx.fixed` — backup obsoleto sin uso, sin flujo LGPD/validación CPF de la versión real | BAJO | `frontend/src/pages/SolicitarAssinaturaPage.tsx.fixed` |
| — | Sin fugas cross-tenant confirmadas en ningún query muestreado de `ponto`/`admin`/`pedagogico`/`professor`/`superadmin` controllers (excepto el outlier SEC-03); roles centralizados correctamente en middleware (`exigirAdmin`/`exigirSuperAdmin`/`exigirProfessor`) y aplicados consistentemente a nivel de router | INFORMATIVO (positivo) | `backend/src/middlewares/auth.ts:62-91` |
| — | Capa de API frontend consistente (`frontend/src/services/api.ts`, usada por 25 archivos, interceptor de refresh incluido) | INFORMATIVO (positivo) | `frontend/src/services/api.ts` |
| — | Sin dependencias circulares reales en `backend/src` (0 vía `madge`); 1 ciclo benigno en `frontend/src` (`useAuth.ts`↔`AuthContext.tsx`, solo tipos, se borra en compilación) | INFORMATIVO | — |

## L. Calidad de código

10 hallazgos reportados vía skill `code-review` (`ReportFindings`), most-severe-first: los 3 primeros (paywall nunca aplicado fuera de Stripe, refresh token sin rotación, condición de carrera en `marcarPonto`) ya están detallados en las secciones J/ARCH-01 anteriores (mismos hallazgos, sin duplicar). Adicionales:

| ID | Título | Criticidad | Archivo:línea | Veredicto |
|---|---|---|---|---|
| COD-01 | `editarPonto` omite validar coherencia de campos no incluidos en un PATCH parcial | MEDIO | `backend/src/controllers/ponto.controller.ts:439-448` | PLAUSIBLE |
| COD-02 | `getEmpresaId(req)` duplicado verbatim en 3 archivos | MEDIO | `excel.controller.ts:342-346`, `pedagogico.controller.ts:65-69`, `professor.controller.ts:77-81` | PLAUSIBLE |
| COD-03 | Ternario `isSuperAdmin ? {} : { empresaId }` duplicado 13-14 veces en 4 archivos, sin helper compartido | MEDIO | `admin.controller.ts` (7×), `excel.controller.ts` (2×), `empresa.controller.ts`, `ponto.controller.ts` (4×) | PLAUSIBLE |
| COD-04 | N+1 query en `listarEmpresas` del panel superadmin (1+2N consultas) | MEDIO | `backend/src/controllers/superadmin.controller.ts:52-96` | PLAUSIBLE |
| COD-05 | Lógica de construcción de filtros financieros duplicada entre listado y exportación CSV (~60 líneas) | MEDIO | `superadmin.controller.ts:390-472,552-616` | PLAUSIBLE |
| COD-06 | Función `preencherEspelhoWorksheet` sin ninguna llamada (código muerto) | BAJO | `backend/src/controllers/excel.controller.ts:176-235` | CONFIRMADO |

## M. Hardcoding

| ID | file:line | Clasificación |
|---|---|---|
| — | `create_render_service.cjs`/`.js` (JWT secrets + host DB) | **SECRETO** — ver SEC-01 |
| — | `.git/config` (PAT de GitHub) | **SECRETO** (local) — ver SEC-02 |
| HARD-01 | `backend/src/server.ts:28-35` — dominios Netlify de producción hardcodeados como fallback permanente de `CORS_ORIGINS` | DEBERÍA EXTERNALIZARSE |
| HARD-02 | `backend/src/controllers/stripe.controller.ts:77,91,149,193` — `TRIAL_PERIOD_DAYS = 30` (regla de negocio hardcodeada, cambiar el plan comercial exige redeploy) | DEBERÍA EXTERNALIZARSE |
| HARD-03 | `frontend/src/pages/ConsentimentosPage.tsx:375,378` — email de contacto DPO/LGPD hardcodeado, con comentario propio marcándolo como placeholder pendiente de definición legal | DEBERÍA EXTERNALIZARSE |
| HARD-04 | `backend/prisma/seed.ts:59-61` — contraseña por defecto `'Admin@123'` para el `super_admin` permanente si `SEED_ADMIN_PASSWORD` no está seteada; documentada además en `qa/functional-test-plan.md` y en el propio `console.log` del seed | RIESGO DE SEGURIDAD (condicional — ver MOCK-01) |
| — | `frontend/.env.production` (tracked): `VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...` | LEGÍTIMO — clave pública de Stripe, diseñada para exponerse en cliente; no se encontró la `sk_live_` correspondiente en ningún archivo trackeado |
| — | `backend/src/middlewares/auth.ts:6` (`SESSAO_MAX_MS`), `stripe.controller.ts` fallbacks de `FRONTEND_URL`/`STRIPE_SECRET_KEY` a valores dev con `console.warn` | LEGÍTIMO |

## N. Mocks/fakes/datos simulados

| ID | file:line | Contexto | Clasificación |
|---|---|---|---|
| MOCK-01 | `backend/prisma/seed.ts:59-99` | Producción (script de infra, no auto-ejecutado por `render.yaml`) | RIESGO DE SEGURIDAD (condicional) — crea un `super_admin` permanente con contraseña por defecto pública si se ejecuta manualmente sin `SEED_ADMIN_PASSWORD` contra la DB real. `cleanup.ts` no lo elimina (es intencionalmente permanente). |
| — | `backend/prisma/seed.ts:143-172` (usuarios de prueba, CPFs secuenciales) | Tests/dev | LEGÍTIMO en ese contexto, mitigado por `cleanup.ts` |
| — | `sql scripts/database_init.sql` (hash bcrypt placeholder obviamente falso, con advertencia propia) | Legado | LEGÍTIMO — no referenciado por ningún build/deploy activo |
| — | 18/27 archivos de test mockean Prisma (`jest.mock`); ninguno mockea `jsonwebtoken`/`bcrypt` (usan las librerías reales) | Tests | LEGÍTIMO |
| — | Ningún middleware tiene bypass de auth/rol basado en `NODE_ENV` | Producción | LEGÍTIMO (positivo) |
| — | `qa/visual-regression-report.md`: sesión de inspección visual usó una sesión simulada en `localStorage`, no contra la API real | QA | LEGÍTIMO |

## O. Dependencias

**`npm audit` — raíz:** 2 vulnerabilidades (1 high `lodash`, 1 critical `shell-quote`), ambas transitivas de `concurrently` (devDependency); 0 con `--omit=dev`.

**`npm audit` — backend:** 14 totales (1 critical `handlebars`, 6 high, 6 moderate, 1 low); 9 con `--omit=dev` (3 high, 6 moderate). Directos afectados: `express` 4.22.1 (dentro del rango vulnerable 4.21.0-4.22.1), `exceljs` 4.4.0 (fix requeriría downgrade breaking a 3.4.0), `morgan` 1.10.1.

**`npm audit` — frontend:** 13 totales (11 high, 1 moderate, 1 low); 6 con `--omit=dev` (5 high, 1 moderate). Directos afectados: `axios` 1.13.6 (fix disponible), `react-router-dom` 7.13.1 (fix disponible), **`xlsx` 0.18.5 (sin fix disponible — SheetJS dejó de publicar parches a npm)**.

| ID | Título | Criticidad |
|---|---|---|
| DEP-01 | `xlsx@0.18.5` (frontend) — vulnerabilidad conocida (prototype pollution + ReDoS) sin remediación disponible vía npm | ALTO |
| DEP-02 | `express`/`exceljs` (backend) dentro de rangos vulnerables de `npm audit`; el fix de `exceljs` implica un downgrade con cambios incompatibles | ALTO |
| DEP-03 | Dependencias posiblemente sin uso: `serverless-http` (backend, sin `netlify/functions` real), `xlsx` (frontend — el parsing real ocurre en el backend vía `exceljs`, pese a que el README del frontend afirma lo contrario), `@stripe/react-stripe-js` (frontend, solo se usa `@stripe/stripe-js`) | BAJO/MEDIO (para `xlsx`: si no se usa, eliminarlo resuelve DEP-01 de raíz) |
| DEP-04 | `zod` v3 en backend vs v4 en frontend — inconsistencia entre proyectos hermanos con breaking changes de API entre mayores | BAJO |

## P. Frontend visual

**No se levantó la aplicación en esta auditoría, por decisión deliberada de seguridad de datos**: `backend/.env` tiene un `DATABASE_URL` que apunta a una instancia Neon en la nube real (no `localhost`), y no fue posible confirmar con certeza que estuviera aislada de datos de producción. Levantar el backend contra esa base de datos habría violado el principio de "solo ejecutar si no afecta datos productivos" del modo de auditoría. Esto es una limitación de la sesión, no un fallo técnico — el build de frontend y backend sí se verificaron exitosamente (secciones G/H).

**REQUIERE VALIDACIÓN MANUAL**, idealmente contra un entorno de staging/test dedicado: navegación de rutas reales, formularios (Onboarding de empresa, gestión de usuarios/cursos/turmas), modales, responsive desktop/tablet/mobile, comportamiento real de foco y anuncios a lector de pantalla.

## Q. Accesibilidad

Revisión estática de código (mismo bloqueo de datos que la sección P impide un pase en vivo).

| ID | Título | Clasificación |
|---|---|---|
| A11Y-01 | Componente compartido `Modal` (`components/ui.tsx:264-289`) sin cierre por `Escape`, sin focus-trap, sin retorno de foco al disparador — se usa en la mayoría de formularios de gestión de la app | VALIDADO AUTOMÁTICAMENTE |
| A11Y-02 | 3 tarjetas de navegación (`CursosPage`, `SuperAdminDashboard`, `ProfessorTurmasPage`) implementadas como `<div onClick>` sin `role="button"`/`tabIndex`/`onKeyDown` — no navegables por teclado | VALIDADO AUTOMÁTICAMENTE |
| A11Y-03 | Toasts/mensajes async sin `aria-live`/`role="status"` en casi toda la app (excepción bien resuelta: `ConsentimentosPage.tsx`); el caso más severo es el toast de confirmación de marcación de ponto en `DashboardColaborador.tsx:123-131` — un lector de pantalla no confirma si el registro se guardó | VALIDADO AUTOMÁTICAMENTE |
| A11Y-04 | `EmpresaConfigPage.tsx:239-255` — zona de subida de logo (drag-and-drop) no alcanzable por teclado: el `<input type="file">` real está oculto con `display:none` sin alternativa de foco | VALIDADO AUTOMÁTICAMENTE |
| A11Y-05 | Labels sistemáticamente sin `htmlFor`/`id` (`UsuarioForm.tsx`, `GestaoUsuariosPage.tsx`, `CursosPage.tsx`, `EmpresaConfigPage.tsx`, `TrocaSenhaPage.tsx`) — excepción correcta: `SolicitarAssinaturaPage.tsx` | VALIDADO AUTOMÁTICAMENTE |
| A11Y-06 | `AppShell.tsx:231` — `aria-controls="mobile-nav"` referencia un `id` que no existe en el drawer móvil (referencia rota) | VALIDADO AUTOMÁTICAMENTE |
| A11Y-07 | Desactivar/inhabilitar un colaborador (`GestaoUsuariosPage.tsx:399-421`) ejecuta inmediatamente sin confirmación, a diferencia de otras acciones destructivas de la app que sí usan `confirm()` nativo — inconsistencia de patrón | VALIDADO AUTOMÁTICAMENTE |
| A11Y-08 | Contraste de color: `palette.ts` calcula texto blanco/negro por luminancia del color primario configurable por cada empresa, sin validar el umbral WCAG 4.5:1 — riesgo estructural real pero depende de valores runtime arbitrarios | REQUIERE VALIDACIÓN MANUAL |
| — | Puntos positivos: `AppShell` cierra con Escape y bloquea scroll correctamente; botones base (`btnPrimary`, etc.) usan `focus-visible` (no `:focus`); `CookieBanner` bien resuelto; `LoginPage`/`SolicitarAssinaturaPage` con buena asociación de labels y `autoComplete` | INFORMATIVO (positivo) |

## R. Testing

- Backend: 27/27 suites, 305/305 tests reales (Jest), mocks apropiados de Prisma, sin mocks de `bcrypt`/`jsonwebtoken` (lógica de auth probada de verdad).
- Frontend: sin tests automatizados (no hay `__tests__`/`.test.tsx`).
- Sin tests E2E configurados (Playwright disponible como skill pero no integrado al repo).
- No se encontró test dedicado a `stripe.controller.ts` en `__tests__` (posible gap de cobertura, NO VERIFICADO si existe en otro lugar fuera del árbol revisado).

## S. Deuda técnica

Resumen (detalle con evidencia en secciones K, L, M): sin capa de servicios/repositorio en el backend; documentación de despliegue contradictoria (GCP/Ubuntu abandonados vs Netlify+Render real); múltiples duplicaciones de lógica de tenant-scoping y de filtros financieros; timezone hardcodeado en varios puntos pese a existir un util correcto; ruta muerta en `stripe.routes.ts`; función muerta en `excel.controller.ts`; archivo `.fixed` obsoleto en frontend; scripts legado rotos (`backend/init_db.js`) no wireados a ningún flujo activo.

## T. Falsos positivos descartados

Ninguno. Los 8 hallazgos sometidos a re-verificación adversarial independiente (incluyendo el único CRÍTICO y los ALTOS de mayor impacto) se confirmaron con evidencia textual exacta.

## U. Limitaciones de la auditoría

1. **Frontend/backend no ejecutados en vivo**, por decisión deliberada de seguridad de datos (`DATABASE_URL` apunta a Neon real, no `localhost`) — ver sección P.
2. **Producción real no auditada**: no se inspeccionaron variables de entorno reales de Render/Netlify más allá de lo declarado en `render.yaml`/`netlify.toml`, ni se confirmó si los secretos JWT expuestos (SEC-01) siguen siendo los mismos configurados en el servicio Render real (aunque se confirmó que coinciden con los de `backend/.env` local).
3. **Cobertura de controladores**: no se revisó `stripe.controller.ts` (643 líneas) ni `superadmin.controller.ts` línea por línea en su totalidad; se priorizaron las rutas de mayor riesgo (auth, multi-tenancy, pagos).
4. Durante la verificación operativa del host de base de datos, un comando de `Grep` expuso accidentalmente en el chat de esta sesión la contraseña real de `backend/.env` (archivo no trackeado en git, por lo que no es un hallazgo de auditoría, pero si esa credencial se considera sensible más allá de este entorno de trabajo, se recomienda rotarla también).
5. Sin explotación real (no se realizaron llamadas HTTP contra ningún entorno desplegado) — todos los hallazgos son de análisis estático de código.
6. `architecture-review` (skill) no se invocó literalmente por el desajuste de alcance descrito en la sección D — se documenta como limitación de cobertura de skill, no de la auditoría en sí.

## V. Validaciones manuales pendientes

- Rotación y confirmación de invalidación de: `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET` (SEC-01), GitHub PAT (SEC-02).
- Confirmar si `SEED_ADMIN_PASSWORD` está seteada en el entorno real de Render antes de que alguien ejecute `db:seed` manualmente contra producción (MOCK-01).
- Pase completo de QA visual/accesibilidad contra un entorno de staging dedicado (secciones P, Q, A11Y-08 en particular).
- Decidir si `exigirAssinaturaAtiva` debía aplicarse a más rutas por diseño, o si es una feature en construcción (SEC-04) — la evidencia de código sugiere que sí debería, pero la intención de producto no está documentada en el repo.

## W. Plan de remediación

Orden por criticidad + dependencias técnicas + riesgo de regresión. Esfuerzo: XS/S/M/L/XL únicamente.

### FASE 0 — Contención inmediata

| Orden | Hallazgo | Cambio | Archivos | Dependencias | Riesgo | Validación | Criterio de aceptación | Esfuerzo |
|---:|---|---|---|---|---|---|---|---|
| 0.1 | SEC-01 | Rotar `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET` en Render; esto invalida todas las sesiones activas (aceptable, es la corrección correcta) | Variables de entorno en Render (fuera del repo) | ninguna | Bajo (invalida sesiones, no rompe nada permanentemente) | Confirmar que tokens firmados con el secreto anterior ya no se verifican | Secretos anteriores invalidados, nuevos secretos únicamente en Render/`.env` local | XS |
| 0.2 | SEC-01 | `git rm create_render_service.cjs create_render_service.js` (o purgar del historial si se requiere eliminar el rastro por completo) | `create_render_service.cjs`, `create_render_service.js` | 0.1 | Bajo | `git ls-files` ya no los lista | Scripts con secretos fuera del repo | XS |
| 0.3 | SEC-02 | Reconfigurar el remoto `origin` sin token embebido en la URL (credential helper o SSH); revocar el PAT actual si se comparte entre repos de la organización | `.git/config` (local) | ninguna | Bajo | `git remote -v` ya no muestra el token | Remoto reconfigurado, token revocado si corresponde | XS |

### FASE 1 — Seguridad crítica/alta

| Orden | Hallazgo | Cambio | Archivos | Dependencias | Riesgo | Validación | Criterio de aceptación | Esfuerzo |
|---:|---|---|---|---|---|---|---|---|
| 1.1 | SEC-03 | Añadir el mismo patrón `isSuperAdmin ? {} : { empresaId }` (o el helper centralizado de 3.1) a `resetarSenha`; opcionalmente bloquear como `toggleInhabilitado` el targeting de `administrador`/`super_admin` | `backend/src/controllers/auth.controller.ts` | idealmente junto con 3.1 | Bajo | Test nuevo: reset cross-tenant → 403 | 0 resets cross-tenant posibles | S |
| 1.2 | SEC-03 | Añadir un rate-limiter dedicado a `POST /api/auth/admin/reset-password/:userId` (más estricto que el genérico de 200/15min) | `backend/src/server.ts` o `auth.routes.ts` | ninguna | Bajo | Prueba de carga simple confirma el límite | Intentos de reset acotados a un valor bajo por ventana | XS |
| 1.3 | SEC-04 | Montar `exigirAssinaturaAtiva` en `admin.routes.ts`, `ponto.routes.ts`, `professor.routes.ts`, `empresa.routes.ts` (o confirmar y documentar si es una decisión de producto no enforced aún) | 4 archivos de rutas | Decisión de producto (validación manual, sección V) | Medio (puede bloquear tenants con suscripción vencida que hoy tienen acceso) | Test: tenant con `assinatura.status='canceled'` → 402/403 en estos endpoints | Paywall aplicado consistentemente en toda la API, no solo en el frontend | M |
| 1.4 | SEC-05 | Implementar rotación de refresh token: al usar uno, invalidarlo y emitir uno nuevo (actualizar la fila `Sessao`); opcionalmente añadir detección de reuso (familia de tokens) | `backend/src/controllers/auth.controller.ts`, `backend/prisma/schema.prisma` (columna de estado/familia en `Sessao`) | ninguna | Medio (cambio de contrato de sesión, requiere migración) | Test: reusar un refresh token ya usado → rechazado | Refresh tokens de un solo uso | M |
| 1.5 | COD-marcarPonto (race) | Envolver lectura+escritura de `marcarPonto` en una transacción Prisma con verificación de que el campo siga `null` en el momento del `update` (optimistic concurrency) | `backend/src/controllers/ponto.controller.ts:180-238` | ninguna | Bajo | Test: dos requests concurrentes → solo una escribe, la otra recibe error claro | Sin pérdida silenciosa de marcaciones | S |

### FASE 2 — Integridad funcional

| Orden | Hallazgo | Cambio | Archivos | Dependencias | Riesgo | Validación | Criterio de aceptación | Esfuerzo |
|---:|---|---|---|---|---|---|---|---|
| 2.1 | COD-01 | En `editarPonto`, comparar cada campo (enviado o no) contra el valor persistido, no solo entre los campos presentes en el body | `backend/src/controllers/ponto.controller.ts:439-448` | ninguna | Bajo | Test: PATCH parcial que crearía incoherencia → rechazado | Coherencia horaria garantizada también en updates parciales | S |
| 2.2 | SEC-06 | Restringir el CORS allowlist de regex de túneles Cloudflare a un patrón más específico (ej. un subdominio fijo conocido) o eliminarlo si ya no se usa para desarrollo/soporte | `backend/src/server.ts` | Confirmar si el túnel Cloudflare sigue siendo necesario | Bajo | Prueba manual: origen `random123.trycloudflare.com` ya no pasa el CORS check | Superficie CORS acotada a orígenes conocidos | XS |
| 2.3 | SEC-07 | Añadir `fileFilter` a la configuración de `multer` en `admin.routes.ts`, validando mimetype/extensión `.xlsx` antes de pasar el buffer a ExcelJS | `backend/src/routes/admin.routes.ts` | ninguna | Bajo | Test: subir un archivo no-xlsx → rechazado antes del parseo | Sin superficie de DoS vía archivos disfrazados | XS |

### FASE 3 — Arquitectura

| Orden | Hallazgo | Cambio | Archivos | Dependencias | Riesgo | Validación | Criterio de aceptación | Esfuerzo |
|---:|---|---|---|---|---|---|---|---|
| 3.1 | COD-02, COD-03 | Crear un helper único `escopoEmpresa(usuario)`/`getEmpresaId(req)` en `backend/src/middlewares/` o `utils/`; reemplazar las ~17 reimplementaciones en 4+ controladores | `backend/src/middlewares/` (nuevo), `admin.controller.ts`, `excel.controller.ts`, `pedagogico.controller.ts`, `professor.controller.ts`, `empresa.controller.ts`, `ponto.controller.ts` | ninguna | Medio (toca el corazón del aislamiento multi-tenant, requiere tests de regresión exhaustivos) | Suite completa de tests de cada controlador tocado sigue pasando + test nuevo del helper | Una sola implementación del scoping de tenant | M |
| 3.2 | ARCH-01 | Reemplazar los usos hardcodeados de `America/Sao_Paulo` en `admin.controller.ts`/`excel.controller.ts` (backend) y las 4 páginas de frontend por `agoraEm()`/`toUTCNoon()` del módulo compartido, propagando el `fusoHorario` real de cada empresa | 2 archivos backend, 4 archivos frontend | Requiere que el frontend reciba/consuma el `fusoHorario` de la empresa (ya existe en `ConfiguracaoEmpresa`) | Medio (cambia fechas mostradas para tenants no-BRT) | Test: empresa con `fusoHorario='America/Lima'` → "hoy"/día-de-semana consistente entre ponto, admin y excel | Una sola fuente de verdad de tiempo por tenant | M |
| 3.3 | ARCH-02 | Eliminar la segunda definición muerta de `GET /status` en `stripe.routes.ts` | `backend/src/routes/stripe.routes.ts` | ninguna | Bajo | Ruta sigue respondiendo igual (la viva no cambia) | Sin rutas duplicadas | XS |
| 3.4 | ARCH-04 | Archivar o eliminar `DEPLOYMENT_GCP.md`/`DEPLOYMENT_UBUNTU.md`; documentar Netlify+Render como única vía vigente | `DEPLOYMENT_GCP.md`, `DEPLOYMENT_UBUNTU.md` | ninguna | Bajo | — | Sin documentación contradictoria sobre el despliegue | XS |

### FASE 4 — Configuración / hardcoding

| Orden | Hallazgo | Cambio | Archivos | Dependencias | Riesgo | Validación | Criterio de aceptación | Esfuerzo |
|---:|---|---|---|---|---|---|---|---|
| 4.1 | HARD-01 | Depender exclusivamente de `CORS_ORIGINS` (env var), quitar el fallback hardcodeado de dominios Netlify | `backend/src/server.ts` | Confirmar que `CORS_ORIGINS` está seteada correctamente en Render | Bajo | Prueba manual post-deploy | CORS 100% configurable sin redeploy | XS |
| 4.2 | HARD-02 | Mover `TRIAL_PERIOD_DAYS` a variable de entorno | `backend/src/controllers/stripe.controller.ts` | ninguna | Bajo | Test de checkout sigue pasando | Regla de negocio configurable sin redeploy | XS |
| 4.3 | HARD-03 | Definir el email de contacto DPO/LGPD real (pendiente de definición legal según el propio comentario) y moverlo a configuración | `frontend/src/pages/ConsentimentosPage.tsx` | Decisión legal/negocio | Bajo | — | Email de contacto real, no placeholder | XS |
| 4.4 | HARD-04 / MOCK-01 | Asegurar que `SEED_ADMIN_PASSWORD` esté definida en el entorno de Render antes de cualquier ejecución manual de `db:seed` contra producción; considerar forzar el script a fallar si la variable no está seteada en `NODE_ENV=production` | `backend/prisma/seed.ts` | ninguna | Bajo | Prueba manual: correr el seed sin la variable en modo producción → falla explícitamente | Sin contraseña por defecto pública alcanzable en producción | XS |

### FASE 5 — Mocks / integraciones

Sin acciones adicionales — MOCK-01 ya cubierto en 4.4; el resto de mocks/fakes se clasificaron LEGÍTIMO.

### FASE 6 — Testing

| Orden | Hallazgo | Cambio | Archivos | Dependencias | Riesgo | Validación | Criterio de aceptación | Esfuerzo |
|---:|---|---|---|---|---|---|---|---|
| 6.1 | Cobertura Stripe | Añadir tests unitarios para `stripe.controller.ts` (checkout, portal, webhook) | `backend/src/__tests__/` | ninguna | Bajo | Tests nuevos pasan | Flujo de pagos con cobertura de test | M |
| 6.2 | Cobertura de fixes | Añadir tests para cada fix de las Fases 1-2 (reset-password scoping, rotación de refresh token, race de marcarPonto, validación parcial de editarPonto) | `backend/src/__tests__/` | Fases 1-2 completas | Bajo | Tests nuevos fallan sin el fix, pasan con el fix | Cada hallazgo ALTO/MEDIO crítico tiene test de regresión | M |

### FASE 7 — Frontend / accesibilidad

| Orden | Hallazgo | Cambio | Archivos | Dependencias | Riesgo | Validación | Criterio de aceptación | Esfuerzo |
|---:|---|---|---|---|---|---|---|---|
| 7.1 | A11Y-01 | Añadir cierre por `Escape`, focus-trap y retorno de foco al componente compartido `Modal` | `frontend/src/components/ui.tsx` | ninguna | Medio (afecta todos los modales de la app, requiere retest visual) | Prueba manual con teclado en 3-4 modales representativos | Modales accesibles en toda la app desde un solo cambio | M |
| 7.2 | A11Y-03 | Añadir `role="status"`/`aria-live="polite"` al contenedor de toasts compartido; priorizar el de `DashboardColaborador.tsx` | Componente de toast compartido + `DashboardColaborador.tsx` | ninguna | Bajo | Verificación con lector de pantalla | Confirmaciones de acciones anunciadas | S |
| 7.3 | A11Y-02, A11Y-04 | Añadir `role="button"`/`tabIndex`/`onKeyDown` a las 3 tarjetas clicables; hacer alcanzable por teclado la zona de subida de logo | 4 archivos de `frontend/src/pages/` | ninguna | Bajo | Prueba manual con teclado | Navegación e interacción completas sin mouse | S |
| 7.4 | A11Y-05 | Añadir `htmlFor`/`id` a labels en los 5 archivos identificados | 5 archivos de `frontend/src/` | ninguna | Bajo | Verificación con lector de pantalla | Labels programáticamente asociados | S |
| 7.5 | Sección P completa | Ejecutar el pase de QA visual completo contra un entorno de staging (nunca producción) | — | Entorno de staging disponible | Bajo | Screenshots + checklist | Cobertura visual completa documentada | M |

### FASE 8 — Deuda técnica restante

| Orden | Hallazgo | Cambio | Archivos | Dependencias | Riesgo | Validación | Criterio de aceptación | Esfuerzo |
|---:|---|---|---|---|---|---|---|---|
| 8.1 | DEP-01 | Evaluar si `xlsx` (frontend) realmente se usa (evidencia sugiere que no); si no, eliminarlo — resuelve la vulnerabilidad sin fix de raíz | `frontend/package.json` | Confirmar con el equipo que no hay uso dinámico no detectado | Bajo | Build sigue pasando | Sin dependencia vulnerable sin parche | XS |
| 8.2 | DEP-02 | Evaluar downgrade de `exceljs` a 3.4.0 (breaking) o aceptar el riesgo documentándolo, dado que es solo backend interno (no expuesto directamente a input no confiable sin `fileFilter`, ver 2.3) | `backend/package.json` | 2.3 (mitigación de `fileFilter` reduce urgencia) | Medio si se hace downgrade | Tests de excel-import/export siguen pasando | Vulnerabilidad resuelta o riesgo residual documentado y aceptado | S-M |
| 8.3 | DEP-03 | Eliminar `serverless-http`, `@stripe/react-stripe-js` si se confirma que no se usan | `backend/package.json`, `frontend/package.json` | ninguna | Bajo | Build sigue pasando | Sin dependencias sin uso | XS |
| 8.4 | COD-04, COD-05 | Reemplazar el N+1 de `listarEmpresas` por un `groupBy`; extraer la construcción de filtros financieros a una función compartida | `backend/src/controllers/superadmin.controller.ts` | ninguna | Bajo | Tests del panel superadmin siguen pasando | Consultas O(1) en vez de O(N); un solo punto de verdad para filtros | S |
| 8.5 | COD-06, ARCH-05 | Eliminar `preencherEspelhoWorksheet` (código muerto) y `SolicitarAssinaturaPage.tsx.fixed` | `excel.controller.ts`, `frontend/src/pages/` | ninguna | Bajo | Build/tests siguen pasando | Sin código/archivos muertos | XS |

---

## PUNTO DE CONTROL OBLIGATORIO

```text
AUDITORÍA COMPLETADA

Críticos: 1 (SEC-01 — secretos JWT reales y activos commiteados en git)
Altos: 6 (SEC-02, SEC-03, SEC-04, SEC-05, DEP-01, DEP-02)
Medios: 11
Bajos: 9
Informativos: ~9 (incluye varios hallazgos positivos: rate-limiting real, tests reales, idempotencia de Stripe sólida, sin SQLi, sin bypass NODE_ENV)
Falsos positivos descartados: 0

Build backend: OK (prisma generate + tsc)
Build frontend: OK (tsc -b + vite build, type-check real incluido)
Lint frontend: OK
Tests backend: 27/27 suites, 305/305 tests OK
Tests frontend: no existen (gap de cobertura, no un fallo)
Security review: adaptado y ejecutado (skill diseñado para diffs de PR, sin diff real en este repo) + verificación adversarial adicional sobre el hallazgo más grave
Frontend QA: NO INTENTADO deliberadamente — DATABASE_URL apunta a una instancia Neon real, no localhost; se priorizó no arriesgar datos productivos
Accessibility: revisión estática de código completada; validación en vivo pendiente contra staging

Limitaciones: ver sección U del informe.
Informe: AUDIT_REPORT.md

ESPERANDO AUTORIZACIÓN PARA REMEDIACIÓN.
```
