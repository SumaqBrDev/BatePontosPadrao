# Sync `jumper_bate_pontos` Updates into `BatePontosPadrao` — Implementation Plan

> **For Hermes:** Use a delegated implementation workflow, with one writer per work unit, database-first changes, and verification after every work unit.

**Goal:** Bring the missing capabilities from the updated local `jumper_bate_pontos` branch into `BatePontosPadrao` without regressing BatePontosPadrao's multi-tenant, branding, subscription, super-admin, and Stripe features.

**Architecture:** Do not cherry-pick the source branch wholesale. The two applications share the original attendance/pedagogical domain, but `BatePontosPadrao` has evolved into a multi-tenant SaaS with `empresaId`, RLS, branding, subscriptions, and separate super-admin routes. Port behavior selectively, preserving the target project's controllers, route conventions, response envelopes, tenant scoping, and UI design system. Database changes must be additive and tenant-safe.

**Tech Stack:** Node.js, Express, TypeScript, Prisma 5, PostgreSQL/Neon, React 19, React Router 7, Vite, Tailwind CSS, Jest/Supertest, Netlify/Render deployment.

---

## 1. Verified Baseline and Scope

### 1.1 Source branch used for comparison

Use the local remote-tracking branch:

```text
D:/hermes_workspace/jumper_bate_pontos
origin/despliegue_netlify @ 399bf54
```

This branch contains the relevant updates through 2026-08-14. The checked-out `jumper_bate_pontos/main` and `origin/main` remain at `86afe7e`, so they are stale relative to `origin/despliegue_netlify`. The updated branch diverged from the shared lineage at `2fa8b2c`; it does not descend from the target's re-committed `86afe7e` snapshot. Both projects independently implemented the pedagogical module, which explains the route, relation, and response-shape drift.

The remote could not be refreshed during analysis because GitHub returned `Invalid username or token`. Before implementation, verify the branch is still the intended source and record a fresh commit hash if credentials are repaired.

### 1.2 Important target-project constraints

`BatePontosPadrao` already contains functionality that must remain intact:

- Multi-tenant `Empresa` model and `empresaId` scoping.
- RLS-related migrations and tenant-aware controllers.
- `super_admin` role and `/api/super/*` routes.
- Dynamic company branding and logo configuration.
- Stripe subscription lifecycle, subscription middleware, financial dashboard, and public subscription request.
- Existing pedagogical CRUD in `backend/src/controllers/pedagogico.controller.ts` and pages `CursosPage`, `AulasPage`, and `TurmasPage`.
- Existing `inhabilitado`, `feriado`, and `faltou` columns in the Prisma schema. The behavior is incomplete; do not add duplicate columns without checking the live database.

### 1.3 Features identified as missing or incomplete in BatePontosPadrao

