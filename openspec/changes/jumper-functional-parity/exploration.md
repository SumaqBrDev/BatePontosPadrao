# Exploration: jumper-functional-parity

> SDD change `jumper-functional-parity` for **BatePontosPadrao** (D:/hermes_workspace/BatePontosPadrao).
> Functional reference: **jumper_bate_pontos @ origin/despliegue_netlify, commit 399bf54** ("fix: remove unused import to fix build").
> Mode: hybrid. Scope: read-only investigation + this artifact. No production code modified.

## 1. Current State

### Target (BatePontosPadrao)
- Monorepo: root orchestrator (`concurrently`), `backend/` (Express 4.19 + TS 5.6 strict + Prisma 5.22 + Stripe 22 + serverless-http v3), `frontend/` (React 19 + Vite 8 + Tailwind 4 + zod 4 + xlsx).
- Multi-tenant: `empresa_id` on every entity, `Empresa` + `ConfiguracaoEmpresa` (per-company `fusoHorario`), RLS migrations, `super_admin` role, Stripe subscription gate (`middlewares/assinatura.ts` + `ProtectedRoute` admin subscription redirect).
- Backend routes mounted: `/api/auth`, `/api/ponto`, `/api/admin`, `/api/stripe`, `/api` (empresa), `/api/super`, `/api/public`. **No `/api/professor`.**
- Pedagogical module exists and is admin-only (`controllers/pedagogico.controller.ts`, 562 lines, mounted under `/admin`): cursos, turmas, aulas, cargos, FuncionarioCargo, ProfessorCurso CRUD, all scoped by `getEmpresaId(req)`.
- Schema already contains `Usuario.inhabilitado`, `Usuario.telefone`, `RegistroPonto.feriado`, `RegistroPonto.faltou`, `TurmaAula` (concluida, dataRealizacao, marcadaPor, desmarcadaPor). **Turma has NO `status`/`tipo`/`justificativaFechamento`/`fechadaEm` fields.**
- **Schema/migration drift**: the 4 migrations (`20250715000000_init_multi_empresa` … `20250716000002_update_rls_functions`) do **not** contain `inhabilitado`, `telefone`, `feriado`, `faltou` anywhere, and `init_multi_empresa` only creates `tb_empresas`/`tb_configuracoes_empresa` and ALTERs pre-existing tables (base tables were created out-of-band, presumably `prisma db push`). `render.yaml` runs `npx prisma migrate deploy` — a fresh deploy would produce a DB missing those columns and crash the Prisma client.
- `criarTurma` (target) does **not** auto-create `TurmaAula` rows for course aulas (source does). Existing turmas have no progress rows.
- Jest baseline is **red**: `tsconfig.json` has `types: ["node"]` (no jest), so ts-jest reports `TS2304: Cannot find name 'expect'`/`TS2593: it`; additionally stale compiled suites `backend/dist/__tests__/*.test.js` are picked up (jest default testMatch) → "2 failed, 2 passed, 4 total" with 7 tests passing. This is a **prerequisite work item**.
- Deploy: `render.yaml` (backend, `migrate deploy` + tsc) + `netlify.toml` (frontend-only SPA, no functions). `frontend/.netlify/netlify.toml` is the frontend site config.

### Source reference (jumper @ despliegue_netlify)
- Single-tenant; **no** `empresaId`, **no** Stripe, **no** super_admin. Response envelope is inconsistent (`{sucesso, dados}` for auth/ponto; bare arrays and `{error}` for many admin endpoints).
- Netlify serverless backend deployment (`netlify/functions/api.ts`, `@netlify/functions`, `@neondatabase/serverless`, `serverless-http` v4, `netlify.toml` with functions + `/api/*` redirect) — **EXCLUDED from parity**; target Render/Netlify architecture is preserved.
- Key behaviors to port (verified by reading the branch):

