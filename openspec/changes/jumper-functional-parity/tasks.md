# Tasks: Jumper Functional Parity

## Review Workload Forecast

Estimated changed lines: ~1,400–1,800
400-line budget risk: High
Chained PRs recommended: Yes
Chain strategy: stacked-to-main
Delivery strategy: ask-on-risk
Decision needed before apply: Yes

### Work Units

| Unit | Goal | PR | Focused check | Runtime harness | Rollback boundary |
|---|---|---|---|---|---|
| 1 | Jest baseline + migration | 1 | `cd backend && npm test` | `prisma migrate deploy` on empty DB | Jest config + migration |
| 2 | Auth/session/profile | 2 | `npm test -- auth` | Login/refresh API flow | Auth files |
| 3 | Attendance | 3 | `npm test -- ponto` | Supertest test DB | Ponto files |
| 4 | Turma/professor | 4 | `npm test -- pedagogico` | Seeded turma API flow | Pedagogical files |
| 5 | Excel | 5 | `npm test -- excel` | Multipart in-memory buffers | Import files |
| 6 | Frontend | 6 | `tsc -b && vite build` | Manual QA; no frontend runner | Frontend files |
| 7 | Regression | 7 | Full tests + builds | Migration dry-run + QA | Verification only |

## Phase 1: Baseline and Migration (PR 1)

- [x] 1.1 RED/GREEN: enable Jest globals, ignore `backend/dist/`, remove stale compiled suites; verify `npm test` (4 suites/15 tests pass).
- [x] 1.2 RED/GREEN: add additive migration for Turma lifecycle fields, drifted columns, and idempotent `TurmaAula` backfill; rerun deploy without duplicates (migration applied; 8 rows before/after, 0 duplicates).

## Phase 2: Auth, Session, and Profile (PR 2)

- [x] 2.1 RED: test `loginAt` missing/expired, refresh `Sessao.criadoEm` expiry, and `Date.now` boundaries.
- [x] 2.2 RED: test empresa-scoped JWT-only Professor derivation and forged-role 403.
- [x] 2.3 RED: test `exigirHabilitado`, session invalidation, read/export access, and inhabilitado phone/password 403.
- [x] 2.4 GREEN/REFACTOR: update auth middleware/controller/routes, profile endpoint, professor utility, and envelopes. Administrators remain administrators; only colaboradores derive `professor`.

> WU2 scope note: timezone and total utilities remain for WU3; WU2 covers auth/session, professor derivation, inhabilitado guards, and active-user profile editing.

## Phase 3: Attendance (PR 3)

- [x] 3.1 RED: Feriado justification, Faltou admin-only, audit, and cross-company denial.
- [x] 3.2 GREEN: implement ponto routes/controller and idempotent total backfill.

## Phase 4: Turma and Professor (PR 4)

- [x] 4.1 RED: close/no reopen, cyclic reset guards, TurmaAula creation and dedupe.
- [x] 4.2 RED: scoped diary list/detail, non-professor denial, atomic batch and ownership.
- [x] 4.3 GREEN: update pedagogical/admin controllers, create professor controller/routes, mount API.

> WU4A remediation: TurmaAula tenant-safe unique constraint and dedupe, active Professor cargo validation, no-write rejected reset, and race-safe lifecycle transitions verified.
> WU4B remediation: Professor diary item validation — at least one of `concluida`/`dataRealizacao` per item, `dataRealizacao` must be a parseable ISO 8601 date/time, closed-turma diary writes rejected — invalid payloads return clean 422 before any DB access; atomic batch, ownership/empresa scoping, JWT-only professor guard, and audit fields preserved; 21 regression tests added (empty update, invalid dates, mixed valid+invalid batch with zero writes, closed turma, valid-date preservation, ownership). WU5 Excel and WU6 frontend remain pending.

## Phase 5: Excel (PR 5)

- [x] 5.1 RED: duplicate/overlap/malformed/cross-company rejection and rollback.
- [x] 5.2 GREEN/REFACTOR: add `multer`/`xlsx`, pre-validation, and one transaction.

> WU5 apply: routes wired in `admin.routes.ts` (`POST /cursos/importar-excel` and `POST /cursos/:id/importar-excel`, `exigirHabilitado` + `upload.single('file')`, static route registered before any `/cursos/:id`); controller verified. Two implementation fixes from test evidence: `numerosDuplicados` now returns duplicates in first-appearance order (was discovery order), and the exceljs `load` call casts via `unknown` to `ArrayBuffer` because `exceljs/index.d.ts` shadows Node's `Buffer` with a module-local `Buffer extends ArrayBuffer`. Focused WU5 suites: 35/35 pass (15 utils + 20 integration, mocked interactive `$transaction`); full suite: 17 suites/201 tests pass (baseline 15/166); `tsc --noEmit` clean; `prisma validate` OK; `git diff --check` clean. WU6 frontend and WU7 regression remain pending.

## Phase 6: Frontend (PR 6)

- [x] 6.1 Add absolute timer, role/inhabilitado state, route guards, and login redirect.
- [x] 6.2 Add status chips, admin toggles, active-user profile form, and hidden profile/password mutations for inhabilitados.
- [x] 6.3 Add professor pages, batch feedback, and Excel import feedback.

> WU6 apply: frontend only — no backend, legacy OpenSpec, Stripe/RLS, or deployment manifests touched. Compilation blockers fixed: `GestaoUsuariosPage` gained the missing `useAuth` import; `ProfessorTurmasPage` dropped unused `btnPrimary`/`usuario`; `AulasPage` now wires a `FileSpreadsheet`-iconed "Importar Excel" button and `ImportarAulasModal` posting `multipart/form-data` field `file` to `POST /admin/cursos/:id/importar-excel` (mirrors `CursosPage.ImportarCursoModal`), showing success count (`dados.importadas`) and surfacing 422 whole-file rejection messages (duplicates, overlap with existing aulas, malformed lines) with no partial state. Verified green: `cd frontend && npx tsc -b && npm run build` (1894 modules, vite build OK) and `git diff --check` clean. Live QA was completed later against a disposable Neon branch with backend/API and browser coverage; the remaining admin-list response defect was fixed and covered by regression test.

## Phase 7: Verification (PR 7)

- [x] 7.1 Run backend tests, frontend build, migration dry-run, and manual QA.
  - Final gates pass: backend 17 suites/202 tests, TypeScript, Prisma validate, frontend `tsc -b`/Vite build (1894 modules), shadow diff `No difference detected`, and disposable staging migration status up to date. Live API/browser QA covered admin, enabled professor, disabled collaborator, professor diary batch persistence, Excel success/rejection/atomicity, and admin inhabilitado toggle.
- [x] 7.2 Confirm no changes to legacy OpenSpec, Stripe/RLS, or deployment manifests.
  - Verified clean scope; migrations are versioned and staging is up to date after reviewed `migrate resolve` operations.