| Priority | Capability from updated jumper branch | Evidence in source branch | Target status | Result to implement |
|---|---|---|---|---|
| P0 | Inhabilitated collaborator is read-only | `backend/src/middlewares/auth.ts`, `admin.controller.ts`, `routes/ponto.routes.ts`, `AuthContext.tsx`, `ProtectedRoute.tsx`, `GestaoUsuariosPage.tsx` | Schema field exists, enforcement/UI is absent | Admin can toggle a collaborator; collaborator can view but cannot mutate point data or navigate to restricted screens; active sessions are invalidated when disabled. |
| P0 | Feriado and Faltou attendance states | `RegistroPonto` fields, `ponto.controller.ts`, `EspelhoPage.tsx`, `RelatorioDetalhadoPage.tsx` | Schema fields exist, controller and UI behavior is absent | Feriado clears time fields and records an audited edit; admin can mark/unmark Faltou; locked rows are shown correctly in employee/admin views. |
| P0 | Turma lifecycle (`aberta`/`fechada`) and type (`ciclica`/`normal`) | `Turma` fields, `fecharTurma`, `reiniciarCicloTurma`, updated admin pages | Fields absent from target schema/controller/UI | Add lifecycle, close justification/timestamp, cycle reset rules, status filtering, and professor visibility rules. |
| P1 | Professor dashboard and class progress | `professor.controller.ts`, `professor.routes.ts`, `ProfessorTurmasPage.tsx`, `ProfessorTurmaDetailPage.tsx`, `utils/professor.ts` | No professor controller/routes/pages in target | Add professor-specific read/progress APIs and batch diary updates, scoped to the authenticated professor and tenant. |
| P1 | Batch save for class diary | `PUT /professor/turmas/:turmaId/aulas/batch`, commit `0232628` | No equivalent | Save all changed lesson statuses in one transaction/request, with authorization and per-row validation. |
| P1 | Excel course/lesson import | `importarCursoExcel`, `importarAulasExcel`, `multer`, `xlsx`/Excel parsing, `AdminCursosPage.tsx` | No import endpoint/UI | Support importing a course with lessons and importing lessons into an existing course, with header validation, duplicate detection, tenant assignment, and transactional writes. The target needs `multer` and its type package; `xlsx` is already present in the frontend but not the backend. |
| P1 | Course locking and schedule validation | `bf46bda`, `67c3e87` | Basic CRUD exists, validations are incomplete | Prevent changing a course after completed lessons; enforce duration, weekday windows, lunch conflict, and teacher overlap rules. |
| P1 | Backfill missing worked totals | `calcularTotal.ts`, `obterEspelho`, `obterRelatorioDetalhado` | Target calculates totals inline but has no reusable backfill path | Extract a tested pure utility and backfill missing totals safely in the relevant read paths or a controlled repair operation. |
| P1 | Excel import transaction optimized for Neon | `00b2b01` | No import implementation | Use an array-based Prisma transaction/createMany-compatible strategy; avoid one database round-trip per lesson. |
| P2 | Timezone utility and attendance regression tests | `utils/timezone.ts`, `timezone.test.ts`, `editarPonto.test.ts` | Target has inline timezone logic and limited tests | Consolidate only after proving compatibility with target's existing `ConfiguracaoEmpresa`; add focused tests before refactoring. |
| P2 | Self-service profile editing | `PATCH /api/auth/profile`, `atualizarPerfil`, phone validation | Target has `Usuario.telefone` but no profile endpoint | Add a tenant-safe self-edit endpoint for allowed profile fields, starting with digits-only phone, and reuse it from the UI. |
| P2 | Netlify serverless deployment variant | `netlify/functions/api.ts`, `netlify.toml`, `@netlify/functions`, `serverless-http`, `@neondatabase/serverless` | Target intentionally uses Render for the backend | Do not port this automatically. Treat it as a deployment decision; the default plan preserves Render + static Netlify. |
| P2 | Cleanup/fixes from source branch | `d480a42`, `97db5d5`, `c89820f`, `74802fc`, `b253a4c`, `399bf54` | Some may already be fixed differently in target | Re-evaluate individually; port only if the target has the same defect. |

---

## 2. Work Unit 0 — Freeze the Baseline and Confirm the Source

**Objective:** Prevent implementing against the wrong jumper branch or an already-dirty target.

**Files:** No production changes.

### Steps

1. Confirm both repositories are clean:

   ```bash
   cd D:/hermes_workspace/BatePontosPadrao && git status --short --branch
   cd D:/hermes_workspace/jumper_bate_pontos && git status --short --branch
   ```

2. Confirm source branch and commit:

   ```bash
   cd D:/hermes_workspace/jumper_bate_pontos
   git show --no-patch --format=fuller origin/despliegue_netlify
   ```

3. Confirm target build baseline:

   ```bash
   cd D:/hermes_workspace/BatePontosPadrao
   npm run build
   npm run build:backend
   cd backend && npm test -- --runInBand
   ```

4. Record baseline output and any pre-existing failure. Do not attribute baseline failures to this change.
5. Confirm the live database contains the target schema columns `tb_usuarios.inhabilitado`, `tb_registros_ponto.faltou`, and `tb_registros_ponto.feriado` before writing a migration. If any column is absent, add a compatibility migration first.
6. Confirm the current test baseline. The existing Jest tests exercise seven assertions, but the suite currently reports a `ts-jest` type-check error for the global `expect` symbol. Fix or explicitly isolate this baseline issue before using test failures as evidence against feature work.

**Acceptance criteria:** Source commit is confirmed, target is clean, baseline commands are recorded, the database/schema discrepancy list is explicit, and the existing Jest type-check problem is documented or corrected.

---

## 3. Work Unit 1 — Database Migration for Turma Lifecycle

**Objective:** Add lifecycle data without breaking existing tenants or existing classes.

