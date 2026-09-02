# Exploration: audit-remediation-2026

> SDD change `audit-remediation-2026` for **BatePontosPadrao** (`D:/hermes_workspace/BatePontosPadrao`).
> Mode: OpenSpec. Scope: read-only repository investigation plus this artifact. No production source files were modified.

## Current State

- Repository layout is a root orchestrator plus `backend/` (Express + Prisma + Jest) and `frontend/` (React + Vite). `openspec/config.yaml` exists, but `openspec/specs/` is currently absent, so this change must treat the remediation plan and current codebase as the immediate source material for proposal/spec work.
- Two older OpenSpec changes already exist: `openspec/changes/bugfix-2026-07-25/` and `openspec/changes/jumper-functional-parity/`. They must remain untouched.
- The backend already contains several parity-era features that the remediation plan references as if they were pending: `empresa.controller.ts`, `empresa.routes.ts`, `middlewares/assinatura.ts`, per-company timezone support in `ponto.controller.ts`, and broad Jest coverage for auth/ponto/admin flows.
- Security-critical findings from the remediation plan were confirmed in live code:
  - `backend/src/controllers/auth.controller.ts` `resetarSenha` uses `findUnique({ id })` with no `empresaId` scope and no admin-target restriction.
  - `backend/src/server.ts` applies `loginLimiter`, but no dedicated limiter to `/api/auth/admin/reset-password`.
  - `backend/src/server.ts` imports `exigirAssinaturaAtiva`, but `admin.routes.ts`, `ponto.routes.ts`, `professor.routes.ts`, and protected `empresa.routes.ts` do not mount it.
  - `backend/src/controllers/auth.controller.ts` `refreshToken` returns only a new access token; the persisted refresh token is not rotated.
  - `backend/src/controllers/ponto.controller.ts` `marcarPonto` still performs read-then-update without a conditional write guard.
  - `backend/src/server.ts` still allows arbitrary `*.trycloudflare.com` and `*.cloudflareaccess.com` origins.
  - `backend/src/routes/admin.routes.ts` uses multer memory storage with file-size limit only; there is no `.xlsx` `fileFilter`.
- Secret-handling issues from the remediation plan were also confirmed:
  - `create_render_service.cjs` and `create_render_service.js` are still present in the repository root.
  - `README.md` still references those files, so ticket 0.2 affects documentation as well as deletion.
  - `backend/prisma/seed.ts` still falls back to public default `SEED_ADMIN_PASSWORD || 'Admin@123'`.
- Some later remediation items are already grounded in current code rather than hypothetical future work:
  - `backend/src/routes/stripe.routes.ts` really does declare `GET /status` twice; the second route is unreachable.
  - `backend/src/controllers/superadmin.controller.ts` `listarEmpresas` really is an N+1 pattern (`1 + 2N` counts).
  - `frontend/src/pages/EmpresaConfigPage.tsx` exists and still has mouse-first upload UI and unlabeled form controls that match the accessibility concerns.
  - `frontend/src/services/api.ts` stores only the refreshed access token, so refresh-token rotation requires a coordinated frontend contract change.
- Test baseline is stronger than the older parity exploration reported:
  - `cd backend && npm test -- --runInBand` passed: **27/27 suites, 305/305 tests**.
  - `cd frontend && npm run build` passed.
  - There is still no dedicated Stripe test suite in `backend/src/__tests__/`.
- Dependency baseline shows the remediation plan is justified but should be prioritized carefully:
  - Backend `npm audit --json` reports **15 vulnerabilities**; direct items include `exceljs`, `express`, and `morgan`.
  - Frontend `npm audit --json` reports **14 vulnerabilities**; direct items include `axios`, `react-router-dom`, `vite`, and `xlsx`.
  - Repo search found no source usage of frontend `xlsx`, backend `serverless-http`, or frontend `@stripe/react-stripe-js`, which supports the removal/evaluation tickets.

## Affected Areas

- `REMEDIATION_PLAN.md` — execution order, acceptance criteria, and explicit human/manual gates.
- `backend/src/controllers/auth.controller.ts` — `resetarSenha` tenant scope, admin-target rules, refresh-token rotation.
- `backend/src/server.ts` — rate limiting, CORS policy, route middleware order.
- `backend/src/routes/admin.routes.ts` — subscription gate mounting and Excel upload filtering.
- `backend/src/routes/ponto.routes.ts` — subscription gate mounting for attendance APIs.
- `backend/src/routes/professor.routes.ts` — subscription gate mounting for professor diary APIs.
- `backend/src/routes/empresa.routes.ts` — protected-route-only subscription gate without breaking `GET /empresa/config`.
- `backend/src/controllers/ponto.controller.ts` — race protection in `marcarPonto`, partial-edit consistency in `editarPonto`.
- `backend/src/controllers/admin.controller.ts` — repeated tenant-scope patterns and admin protection logic reused by auth fixes.
- `backend/src/controllers/stripe.controller.ts` and `backend/src/routes/stripe.routes.ts` — trial-period config, dead route cleanup, and missing test coverage.
- `backend/prisma/seed.ts` — production-safe seed password enforcement.
- `backend/src/middlewares/errorHandler.ts` — currently generic `Error` falls through to 500, which matters for multer `fileFilter` rejection behavior.
- `backend/src/controllers/superadmin.controller.ts` — `listarEmpresas` N+1 counts and duplicated financial filters.
- `frontend/src/services/api.ts` — must persist the rotated refresh token, not just the access token.
- `frontend/src/pages/EmpresaConfigPage.tsx` — keyboard access and label wiring for the upload area and settings form.
- `frontend/src/components/ui.tsx` and multiple pages under `frontend/src/pages/` — accessibility fixes in Phase 7.
- `create_render_service.cjs`, `create_render_service.js`, `README.md` — secret-removal follow-through in Phase 0.

