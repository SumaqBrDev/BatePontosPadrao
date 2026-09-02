# Design: Audit Remediation 2026

## Technical Approach
Deliver this change as a gated feature-branch chain. WU-0 removes committed-secret helpers and records manual JWT/PAT cleanup prerequisites. WU-1 hardens auth: tenant-scoped admin reset, reset-specific rate limiting, and single-use refresh rotation coordinated with frontend token storage. WU-2 mounts subscription enforcement only after product approval. WU-3 fixes attendance race and edit-integrity gaps in `ponto.controller.ts`. WU-4 narrows CORS and upload boundaries. Later slices cover backend cleanup, docs/config, dependency follow-up, and accessibility/staging QA. Keep existing Express → controller → Prisma and React AuthContext + Axios patterns.

## Architecture Decisions
| # | Choice | Rationale |
|---|---|---|
| D1 | Chained work units, not one PR | Scope crosses auth, routing, uploads, docs, and approvals. |
| D2 | Rotate existing `Sessao.token` on refresh | Current schema supports single-use refresh without migration. |
| D3 | Mount `exigirAssinaturaAtiva` only on protected route boundaries | Preserves public `GET /api/empresa/config`. |
| D4 | Use conditional writes for attendance | Prevents silent overwrite with minimal Prisma-native change. |
| D5 | Replace wildcard origins and add `.xlsx` file filtering | Directly addresses perimeter and upload findings. |

## Data Flow
`POST /api/auth/refresh` verifies the refresh JWT, loads active `Sessao`, enforces the absolute session limit, rotates `Sessao.token`, and returns `{ accessToken, refreshToken }`; `frontend/src/services/api.ts` must store both before retrying the failed request. Admin password reset resolves the target with existing `empresaId`/`super_admin` rules. Protected admin, ponto, professor, and admin-empresa routes pass consent, then subscription checks, then controllers. `POST /api/ponto/marcar` must write only when the next slot is still null. Excel uploads must be rejected by `fileFilter` before controller parsing and surfaced as stable 4xx errors.

## File Changes
| File | Action | Description |
|---|---|---|
| `backend/src/controllers/auth.controller.ts` | Modify | Reset scope; refresh rotation response. |
| `backend/src/server.ts` | Modify | Reset limiter; CORS narrowing; route-order safety. |
| `backend/src/routes/{admin,ponto,professor,empresa}.ts` | Modify | Subscription-gate placement; upload filter wiring. |
| `backend/src/controllers/ponto.controller.ts` | Modify | Race-safe `marcarPonto`; coherent partial edits. |
| `backend/src/middlewares/errorHandler.ts` | Modify | Multer/file-filter 4xx mapping. |
| `backend/src/{controllers/stripe.controller.ts,routes/stripe.routes.ts,controllers/superadmin.controller.ts}` | Modify | Dead-route cleanup, trial/config cleanup, count-query consolidation. |
| `backend/prisma/seed.ts`, `README.md`, `create_render_service.{js,cjs}` | Modify/Delete | Safe defaults and secret-script/doc cleanup. |
| `frontend/src/services/api.ts`, `frontend/src/pages/EmpresaConfigPage.tsx` | Modify | Refresh-token persistence and accessibility fixes. |
| `backend/src/__tests__/*.test.ts` | Modify/Create | RED coverage for auth, subscription, attendance, upload, and routing regressions. |

## Interfaces / Contracts
- `POST /api/auth/refresh` returns `{ sucesso, dados: { accessToken, refreshToken } }`.
- `POST /api/auth/admin/reset-password/:userId`: cross-tenant target → 404; peer-admin target → 403 unless caller is `super_admin`.
- Protected `/api/admin/*`, `/api/ponto/*`, `/api/professor/*`, `/api/admin/empresa` require active subscription after approval; `GET /api/empresa/config` stays public.
- Excel import accepts only `.xlsx` and rejects unsupported files with deterministic validation errors.

## Testing Strategy
| Layer | What | Approach |
|---|---|---|
| Unit | Refresh rotation, reset scoping, upload rejection, attendance concurrency | Jest with mocked Prisma/multer. |
| Integration | Old-refresh reuse 401, cross-tenant reset 404, subscription block 403, public config 200, invalid upload 4xx | Supertest against Express app. |
| Build/QA | Frontend refresh continuity and keyboard/label flow | `backend npm test`, `frontend npm run build`, staging QA when safe. |

## Threat Matrix
| Boundary | Applicability | Design response | Planned RED tests |
|---|---|---|---|
| Documentation-like paths | Applicable | Treat `README.md` and helper-script references as removal scope only. | Fail if helper filenames remain tracked or referenced. |
| Git repository selection | Applicable | All work units operate from `D:/hermes_workspace/BatePontosPadrao`; older changes remain untouched. | Fail if a step targets the wrong root or mutates prior OpenSpec changes. |
| Commit state | Applicable | JWT/PAT cleanup stays an explicit pre-merge gate, not an assumption. | Fail until manual-gate receipts are confirmed. |
| Push state | Applicable | Each slice targets its parent branch; no direct `main` delivery. | Fail if a slice proposes direct `main` push. |
| PR commands | Applicable | Child PRs must use explicit base/head refs. | Fail when a child slice targets the wrong base. |

## Migration / Rollout
No database migration is required for the core remediation. Rollout remains gated by manual JWT rotation, PAT cleanup, product approval for subscription enforcement, Cloudflare origin policy, legal DPO contact, and the ExcelJS keep/replace decision. Decision needed before apply: Yes. Chained PRs recommended: Yes. 400-line budget risk: High.

## Open Questions
- [ ] Is WU-2 subscription enforcement approved now or deferred?
- [ ] Which production origins replace the current Cloudflare wildcard allowance?
- [ ] Is ExcelJS retained temporarily or replaced in the dependency slice?
