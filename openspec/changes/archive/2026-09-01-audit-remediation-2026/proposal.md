# Proposal: Audit Remediation 2026

## Intent
Reduce security, tenancy, dependency, and accessibility risk through a risk-first remediation program.

## Scope
### In Scope
- Remove committed-secret helper scripts and README references; track manual JWT/PAT cleanup prerequisites.
- Harden reset-password tenant/admin scope, refresh-token rotation, subscription enforcement, attendance write/edit integrity, CORS, and `.xlsx` upload filtering.
- Clean risky defaults, duplicate routes, shared backend debt, dependency exposure, and related config/docs.
- Keep dependency/test cleanup plus accessibility and staging QA as chained later slices.

### Out of Scope
- Any edits to `bugfix-2026-07-25` or `jumper-functional-parity`.
- Automatic JWT/PAT rotation, remote cleanup, or history rewrite.
- Subscription enforcement before product approval.
- Cloudflare origin removal before tunnel-policy confirmation.
- Publishing a DPO contact before legal supplies it.
- ExcelJS replacement before an explicit keep/replace decision.

## Capabilities
### New Capabilities
- `audit-remediation-governance`: decision-gated execution across manual, legal, product, and environment blockers.
- `refresh-token-rotation`: single-use refresh renewal coordinated across backend/frontend storage.
- `subscription-enforcement`: protected-route denial for inactive subscriptions after approval.
- `attendance-write-integrity`: race-safe punch creation and consistent partial edits.
- `secure-upload-and-perimeter-controls`: stricter upload validation and narrowed origins.

### Modified Capabilities
- None.

## Decision Gates
- Manual: JWT rotation and PAT cleanup must be confirmed before merge/apply where required.
- Product/legal: subscription enforcement, Cloudflare tunnel policy, and DPO contact need explicit approval or supplied inputs.
- Dependency: ExcelJS keep/replace must stay explicit.

## Approach
Use a feature-branch chain under the 400-line guard: WU-0 secrets/prereqs; WU-1 auth hardening; WU-2 subscription enforcement; WU-3 attendance integrity; WU-4 perimeter hardening; WU-5 shared backend cleanup; WU-6 config/docs; WU-7 dependency/tests; WU-8 accessibility/staging QA. Every slice must be reviewable, verified, and revertible.

## Affected Areas
- `backend/src/controllers/auth.controller.ts`; `backend/src/server.ts`; `backend/src/routes/*.ts`; `backend/src/controllers/ponto.controller.ts`; `backend/prisma/seed.ts`; `README.md`; root secret scripts; `frontend/src/services/api.ts`; `frontend/src/pages/EmpresaConfigPage.tsx`.

## Risks
- Gates can block or reorder slices.
- Refresh rotation breaks session renewal unless frontend storage ships with it.
- Middleware or limiter order can weaken protection or fail tests.
- Upload rejection and dependency cleanup can create error-path churn.
- Staging QA cannot close honestly without a safe non-production environment.

## Rollback Plan
Rollback per work unit: revert the active slice, restore prior route/config behavior if a gate was applied early, and never undo completed manual secret rotation or PAT revocation.

## Dependencies
Manual JWT rotation; manual PAT cleanup; product approval for subscription enforcement; Cloudflare tunnel policy; legal DPO contact; ExcelJS keep/replace decision.

## Success Criteria
- [ ] Downstream specs/tasks preserve all decision gates.
- [ ] Work stays split into chained reviewable units under the 400-line guard.
- [ ] Auth, subscription, attendance, upload, perimeter, dependency, and accessibility remediation stay covered.
- [ ] Every slice defines verification and rollback, with staging QA deferred until a safe environment exists.
