# Proposal: Jumper Functional Parity

## Intent

Port functional parity from jumper_bate_pontos @399bf54 into multi-tenant BatePontosPadrao as complement + adaptation, preserving empresa scoping, Stripe, RLS, and Render+Netlify.

## Scope

### In Scope
- Jest baseline fix; reconciliation migration for drifted fields; Turma lifecycle columns; TurmaAula backfill.
- 10-minute session backend+frontend; JWT-only derived professor; inhabilitado read/export-only; `PATCH /auth/profile`.
- Feriado with justification and Faltou admin-only, including audit.
- Turma close/cyclic reset with no reopen; professor diary list/detail and batch updates.
- Atomic Excel course/lesson imports with whole-file duplicate rejection.
- Company-aware timezone and total backfill; frontend timer, guards, chips, toggles, professor pages, and import UI.

### Out of Scope
- Source Netlify Functions deployment and serverless dependencies.
- Changes to Stripe, RLS, super_admin, Render/Netlify manifests, legacy OpenSpec config, or archived changes.

## Capabilities

### New Capabilities
- `test-baseline-and-migration-safety`: green Jest; idempotent migration and backfill.
- `authentication-session-inhabilitado`: 10-minute session, derived professor, guards, and disable flow.
- `attendance-status-parity`: Feriado/Faltou rules and audit.
- `turma-lifecycle-professor-diary`: lifecycle, TurmaAula creation, professor batch diary.
- `excel-imports`: scoped atomic course/lesson imports.
- `profile-timezone-total`: phone editing, timezone, total calculation/backfill.
- `frontend-parity`: approved session, status, user, professor, and import workflows.

### Modified Capabilities
None.

## Approach

Layered strict TDD: baseline, migration, auth/utils, attendance, pedagogy, imports, frontend, and regression. Use empresa-scoped queries, target response/error contracts, and chained reviewable slices if the workload exceeds the delivery budget. Backend session enforcement uses token expiry and/or login-time rejection, finalized during design.

## Affected Areas

| Area | Impact | Description |
|---|---|---|
| Prisma schema/migrations | Modified | Lifecycle columns, drift reconciliation, backfill |
| Backend middleware/controllers/routes/utils | Modified/New | Auth, statuses, lifecycle, imports, professor API |
| Frontend contexts/components/pages | Modified/New | Session, guards, statuses, profile, professor, imports |

## Risks and Mitigation

- Migration drift can break fresh deploys: use additive migration and test `migrate deploy`.
- Professor role, old JWTs, and status combinations can regress: keep JWT-only derivation, undefined-safe defaults, and tests.
- Excel partial writes and large scope can fail review: pre-validate before transaction and split work units.

## Rollback Plan

Revert each implementation slice independently. Keep migration additive and backfill idempotent; restore the database only if operational rollback requires it.

## Dependencies

Source commit `399bf54`; Prisma migration compatibility; `multer` and `xlsx`; design decision for backend session enforcement.

## Success Criteria

- Jest baseline is green without stale `dist` suites.
- Fresh migration succeeds and existing turmas have progress rows.
- Session, inhabilitado, Feriado/Faltou, lifecycle, professor batch, Excel atomicity, profile, timezone, and totals pass automated tests.
- No cross-company data leakage; approved frontend workflows work end-to-end.