## Approaches

1. **Risk-first chained implementation** — Execute the remediation plan in security/dependency order, but slice the work into reviewable units that preserve the phase sequence.
   - Pros: Aligns with the explicit plan, keeps critical exposure reduction first, and matches the 400-line review-budget guard by using chained PRs.
   - Cons: Requires disciplined coordination across backend, frontend, docs, and manual operators; several tickets are blocked on business decisions.
   - Effort: High.

2. **Backend-first stabilization, then UX/dependency cleanup** — Land Phases 0-4 and 6 first, defer most of Phase 7 and optional dependency work until the core backend contract is hardened.
   - Pros: Faster risk reduction for auth, tenancy, subscription gating, CORS, and upload attack surface.
   - Cons: Leaves accessibility debt and some dependency findings open longer; still needs one frontend change for refresh-token rotation.
   - Effort: Medium/High.

3. **Large combined remediation PR** — Implement all phases in one branch and one review cycle.
   - Pros: Minimal branch management.
   - Cons: Violates the review-workload guard, mixes manual/business gates with code changes, and makes rollback and verification much harder.
   - Effort: High with high regression risk.

## Recommendation

**Recommend Approach 1: risk-first chained implementation.** The change is too broad for a single PR, and several tickets create contract edges that should be reviewed independently.

Suggested reviewable work units:
1. **WU-0 Secrets and prerequisites** — track manual completion of 0.1 and 0.3, remove committed secret scripts plus README references in 0.2.
2. **WU-1 Auth hardening** — tickets 1.1, 1.2, and 1.4 together, because reset-password scope, limiter, and refresh rotation all touch auth contracts and require frontend refresh storage updates.
3. **WU-2 Subscription enforcement** — ticket 1.3 only, after product approval; this will likely require widespread Jest mock adjustments and should stand alone.
4. **WU-3 Attendance integrity** — tickets 1.5 and 2.1 together, because both change point-marking/edit semantics and can share `ponto` regression coverage.
5. **WU-4 Perimeter hardening** — tickets 2.2 and 2.3 plus any required error-handler refinement.
6. **WU-5 Shared backend cleanup** — tickets 3.1, 3.2, and 3.3, but only if each file change is tested incrementally as the plan requires.
7. **WU-6 Configuration and docs** — tickets 3.4, 4.1, 4.2, 4.4.
8. **WU-7 Test/dependency cleanup** — tickets 6.1, 8.1, 8.2, 8.3, 8.4, 8.5.
9. **WU-8 Accessibility and staging QA** — Phase 7 plus 7.5 once a safe staging environment exists.

Decision lines for downstream planning should be:
- Decision needed before apply: **Yes**
- Chained PRs recommended: **Yes**
- 400-line budget risk: **High**

## Risks

- **Manual dependency risk:** Tickets 0.1 and 0.3 cannot be completed by the coding executor; merge timing must respect secret rotation and PAT revocation.
- **Product/legal gate risk:** Ticket 1.3 needs product approval; ticket 4.3 is blocked until a real DPO contact is provided; ticket 2.2 depends on whether Cloudflare tunnel support is still required.
- **Contract-change risk:** Ticket 1.4 changes `/api/auth/refresh` response shape and will break automatic session renewal unless `frontend/src/services/api.ts` is updated in the same work unit.
- **Test-churn risk:** Ticket 1.3 will likely break many existing route tests until subscription mocks are added consistently.
- **Middleware-order risk:** Rate limiters and subscription gates must be mounted before route registration; a correct implementation can still fail if inserted in the wrong order.
- **Error-path risk:** Multer `fileFilter` rejection currently appears likely to surface as a 500 because `errorHandler.ts` only special-cases Zod, AppError, and Prisma errors.
- **Ops/config risk:** Ticket 4.1 is safe only if Render already carries the production origins in `CORS_ORIGINS`; ticket 4.4 needs a non-production proof run so the real seed path is not tested against a live database.
- **Staging gap:** Phase 7.5 cannot be honestly closed until a non-production backend database exists; the current repo points automated work away from live verification.

## Ready for Proposal

**Yes.** Tell the user that the repository is ready for proposal and tasking, but the implementation phase must explicitly track four decision gates before apply: secret rotation completed, subscription-gate product approval, Cloudflare tunnel policy, and legal DPO contact. Also tell the user that the current automated baseline is healthy for backend/frontend build verification, but Stripe coverage and staging QA are still missing and should be planned as explicit work units.