**Files:**

- Modify: `backend/prisma/schema.prisma`
- Create: `backend/prisma/migrations/<timestamp>_add_turma_lifecycle/migration.sql`
- Review: `sql scripts/database_init.sql`
- Review: `backend/prisma/seed.ts`

### Schema changes

Extend `Turma` with:

```prisma
status                  String    @default("aberta") @map("status")
tipo                    String    @default("ciclica") @map("tipo")
justificativaFechamento String?   @map("justificativa_fechamento")
fechadaEm               DateTime? @map("fechada_em") @db.Timestamptz(6)
```

Use the target's existing `empresaId`, relations, indexes, and naming style. Do not copy the source schema's non-tenant relations.

### Migration requirements

1. Add nullable columns first if the deployment database may contain partially migrated tenants.
2. Backfill existing rows to `status = 'aberta'` and `tipo = 'ciclica'`.
3. Add defaults after backfill.
4. Add a check constraint only if it is compatible with the project's Prisma migration conventions; otherwise validate values with Zod and controller logic.
5. Add an index for `(empresa_id, status, ativo)` if status filtering is frequent.
6. Update `sql scripts/database_init.sql` as a bootstrap mirror, not as a replacement for the Prisma migration.
7. Run `npx prisma validate`, `npx prisma generate`, and inspect the generated client before changing controllers.

**Acceptance criteria:** Existing `Turma` rows remain active/open/cyclic, Prisma client exposes the new fields, and a fresh database plus an existing database can both apply the migration.

---

## 4. Work Unit 2 — Attendance State Enforcement: Inhabilitado, Feriado, and Faltou

**Objective:** Implement the source branch's read-only and locked attendance behavior using target tenant/security conventions.

**Files:**

- Modify: `backend/src/middlewares/auth.ts`
- Modify: `backend/src/controllers/auth.controller.ts`
- Modify: `backend/src/controllers/admin.controller.ts`
- Modify: `backend/src/controllers/ponto.controller.ts`
- Modify: `backend/src/routes/admin.routes.ts`
- Modify: `backend/src/routes/ponto.routes.ts`
- Modify: `frontend/src/contexts/AuthContext.tsx`
- Modify: `frontend/src/components/ProtectedRoute.tsx`
- Modify: `frontend/src/pages/GestaoUsuariosPage.tsx`
- Modify: `frontend/src/pages/EspelhoPage.tsx`
- Modify: `frontend/src/pages/RelatorioDetalhadoPage.tsx`
- Test: `backend/src/__tests__/attendance-state.test.ts`

### Backend implementation

1. Add `inhabilitado` to the authenticated payload only if the target login/refresh response can provide it reliably. Otherwise load the current user state server-side for mutation authorization.
2. Add `exigirHabilitado` middleware.
3. Apply it only to mutating attendance routes:
   - `POST /api/ponto/marcar`
   - `POST /api/ponto/adicionar-dia`
   - `PATCH /api/ponto/editar/:id`
4. Keep read endpoints available to an inhabilitated collaborator:
   - `GET /api/ponto/hoje`
   - `GET /api/ponto/espelho`
   - attendance exports, if policy permits them.
5. Add `PATCH /api/admin/usuarios/:id/inhabilitado`.
6. Preserve target restrictions: an admin cannot inhabilitate another administrator or itself; a super admin must be allowed to manage only users in the selected tenant unless the existing super-admin policy explicitly allows cross-tenant management.
7. On inhabilitation, invalidate active sessions for that user and ensure refresh-token logic cannot recreate an active session without re-authentication.
8. Extend edit validation with `feriado?: boolean`.
9. When marking a row as feriado:
   - clear all time fields and `totalTrabalhado`/`tempoAlmoco`;
   - set `feriado = true`, `faltou = false`, and `editado = true`;
   - create an audit history with the justification;
   - enforce tenant ownership.
10. Add an admin-only `PATCH /api/ponto/faltou/:id` endpoint.
11. When setting `faltou = true`, clear all times and totals and set `feriado = false`.
12. When unsetting either state, require the same authorization and return a complete updated record.
13. Make attendance calculation treat `feriado` and `faltou` as non-working days and never overwrite them during recalculation/backfill.

### Frontend implementation