| Parity area | Source behavior (399bf54) | Target gap |
|---|---|---|
| 10-min absolute session | Frontend `AuthContext`: `SESSION_DURATION_MS = 10*60*1000`, `loginAt` in localStorage set at login, check on mount + every 15 s, hard logout + redirect. **Backend has no absolute rule** (JWT access 15 m default, refresh 7 d) | No timer, no `loginAt` anywhere |
| Inhabilitado read/export-only | `exigirHabilitado` middleware (403) applied to mutating ponto routes (`/marcar`, `/adicionar-dia`, `/editar/:id`); GET `/hoje`, `/espelho`, `/exportar*` stay open. `toggleInhabilitado` admin endpoint (blocks: administrador target, self). Login/refresh payload + response carry `inhabilitado`. Invalidation of active sessions on inabilit. Frontend: `ProtectedRoute` whitelist (`/dashboard`, `/espelho`, `/trocar-senha`) + banner in `DashboardColaborador` + toggle UI in `GestaoUsuariosPage` | No `inhabilitado` in AuthPayload/response; no middleware; no toggle endpoint/UI; no whitelist |
| Inhabilitated professor read-only diary | **Source gap**: `professor.routes.ts` uses only `autenticar` + `exigirProfessor` (temCargoProfessor); mutating lesson routes are NOT gated by `exigirHabilitado`. Parity decision is stricter than source: professor mutation routes must add `exigirHabilitado` (GET turmas stay open) | No professor routes at all |
| Derived Professor role | `utils/professor.ts::temCargoProfessor(userId)` — active `FuncionarioCargo` on a cargo whose `nome` contains 'professor' (case-insensitive). Login/refresh compute `tipoFinal = 'professor' | usuario.tipo`. `'professor'` exists **only in JWT**, never persisted (enum is administrador/colaborador). `exigirAdmin` requires `tipo === 'administrador'` (professor can't admin). Frontend unions include `'professor'`; routes `/professor/*` with `allowedRoles={['professor']}`. Protected cargos list `['Professor','Recepção','Orientação','Telemarketing']` cannot be created/edited/deleted from UI | Target `AuthPayload.tipo` is `super_admin | administrador | colaborador`; no derivation, no professor routes |
| Feriado / Faltou | `editarPonto` accepts `feriado` (+`justificativa` ≥10 chars): `feriado=true` clears all times+total, `feriado=false` unmarks; audit HistoricoEdicao. Colaborador cannot edit a day marked `faltou` (admin-only). `marcarFaltou` (admin): `faltou=true` clears times+total; `faltou=false` unblocks. UI: EspelhoPage chips (red Faltou / amber Feriado), feriado edit path skipping time validation | Fields exist in schema only; no controller support, no UI |
| Turma lifecycle | Turma gains `status` ('aberta'|'fechada'), `tipo` ('normal'|'ciclica', default ciclica), `justificativaFechamento`, `fechadaEm`. `createTurma` sets status 'aberta' + tipo and auto-creates TurmaAula rows for all course aulas (transaction). `getTurmas?status=` filter. `updateTurma` blocks course change if any aula concluida; overlap/schedule validation (Mon–Fri 09:00–20:00, lunch 12:30–13:30, Sat 08:00–12:00, max 2 h). `deleteTurma` blocks if any aula concluida. `fecharTurma` (admin, justificativa ≥10, no re-close). `reiniciarCicloTurma` (only `tipo='ciclica'`, NOT fechada, ALL aulas concluida → reset concluida/data/marcadaPor/desmarcadaPor). **No reopen endpoint** — closed stays closed (matches decision) | No status/tipo fields; no fechar/reiniciar endpoints; no TurmaAula creation on create; no UI for fechamento/ciclo |
| Professor progress + batch diary | `professor.controller.ts`: getTurmasByProfessor (ativo + status 'aberta', include curso + turmaAulas.aula), getTurmaByIdByProfessor, updateTurmaAulaStatus (single), updateTurmaAulasBatch (`$transaction(array)` — Neon-friendly array transaction; where includes `id + turmaId`). Routes: GET `/turmas`, GET `/turmas/:id`, PUT `/turmas/:turmaId/aulas/batch`, PUT `/turmas/:turmaId/aulas/:aulaId`. Frontend: `ProfessorTurmasPage` + `ProfessorTurmaDetailPage` (local state diff → batch PUT; progress `X de Y aulas (Z%)`, dataRealizacao shown) | Nothing exists in target |
| Excel imports | multer memoryStorage + `xlsx` (backend). `POST /admin/cursos/importar-excel` (create course, first sheet, sequential aula numbers = row index+1, curso-name uniqueness 422). `POST /admin/cursos/:id/importar-excel` (import into existing course; duplicate `Aula` numbers **in the file → reject whole file**; overlap with existing DB numbers → reject). UI in `AdminCursosPage` (new-course modal + per-course import) | Target backend has no multer/xlsx (frontend has xlsx); excel.controller is exceljs export-only |
| Profile phone editing | `PATCH /auth/profile` zod `telefone: ^\d*$` optional/nullable → update + return; `TrocaSenhaPage` phone field + `updateUsuario` context sync; admin `GestaoUsuariosPage` phone field (digits-only regex) on create/edit | No `/auth/profile` endpoint; no phone field in UI |
| Timezone/total backfill | `utils/timezone.ts` (nowBRT, toBRTDateString, toUTCNoon — noon-UTC invariant, toTimeTzString `-03:00`; fixed UTC-3, no DST since 2019) + `utils/calcularTotal.ts` (extracted; HH:mm:ss total, lunch subtraction) + **on-the-fly backfill** in `obterEspelho` and `obterRelatorioDetalhado`: rows with horaEntrada+horaSaida but no total are recomputed and persisted. `marcarPonto`/`editarPonto` recompute total. `timezone.test.ts` (4 tests, Date.now mocking) | Target `ponto.controller.ts` has no timezone utils module, no `calcularTotal`, no backfill; inline total logic unknown/absent. Target has per-company `ConfiguracaoEmpresa.fusoHorario` — adapt timezone source to company config with `America/Sao_Paulo` default |
| Regression-test configuration | `timezone.test.ts` + `editarPonto.test.ts` (Prisma-mocked supertest pattern) + errors/server suites; `tsconfig` has **no** `types` restriction (jest globals resolve) | Red baseline: tsconfig `types:["node"]` kills jest globals; stale `dist/__tests__/*.test.js` double-run |

## 2. Affected Areas (target files)

Backend:
- `backend/prisma/schema.prisma` — add `Turma.status` (`String @default("aberta")`), `Turma.tipo` (`String @default("ciclica")`), `Turma.justificativaFechamento`, `Turma.fechadaEm`.
- `backend/prisma/migrations/<new>` — new migration: turma columns + **reconciliation of the drifted fields** (`inhabilitado`, `telefone`, `feriado`, `faltou` as `ADD COLUMN IF NOT EXISTS` so fresh `migrate deploy` works) + **data backfill**: create `TurmaAula` rows for existing active turmas (source parity requires progress rows).
- `backend/src/middlewares/auth.ts` — extend `AuthPayload` with `inhabilitado: boolean` and `'professor'` union; add `exigirHabilitado` middleware.
- `backend/src/controllers/auth.controller.ts` — login/refresh: derived professor (`temCargoProfessor`), `inhabilitado` + `telefone` in response; add `atualizarPerfil` (`/auth/profile`).
- `backend/src/routes/auth.routes.ts` — add `PATCH /profile`.
- `backend/src/utils/timezone.ts` (new), `backend/src/utils/calcularTotal.ts` (new) — port + adapt to per-company fusoHorario.
- `backend/src/utils/professor.ts` (new) — `temCargoProfessor(userId)` **scoped by empresaId** (target Cargo has empresaId; source doesn't).
- `backend/src/controllers/ponto.controller.ts` — feriado handling in `editarPonto` (clear times on true, unmark on false, block `faltou` days for non-admin), `marcarFaltou` (admin), timezone utils + total recompute + on-the-fly backfill in `obterEspelho`.
- `backend/src/routes/ponto.routes.ts` — `exigirHabilitado` on `/marcar`, `/adicionar-dia`, `/editar/:id`; add `PATCH /faltou/:id` (admin gate inside controller; super_admin allowed per target pattern).
- `backend/src/controllers/admin.controller.ts` — `listarUsuarios` select += `inhabilitado`, `telefone`, `funcionarioCargos.cargo`; `criarUsuario`/`atualizarUsuario` telefone + cargosIds; add `toggleInhabilitado` (admin; cannot target administrador; cannot self; invalidate sessions on inabilit); keep empresa scoping.
- `backend/src/controllers/pedagogico.controller.ts` — `criarTurma`: status/tipo + auto-create TurmaAula rows (transaction); `atualizarTurma`: course-change guard (aulas concluidas), schedule/overlap validation parity; `desativarTurma`: guard when aulas concluidas; `listarTurmas`: `?status=` filter; add `fecharTurma`, `reiniciarCicloTurma`.
- `backend/src/controllers/professor.controller.ts` (new) + `backend/src/routes/professor.routes.ts` (new) — turmas list/detail (status 'aberta', empresa-scoped), single + batch aula status; `exigirProfessor` middleware (temCargoProfessor) + `exigirHabilitado` on mutations.
- `backend/src/routes/admin.routes.ts` — add `/turmas/:id/fechar`, `/turmas/:id/reiniciar-ciclo`, `/usuarios/:id/inhabilitado`, `/cursos/importar-excel`, `/cursos/:id/importar-excel` (multer single 'file').
- `backend/src/controllers/excel.controller.ts` — new `importarCursoExcel` / `importarAulasExcel` (or new `excel-import.controller.ts`); duplicate-number → reject whole file (pre-validate before transaction); curso-name uniqueness; empresa scoping; target `{sucesso, dados}` envelope.
- `backend/src/server.ts` — mount `/api/professor`.
- `backend/package.json` — add `multer@^2.2.0`, `xlsx@^0.18.5`; dev `@types/multer`, `@types/xlsx`.
- `backend/tsconfig.json` — fix jest types (`"types": ["node","jest"]` or spec-only tsconfig).
- `backend/jest.config.js` — `testMatch: ["**/__tests__/**/*.test.ts"]` + `testPathIgnorePatterns: ["/node_modules/","/dist/"]` (kills stale-dist double-run).
- `backend/src/__tests__/` — new suites: `timezone.test.ts` (port), feriado/faltou rules, marcarFaltou admin-only, inhabilitado read-only guard, temCargoProfessor, turma lifecycle guards (fechar/reiniciar/delete-block), professor batch transaction, excel duplicate rejection, auth profile phone.

Frontend:
- `frontend/src/contexts/AuthContext.tsx` — 10-min absolute session (loginAt + 15 s interval + hard logout), `inhabilitado` + `'professor'` + `telefone` in `UsuarioLogado`.
- `frontend/src/components/ProtectedRoute.tsx` — inhabilitado whitelist (`/dashboard`, `/espelho`, `/trocar-senha`) before role check; professor role support.
- `frontend/src/App.tsx` — add `/professor/turmas`, `/professor/turma/:id` (allowedRoles ['professor']).
- `frontend/src/pages/TrocaSenhaPage.tsx` — telefone field → `PATCH /auth/profile` + `updateUsuario`.
- `frontend/src/pages/EspelhoPage.tsx` — feriado/faltou chips + feriado edit path (skip time validation) + faltou lock display.
- `frontend/src/pages/GestaoUsuariosPage.tsx` — inhabilitado toggle, telefone field (digits-only), cargos display.
- `frontend/src/pages/DashboardColaborador.tsx` — read-only banner for inhabilitado.
- `frontend/src/pages/TurmasPage.tsx` — status/tipo badge, fechar (justificativa modal), reiniciar-ciclo (confirm); admin aulas view (progress) or split into AdminTurmaAulasPage-style route.
- `frontend/src/pages/CursosPage.tsx` + `AulasPage.tsx` — Excel import UI (new course with optional .xlsx; import aulas into existing course).
- `frontend/src/pages/ProfessorTurmasPage.tsx` (new), `frontend/src/pages/ProfessorTurmaDetailPage.tsx` (new) — progress %, batch save, dataRealizacao display.

Deployment (preserved, **not** modified): `render.yaml`, `netlify.toml`, `frontend/.netlify/netlify.toml`, `backend/src/utils/prisma.ts` (serverless-http v3 stays), `middlewares/assinatura.ts`, Stripe stack.

## 3. Approaches

1. **Layered single-track implementation (recommended)** — 7 layers: (0) Jest baseline fix; (1) schema+migration (turma lifecycle columns + drift reconciliation + TurmaAula backfill); (2) backend foundation (timezone/calcularTotal/utils/professor, auth payload + derived role + inhabilitado + profile endpoint + exigirHabilitado); (3) ponto parity (feriado/faltou + backfill + guards); (4) pedagogical parity (turma lifecycle endpoints, fechar/reiniciar, professor controller+routes); (5) Excel imports; (6) frontend (session, guards, feriado/faltou, users, profile, turma lifecycle UI, professor pages, Excel UI); (7) regression tests + QA plan update. Strict TDD per layer (backend Jest).
   - Pros: reversible slices, testable per layer, migratable incrementally, reviewable (chained PRs); source files ported with local adaptations.
   - Cons: longest path; layer interdependencies (auth payload type flows into everything).
   - Effort: High.

2. **Big-bang port of source modules** — copy source controllers/utilities/pages and adapt in place.
   - Pros: fastest diff.
   - Cons: wholesale copy violates the adaptation rule (source is single-tenant, different envelope, different error contract, professor routes lack inhabilitado gate); exceeds 400-line review budget massively; high regression risk; migration drift not addressed.
   - Effort: Medium but High risk.

3. **Backend-first parity, frontend follow-up change** — split into two chained changes (API parity; UI parity).
   - Pros: cleanest review boundaries; backend contract can be spec'd before UI.
   - Cons: professor pages and session enforcement are inherently frontend; two spec cycles; temporary UX inconsistency.
   - Effort: High (two changes).

## 4. Recommendation

**Approach 1 — layered, strict-TDD, chained PR slices** (delivery strategy `ask-on-risk`; forecast belongs to sdd-tasks, but expect **Chained PRs recommended: Yes**, **400-line budget risk: High**). Rationale:

- Preserves target multi-tenant/Stripe/Render+Netlify architecture: every ported query gets `empresaId` scoping (source has none), every response uses the target `{sucesso, dados}` envelope + `AppError` contract, and the source Netlify-serverless deployment (`netlify/functions`, `@netlify/functions`, `@neondatabase/serverless`, serverless-http v4, source `netlify.toml`) is explicitly out of scope.
- Addresses the drift risk first: the new migration must reconcile `inhabilitado/telefone/feriado/faltou` (present in schema.prisma, absent from migration history) so `prisma migrate deploy` on Render yields a working DB.
- Turma lifecycle requires TurmaAula rows; existing turmas need a data backfill in the same migration.
- The derived `professor` role must be JWT-only (never persisted), scoped by empresa (cargo lookup must filter `empresaId`), with `exigirAdmin` unchanged and `exigirHabilitado` added to professor **mutation** routes (stricter than source, per product decision).
- 10-min session: frontend absolute timer (source) + backend enforcement (product decision "backend and frontend"): set access-token expiry ≤ 10 m and have `/auth/refresh` reject once elapsed-since-login ≥ 10 m (needs `loginAt` in JWT or a server-side login timestamp; design decision for sdd-design).
- Excel import: pre-validate duplicates in the whole file and reject before any write (single transaction), satisfying "any duplicate lesson number rejects the whole file" and avoiding orphan curso rows.
- Backfill-on-read (`obterEspelho`, `obterRelatorioDetalhado`) is acceptable (source does it), but timezone source must respect `ConfiguracaoEmpresa.fusoHorario` with `America/Sao_Paulo` fallback.

### Ready for Proposal
**Yes.** Tell the user: exploration mapped all 11 parity areas against real source @399bf54 and the real target; the target already carries the schema fields and the pedagogical base, so the change is *complement + adaptation*, not a copy; two prerequisites must be queued first — (a) Jest red baseline fix (tsconfig types + jest testMatch/ignore dist), (b) schema/migration reconciliation + TurmaAula backfill; expect chained PRs due to review-budget risk; delivery stays ask-on-risk.

## 5. Risks

1. **Schema/migration drift**: `inhabilitado/telefone/feriado/faltou` exist in schema.prisma but in no migration; fresh `prisma migrate deploy` (Render build) would crash on missing columns. Must ship a reconciliation migration. RLS policies (target migrations) must be respected when adding columns/backfilling rows.
2. **Existing turmas have no TurmaAula rows** — lifecycle (fechar/reiniciar/progress) would break for pre-existing data; requires migration-time backfill for active turmas.
3. **Derived 'professor' role** is not in the `TipoUsuario` DB enum — must never be persisted; frontend unions, `exigirAdmin`, super_admin flows, and subscription gate interactions all need explicit handling. Old JWTs without `inhabilitado` must default to false (undefined-safe).
4. **Inhabilitado × professor**: source does not gate professor mutations — the stricter target requirement adds `exigirHabilitado` to professor PUT routes; ensure GET/diary-read stays open for inhabilitated professors (read-only diary).
5. **Feriado/Faltou interplay**: `faltou` blocks collaborator edits; `feriado=true` clears times; both set `editado`/audit — combinatorial states need unit tests (editarPonto transaction pattern from source).
6. **Excel import atomicity**: duplicate-number rejection must happen pre-transaction; sequential numbering in `importarCursoExcel` (source) conflicts with the "duplicates reject whole file" rule for user-uploaded files that reuse numbers — define the rule for both flows in the spec (recommend: reject on any duplicate within the file for both flows).
7. **10-min absolute session** is client-side-only in source (message even says "inatividade"); product requires backend enforcement — refresh-token lifecycle and re-login UX must be designed (server-side loginAt or 10 m access token + refresh rejection).
8. **Backfill-on-read writes on GET** — concurrent duplicate writes possible (source accepts); keep idempotent single-row updates, consider `Promise.all` bounds for large months.
9. **Review-budget guard**: change will far exceed 400 added lines → sdd-tasks MUST forecast chained PRs; do not start apply unless strategy resolves (ask-on-risk default).
10. **Jest baseline is prerequisite**: ts-jest typecheck fails on `expect`/`it`; stale `dist/__tests__` double-run pollutes results — fix before writing any new tests, or new suites inherit the red state.

## 6. Excluded from Scope (explicit)

- Source Netlify serverless deployment: `netlify/functions/*`, `netlify.toml` (source), `@netlify/functions`, `@neondatabase/serverless`, `serverless-http` v4 bump.
- Source static data/scripts: `nuevo_module/Cursos.xlsx`, `backend/scripts/*`, `walkthrough.md`, `engram-export.json`, `backend/summary.md`.
- Target `openspec/config.yaml` and archived change `openspec/changes/bugfix-2026-07-25/` — preserved byte-for-byte (this change writes only `openspec/changes/jumper-functional-parity/`).
- No modification of Render/Netlify deployment manifests.
