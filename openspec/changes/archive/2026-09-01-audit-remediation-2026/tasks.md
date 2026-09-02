# Tasks: Audit Remediation 2026

## Review Workload Forecast
Estimated changed lines: 700-1100
Delivery strategy: auto-chain
Suggested split: WU-0 → WU-8
Decision needed before apply: No
Chained PRs recommended: Yes
Chain strategy: feature-branch-chain
400-line budget risk: High

### Suggested Work Units
| Unit | Goal | PR base | Test | Runtime | Rollback |
|---|---|---|---|---|---|
| WU-0 | 0.1-0.3 prereqs+cleanup | tracker | `git ls-files|grep create_render_service` | N/A manual/env | root scripts+`README.md` |
| WU-1 | 1.1/1.2/1.4 auth | WU-0 | `cd backend && npx jest auth` | login→refresh→reuse | auth+limiter+API client |
| WU-2 | 1.3 subscription | WU-1 | `cd backend && npm run build && npx jest` | inactive403/active200/public200 | protected route middleware |
| WU-3 | 1.5/2.1 attendance | WU-2 | `cd backend && npx jest ponto` | double-submit+PATCH | `ponto.controller.ts` |
| WU-4 | 2.2/2.3 perimeter | WU-3 | `cd backend && npx jest excel` | bad-origin+bad-upload | CORS+upload+errors |
| WU-5 | 3.1-3.3 backend cleanup | WU-4 | `cd backend && npm run build && npx jest` | reports/export/status | tenant+timezone+stripe |
| WU-6 | 3.4/4.1/4.2/4.4 config/docs | WU-5 | `cd backend && npx jest stripe` | prod-seed; docs N/A | docs+env+seed |
| WU-7 | 6.1/6.2/8.1-8.5 tests+deps | WU-6 | `cd backend && npx jest stripe && cd ../frontend && npm run build && npm run lint` | audit/uninstall/report | tests+manifests+superadmin |
| WU-8 | 7.1-7.5 a11y+staging QA | WU-7 | `cd frontend && npm run build && npm run lint` | keyboard/SR/staging | shared UI+a11y pages |

## Phase 1: Gates
- [x] 1.1 WU-0: track 0.1/0.3 as merge gates; 0.2 stays independent.
- [x] 1.2 RED before GREEN: fail on helper refs, wrong repo/older-change edits, missing receipts, or wrong base.
- [x] 1.3 GREEN 0.2: delete `create_render_service.{js,cjs}` and `README.md` refs; history purge stays human.

## Phase 2: Security
- [x] 2.1 WU-1 RED→GREEN 1.1/1.2/1.4: reset 404/403, 429, refresh rotate/reuse/absolute-expiry, stale refresh fails before storage passes.
- [x] 2.2 WU-2 1.3: blocked only by product approval; then inactive 403, active 200, public config 200.
- [x] 2.3 WU-3 RED→GREEN 1.5/2.1: concurrent create/update loses with validation error; coherent partial edit passes; incoherent PATCH fails.
- [x] 2.4 WU-4: 2.2 blocked only by Cloudflare policy; 2.3 not blocked. RED→GREEN for anonymous tunnel denial, approved/local allow, invalid `.xlsx` pre-parse 4xx.

## Phase 3: Architecture and config
- [x] 3.1 WU-5 3.1/3.2/3.3: consolidate tenant scope, shared timezone resolution, and duplicate Stripe `/status`; verify after each file group.
- [x] 3.2 WU-6 3.4/4.1/4.2/4.4: archive deploy docs, env-drive CORS/trial days, and fail production seed without `SEED_ADMIN_PASSWORD`.
- [x] 3.3 4.3 DPO contact: configured `VITE_DPO_CONTACT_EMAIL` with the legally supplied `stratai-consulting@outlook.com` contact.

## Phase 4: Tests, dependencies, QA
- [x] 4.1 WU-7 6.1/6.2/8.1/8.3/8.4/8.5: add Stripe tests, preserve Phase 1-2 RED cases, remove unused deps, fix superadmin N+1, dedupe financial filters, remove dead code.
- [x] 4.2 WU-7 8.2: Keep `exceljs@4.4.0`; downgrade to 3.4.0 is not adopted because it introduces breaking compatibility risk. Residual dependency risk is documented and input admission is constrained by the `.xlsx` file filter.
- [x] 4.3 WU-8 7.1-7.5: modal Escape/focus/return, toast `aria-live`, keyboard cards/logo upload, `htmlFor`/`id`, then staging QA only with safe non-production evidence.