1. Add `inhabilitado` to `UsuarioLogado` and persist it after login/refresh.
2. Enforce a client-side absolute session timeout only if the product requirement is confirmed as exactly 10 minutes; do not call it inactivity timeout unless activity tracking is actually implemented.
3. Redirect inhabilitated collaborators only to `/dashboard`, `/espelho`, and `/trocar-senha`.
4. Add an inhabilitate/enable action and status badge to `GestaoUsuariosPage`.
5. Add a read-only banner to `EspelhoPage` and hide add/edit controls.
6. Render Feriado and Faltou as explicit states without displaying misleading times or totals.
7. Add the admin Faltou toggle to `RelatorioDetalhadoPage`; preserve the existing BPP light/branding design system rather than copying Jumper's dark styles.

### Tests

Cover:

- inhabilitated collaborator cannot mark, add, or edit a point;
- inhabilitated collaborator can read the mirror;
- admin cannot inhabilitate itself or another admin;
- inhabilitating a user invalidates active sessions;
- feriado clears time fields and creates history;
- Faltou is admin-only and clears times;
- Faltou and feriado are mutually exclusive;
- cross-tenant record mutation returns forbidden/not found according to target security policy.

**Acceptance criteria:** API authorization is authoritative even when the browser is bypassed, and the UI accurately reflects read-only/locked states.

---

## 5. Work Unit 3 — Turma Validation and Lifecycle API

**Objective:** Port the updated class lifecycle while preserving tenant boundaries and BPP response envelopes.

**Files:**

- Modify: `backend/src/controllers/pedagogico.controller.ts`
- Modify: `backend/src/routes/admin.routes.ts`
- Modify: `frontend/src/pages/TurmasPage.tsx`
- Modify: `frontend/src/pages/AulasPage.tsx`
- Create or modify: `frontend/src/pages/TurmaAulasPage.tsx` (use the existing target naming convention if another detail page already serves this role)
- Test: `backend/src/__tests__/turma-lifecycle.test.ts`

### Backend rules

1. Extend create/update Zod schemas with `tipo: 'ciclica' | 'normal'` and reject unknown values.
2. Validate schedule windows:
   - Monday-Friday: 09:00–20:00;
   - Saturday: 08:00–12:00;
   - maximum duration: 120 minutes;
   - no overlap with the configured lunch interval when the source rule applies;
   - no overlapping active class for the same professor/day/time in the same tenant.
3. Use the existing tenant-scoped queries for every lookup and update.
4. When changing a course, reject the change if the class has completed `TurmaAula` rows.
5. Use a Prisma transaction when changing a course and rebuilding its `TurmaAula` links.
6. Add:
   - `PATCH /api/admin/turmas/:id/fechar` with a justification of at least 10 characters;
   - `POST /api/admin/turmas/:id/reiniciar-ciclo`.
7. Closing a class sets `status = 'fechada'`, stores justification and timestamp, and prevents further progress mutation.
8. Restarting is allowed only for an open cyclic class with at least one lesson and all lessons completed; reset all lesson completion fields atomically.
9. A normal class cannot be restarted; a closed class cannot be restarted or have progress mutated.
10. Professor queries return only open classes.

### Frontend rules

1. Add lifecycle fields to the `Turma` type.
2. Add open/closed filters and badges.
3. Add a class type selector when creating/editing.
4. Disable course changes after completed lessons and explain why.
5. Add close confirmation with required justification.
6. Add restart-cycle confirmation explaining that all lessons will become incomplete.
7. Disable progress actions when the class is closed.
8. Preserve the target `AppShell`, cards, palette, and API error conventions.

**Acceptance criteria:** Lifecycle transitions are impossible when business rules are violated, and all mutations remain tenant-scoped and transactional.

---

## 6. Work Unit 4 — Professor Module and Batch Diary

**Objective:** Add professor-facing progress views without confusing a professor with the target's `colaborador` role.

**Files:**

- Create: `backend/src/controllers/professor.controller.ts`
- Create: `backend/src/routes/professor.routes.ts`
- Create: `backend/src/utils/professor.ts`
- Modify: `backend/src/server.ts`
- Create: `frontend/src/pages/ProfessorTurmasPage.tsx`
- Create: `frontend/src/pages/ProfessorTurmaDetailPage.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/components/ProtectedRoute.tsx`
- Modify: `frontend/src/pages/DashboardColaborador.tsx`
- Test: `backend/src/__tests__/professor-progress.test.ts`

