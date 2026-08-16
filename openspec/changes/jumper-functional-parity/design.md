# Design: Jumper Functional Parity

## Technical Approach

Layered strict-TDD port of jumper_bate_pontos @399bf54 into multi-tenant BatePontosPadrao as *complement + adaptation*: every ported behavior keeps `empresaId` JWT scoping, the `{sucesso, dados}` envelope, `AppError` contracts, Stripe, RLS, Render+Netlify. Work units: (0) Jest baseline, (1) migration, (2) auth/session, (3) ponto, (4) lifecycle/professor, (5) Excel, (6) frontend, (7) regression. Source serverless deployment stays excluded.

## Architecture Decisions

| # | Decision | Choice | Alternatives | Rationale |
|---|----------|--------|--------------|-----------|
| D1 | Backend 10-min session | Access JWT carries `loginAt` (minted at login, carried on refresh); `autenticar` 401s when `now-loginAt ≥ 600000` (missing → expired); `refreshToken` 401s when `now - sessao.criadoEm ≥ 600000`, invalidates Sessao; env `JWT_ACCESS_EXPIRY=10m` | Client timer; access-only; sliding | `Sessao.criadoEm` anchors login; no schema change; old JWTs → re-login |
| D2 | Migration ordering | One additive migration: turma lifecycle cols, drifted-field reconciliation, idempotent TurmaAula backfill `WHERE NOT EXISTS (turma_id, aula_id)` | `db push`; one-off script | Fresh `migrate deploy` must match schema.prisma; row-level RLS unaffected |
| D3 | Tenant boundaries | Queries filter `empresaId` from JWT; mutations use `findFirst({id, empresaId})`; super_admin exempt; totals backfilled on read | Unscoped source copies | Source single-tenant; cross-company leak is top spec risk |
| D4 | Professor derivation | `temCargoProfessor(userId, empresaId)`: active FuncionarioCargo on Cargo named like 'professor', same empresa; computed at login/refresh; `'professor'` only in JWT | DB enum; client flag | Enum unchanged; token-derived per spec; empresa-scoped |
| D5 | Inhabilitado placement | `exigirHabilitado` after `autenticar` on all writes (ponto writes, professor PUTs, profile PATCH, password change); reads/exports and professor GET diary open; `toggleInhabilitado` (no admin, no self) invalidates Sessao | Source gap (PUTs ungated) | Inhabilitado read/export-only |
| D6 | Excel atomicity | multer + xlsx; whole-file pre-validation (dups → 422; DB overlap → reject; curso-name → 422; empresa check) before one `$transaction` | Partial writes | Duplicates reject whole file; nothing persists on failure |
| D7 | Envelopes | New endpoints use `{sucesso, dados}` / `{sucesso:false, codigo, mensagem}`; source arrays/`{error}` adapted | Copy source | Target contract consistency |
| D8 | Frontend flow | AuthContext: login stores `loginAt`; restore checks age; 15 s interval → logout; `UsuarioLogado` += inhabilitado/professor/telefone; ProtectedRoute whitelist before role check; `/professor/*` routes | Source useState AuthContext | Preserve authState machine, subscription, branding |

## Data Flow

    login → JWT{loginAt, tipo, inhabilitado} → localStorage(loginAt)
      autenticar: verify + age(loginAt) → 401; refresh: age(sessao.criadoEm) → 401
    Excel: upload → parse → prevalidate(whole file) → $transaction → envelope

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `backend/prisma/{schema.prisma, migrations/…_jumper_functional_parity/migration.sql}` | Modify/Create | Turma lifecycle cols; D2 reconciliation + backfill |
| `backend/src/middlewares/auth.ts`, `controllers/auth.controller.ts`, `routes/auth.routes.ts` | Modify | AuthPayload, exigirHabilitado/exigirProfessor, loginAt check; derivation; `atualizarPerfil` |
| `backend/src/utils/{timezone,calcularTotal,professor}.ts` | Create | Ports + fusoHorario; empresa-scoped professor |
| `backend/src/controllers/{ponto,admin,pedagogico,excel}.controller.ts`, `routes/{ponto,admin}.routes.ts` | Modify | feriado/faltou, marcarFaltou, toggleInhabilitado, lifecycle, imports, guards |
| `backend/src/controllers/professor.controller.ts`, `routes/professor.routes.ts`, `server.ts` | Create/Modify | Diary list/detail/batch; mount `/api/professor` |
| `backend/{package.json,tsconfig.json,jest.config.js}`, `src/__tests__/*` | Modify/Create | multer/xlsx; jest types; testMatch + ignore `/dist/`; WU2–WU5 suites |
| `frontend/src/{contexts/AuthContext,components/ProtectedRoute,App}.tsx` | Modify | Timer, whitelist, professor routes |
| `frontend/src/pages/{EspelhoPage,TrocaSenhaPage,GestaoUsuariosPage,TurmasPage,CursosPage,AulasPage,DashboardColaborador}.tsx`; `pages/{ProfessorTurmasPage,ProfessorTurmaDetailPage}.tsx` | Modify/Create | Chips, phone, toggle, lifecycle/import UI, banner; progress %, batch save |

## Interfaces / Contracts

- `AuthPayload.tipo` += `'professor'`; `inhabilitado` (old → false); `loginAt?` (missing → 401).
- Professor: `GET /turmas`, `GET /turmas/:id` → `{sucesso, dados}` (aberta, scoped); `PUT …/aulas/batch` `{aulas}` → transaction; `PUT …/aulas/:aulaId` → `{sucesso, dados}`.
- `PATCH /auth/profile` `{telefone}`; `PATCH /ponto/faltou/:id` (admin/super); `PATCH /admin/usuarios/:id/inhabilitado`; `PATCH /admin/turmas/:id/fechar` `{justificativa}`; `POST …/reiniciar-ciclo`; `POST /admin/cursos/importar-excel` (multipart).

## Testing Strategy

| Layer | What | How |
|-------|------|-----|
| WU0 | jest globals, stale dist excluded | `npm test` green |
| WU1 | fresh `migrate deploy`; rerun-safe | `migrate reset`; rerun backfill → no dup rows |
| WU2 | timezone, calcularTotal, temCargoProfessor, loginAt expiry, exigirHabilitado, profile | Jest + mocked Prisma; Date.now mocking |
| WU3 | feriado/faltou combos, admin-only faltou, cross-company 403, backfill idempotent | Unit/supertest |
| WU4 | auto TurmaAula, fechar no-reopen, reiniciar guards, batch atomicity/ownership, inhabilitated read-only | Unit/supertest |
| WU5 | duplicate whole-file, overlap, curso-name 422, cross-empresa, rollback | Unit (in-memory buffers)/supertest |
| WU6 | build + QA checklist (session, guards, chips, imports, professor) | `tsc -b && vite build`; vitest out of scope |
| WU7 | full suite + build + deploy dry-run | `npm test`, `tsc`, `migrate deploy` |

## Threat Matrix

N/A — changes HTTP application routing only; introduces no shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary.

## Migration / Rollout

One additive migration (D2) via existing `render.yaml` `migrate deploy`. Rollback: revert each slice; migration stays additive; restore DB only if required. `JWT_ACCESS_EXPIRY=10m` is a Render env change. Delivery `ask-on-risk`; forecast: chained PRs, 400-line risk High.

## Open Questions

None blocking.