### Backend API

Implement, with target response envelopes:

- `GET /api/professor/turmas`
- `GET /api/professor/turmas/:id`
- `PUT /api/professor/turmas/:turmaId/aulas/:turmaAulaId`
- `PUT /api/professor/turmas/:turmaId/aulas/batch`

Rules:

1. Authenticate every route.
2. Authorize by active Professor cargo or by the target's explicit professor-role convention. Do not invent a new enum value if the target intentionally models Professor as a cargo.
3. Verify the class belongs to the authenticated professor and tenant.
4. Reject updates for closed classes.
5. Validate every batch item belongs to the requested class.
6. Save `concluida`, `dataRealizacao`, `marcadaPor`, and `desmarcadaPor` consistently.
7. Use one transaction for batch updates.
8. Return progress totals derived from persisted data.

### Frontend behavior

1. Add professor route guards without granting access to unrelated admin/super-admin pages.
2. Show open classes grouped by relevant course/class information.
3. In the detail page, allow local checkbox changes and one Save action.
4. Show unsaved-change state, success feedback, and a recoverable error.
5. Display progress as completed/total and percentage.
6. Sort lessons by lesson number.
7. Hide or disable the diary for closed classes.

**Acceptance criteria:** A professor cannot read or modify another professor's class, and a failed batch save does not partially update the diary.

---

## 7. Work Unit 5 — Excel Import for Courses and Lessons

**Objective:** Add safe, tenant-scoped Excel import for a new course and for lessons inside an existing course.

**Files:**

- Modify: `backend/package.json`
- Modify: `backend/src/routes/admin.routes.ts`
- Modify: `backend/src/controllers/pedagogico.controller.ts` or create `backend/src/services/importarCursos.ts`
- Create: `backend/src/services/importarCursos.ts` if parsing is kept out of the controller
- Modify: `frontend/src/pages/CursosPage.tsx`
- Modify: `frontend/src/pages/AulasPage.tsx`
- Test: `backend/src/__tests__/excel-import.test.ts`

### API design

Use multipart upload with in-memory storage and strict limits:

- `POST /api/admin/cursos/importar-excel`
- `POST /api/admin/cursos/:id/importar-excel`

Required behavior:

1. Require an authenticated admin in the target tenant.
2. Validate file presence, extension, MIME where available, and a bounded file size.
3. Validate required columns: `Aula` and `Título`/`Titulo`; accept the source's documented optional description columns.
4. Normalize numeric lesson values, including source values such as `Aula 01` only if this is explicitly supported by the source behavior.
5. Reject duplicate lesson numbers before writing.
6. Reject empty or invalid lesson rows with a useful error listing the problematic row/header.
7. Prevent duplicate active course names within the same tenant.
8. Create course and lessons in one transaction for new-course import.
9. For existing-course import, verify the course belongs to the tenant and define duplicate-number behavior explicitly: reject the whole import, or upsert only when product approval says so. Default to reject-all for safety.
10. Use an array-based transaction or batched writes to avoid Neon serverless timeouts; do not execute an unbounded sequential transaction with one network round trip per row.
11. Ensure every created row receives the target `empresaId`.
12. Return imported count and course ID in the target's standard response shape.

### Frontend behavior

1. Add an import action to the existing `CursosPage`/`AulasPage` rather than introducing a duplicate course management screen.
2. Include course name/description only for new-course import.
3. Show selected filename and accepted columns before submit.
4. Disable submit while uploading.
5. Display backend validation errors without losing form state.
6. Refresh the course/lesson list only after a successful response.
7. Do not expose filesystem paths or raw server stack traces to the user.

**Acceptance criteria:** A malformed or cross-tenant import creates zero rows, a valid import creates the expected count, and a large import does not hit the known Neon timeout pattern.

---

## 8. Work Unit 6 — Worked-Hours Utility, Backfill, and Timezone Hardening

**Objective:** Remove duplicated total calculations only after preserving BPP's existing Saturday and company-configuration rules.

**Files:**

- Create: `backend/src/utils/calcularTotal.ts`
- Create: `backend/src/utils/timezone.ts` only if current target behavior is covered first
- Modify: `backend/src/controllers/ponto.controller.ts`
- Modify: `backend/src/controllers/admin.controller.ts`
- Create: `backend/src/utils/calcularTotal.test.ts`
- Create: `backend/src/utils/timezone.test.ts`
- Create: `backend/src/__tests__/editarPonto.test.ts`

### Rules

1. First write characterization tests for the current target behavior:
   - weekday with lunch;
   - weekday incomplete;
   - Saturday with only entry/exit;
   - Sunday rejection;
   - daylight/timezone boundary;
   - edited point recalculation.
2. Extract a pure function that accepts the target's `Date`/string representations and returns a normalized `HH:mm:ss` or `null`.
3. Do not hard-code 8 hours or a fixed lunch duration if BPP already stores values in `ConfiguracaoEmpresa`.
4. Backfill only records with missing totals and sufficient timestamps.
5. Never recalculate a record marked `feriado` or `faltou` as worked time.
6. Avoid unbounded `Promise.all` writes for large reports; use a bounded batch or explicit repair command if the report may contain many rows.
7. Ensure the Excel export and UI formatting agree on the same total representation.

**Acceptance criteria:** Existing attendance totals remain unchanged for valid records, missing totals are repaired deterministically, and timezone tests pass in CI.

---

## 9. Work Unit 7 — Self-Service Profile Editing and Test Baseline Cleanup

**Objective:** Port the small profile capability and make the target test signal trustworthy before final verification.

**Files:**

- Modify: `backend/src/controllers/auth.controller.ts`
- Modify: `backend/src/routes/auth.routes.ts`
- Modify: `frontend/src/pages/TrocaSenhaPage.tsx` or create a dedicated profile section
- Modify: `backend/jest.config.js`, `backend/tsconfig.json`, or test setup only as required to resolve the `expect` type-check failure
- Test: `backend/src/__tests__/profile.test.ts`

### Profile rules

1. Add `PATCH /api/auth/profile` protected by `autenticar`.
2. Permit only explicitly approved self-editable fields; initially phone is the only source-backed field.
3. Validate digits-only input and define empty/null behavior.
4. Update only the authenticated user's row; ignore any client-supplied user ID or tenant ID.
5. Return the standard `{ sucesso, dados }` envelope and update local user state.

### Test baseline rules

1. Prefer fixing Jest's type environment rather than disabling type checking globally.
2. If the project intentionally uses transpile-only tests, document that choice and add runtime assertions for the affected paths.
3. Re-run the existing tests before adding feature-specific assertions.

**Acceptance criteria:** A collaborator can update only their own allowed profile data, and the backend test command returns an unambiguous result.

---

## 10. Work Unit 8 — Target-Specific Port of Source Fixes

**Objective:** Port only fixes that apply to BatePontosPadrao after the feature work.

Review these source commits one by one instead of copying them:

- `d480a42`: custom error prototype chain.
- `97db5d5`, `c89820f`: Prisma singleton usage.
- `74802fc`: active cargo filtering and case-insensitive Professor lookup.
- `b253a4c`: stale token cleanup and professor redirect.
- `00b2b01`: transaction strategy for Neon imports.
- `34813ab`: sequential lesson numbering during import.
- `399bf54`: unused-import build fix.

For each candidate fix:

1. Locate the corresponding target code.
2. Confirm the defect exists in the target.
3. Port the smallest compatible fix.
4. Add or update a regression test.
5. Record why the fix was ported or intentionally skipped.

Do not port source-only artifacts such as `engram-export.json`, `.omo/`, generated `dist/`, debug output, credentials, or source-specific deployment files without a separate deployment decision.

---

## 11. Verification Strategy

Run after each work unit:

```bash
cd D:/hermes_workspace/BatePontosPadrao
npm run build
npm run build:backend
cd backend && npm test -- --runInBand
cd ../frontend && npm run lint
```

Add focused tests for:

- tenant isolation;
- admin/super-admin role boundaries;
- inhabilitated read-only behavior;
- feriado/Faltou state transitions;
- class lifecycle transition matrix;
- professor ownership and batch diary transaction;
- import validation, duplicate handling, rollback, and tenant assignment;
- worked-hours and timezone calculations.

### Manual QA matrix

Create test accounts for:

1. super admin;
2. tenant administrator;
3. active collaborator;
4. inhabilitated collaborator;
5. collaborator with Professor cargo;
6. professor assigned to a different tenant/class.

Execute at minimum:

- mark/edit/export attendance as active collaborator;
- attempt each mutation as inhabilitated collaborator;
- mark Feriado as collaborator/admin according to the approved policy;
- mark/unmark Faltou as admin and attempt it as collaborator;
- create normal/cyclic classes;
- close normal/cyclic classes with invalid and valid justifications;
- complete all cyclic lessons and restart the cycle;
- try to restart incomplete/normal/closed classes;
- batch-save professor diary with one invalid class item;
- import valid, empty, duplicate, malformed, oversized, and cross-tenant course files;
- verify BPP branding, subscription gates, super-admin dashboard, Stripe pages, and existing reports still work.

### Database verification

Before production deployment:

```bash
cd D:/hermes_workspace/BatePontosPadrao/backend
npx prisma migrate status
npx prisma validate
npx prisma generate
```

Apply migrations first in a disposable Neon branch, then in staging, then production. Verify row counts and sample tenant ownership before and after migration.

---

## 12. Recommended Delivery Order

1. Work Unit 0 — baseline/source confirmation.
2. Work Unit 1 — lifecycle schema migration.
3. Work Unit 2 — attendance state enforcement.
4. Work Unit 3 — lifecycle API/UI.
5. Work Unit 4 — professor module and batch diary.
6. Work Unit 5 — Excel imports.
7. Work Unit 6 — calculation/timezone hardening.
8. Work Unit 7 — profile endpoint and test-baseline cleanup.
9. Work Unit 8 — source-fix review and cleanup.
10. Full verification and manual QA.

Keep each work unit independently deployable where possible. Database migrations must land before code that reads the new fields. Do not combine the large professor UI and Excel import into one unreviewable change.

---

## 13. Risks, Trade-offs, and Open Decisions

### Risks

- `BatePontosPadrao` has different tenant relations and response conventions than the source branch; wholesale copying can leak data across companies.
- The target schema already contains some source fields, but the migration history does not prove that every deployed database contains them.
- A client-only 10-minute timeout is not a security boundary; backend refresh/session invalidation must enforce the policy.
- Excel imports can exhaust Neon/serverless timeouts if every lesson uses a separate database round trip.
- Existing target pages use a light branded design while source pages use a dark design; copying source JSX would create a visual regression.
- The source branch includes a complete Netlify Functions + Neon serverless deployment, but BatePontosPadrao currently deploys its backend on Render. Porting deployment files and dependencies without an explicit decision could break the existing production topology.

### Decisions to confirm before implementation

1. Is the 10-minute rule an absolute session lifetime, or inactivity timeout? The source code calls it inactivity but implements an absolute timer.
2. Should inhabilitated users be able to export their attendance mirror, or only view it in the browser?
3. Should `Professor` remain a Cargo-based capability in BatePontosPadrao, or become a first-class role? The target currently models it through cargo/relationships.
4. For existing-course Excel import, should duplicate lesson numbers reject the entire file or update existing lessons? The safe default is reject-all.
5. Should closing a class be reversible? The source branch adds close and cycle-reset operations, but not a general reopen operation.
6. Should source SQL/migration artifacts be normalized into the target's existing Prisma migration/RLS strategy, or should a separate deployment script be maintained? Prefer Prisma migration plus a bootstrap SQL mirror.
7. Should BatePontosPadrao remain on Render for the backend? The recommended default is yes; the source's Netlify serverless deployment should be treated as an alternative architecture, not an automatic feature port.

---

## 14. Definition of Done

- All P0 and P1 capabilities are implemented with tenant-aware backend enforcement.
- Profile self-editing is either implemented or explicitly excluded with a documented product decision.
- No source-only dark UI or single-tenant assumptions have been copied into BatePontosPadrao.
- Prisma migration status is clean in staging and production.
- Backend build, frontend build, lint, automated tests, and manual QA matrix pass.
- Existing multi-tenant, branding, subscription, Stripe, super-admin, attendance, and report flows remain functional.
- Documentation is updated in `docs/API.md`, `docs/DATABASE.md`, `docs/FRONTEND.md`, and `docs/DEVELOPMENT.md` with the final endpoint and migration contracts.
- The implementation is split into reviewable work units and each work unit has evidence of verification.
