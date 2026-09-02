# Apply Progress: audit-remediation-2026

## Scope
- Current work unit: WU-8
- Task slice: 4.3 / requirements 7.1-7.5
- Delivery mode: feature-branch-chain child slice from WU-7
- Apply mode used for this slice: Standard fallback
- Strict TDD note: the frontend package has no `test` script and the repo has no frontend `*.test.*` / `*.spec.*` files, so RED→GREEN automation was not available for WU-8. Verification used lint, production build, and safe local server evidence only.

## Cumulative Task State
- Completed from prior work units: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 4.1
- Completed in this slice: 4.3 / WU-8
- Still pending outside this slice:
  - None for the planned implementation tasks; external JWT/PAT gates remain manual.

## DPO Contact Decision
- Legal contact supplied: `stratai-consulting@outlook.com`.
- Configured as `VITE_DPO_CONTACT_EMAIL` with a same-value fallback in the privacy center.
- The contact is exposed only as a public mailto link; no credential or sensitive data is stored.

## WU-7 ExcelJS Decision
- Decision: keep `exceljs@4.4.0` in the backend.
- Rationale: `npm audit` identifies a dependency risk, but the available downgrade to `3.4.0` is breaking and would require a separate migration/regression effort. No replacement was adopted without evidence that import/export behavior remains compatible.
- Mitigation: `.xlsx` admission is validated before parsing, reducing exposure to disguised non-Excel uploads and parser-side resource abuse.
- Residual risk: the dependency audit finding remains accepted and should be revisited through a dedicated upgrade/replacement work unit.
- Verification note: the combined `excel-import.test.ts` run currently has 18 failures because its Prisma mock leaves the subscription model undefined; requests fail in `exigirAssinaturaAtiva` before reaching ExcelJS. The focused WU-4/WU-7 suites remain green, so this is recorded as a fixture/regression follow-up rather than attributed to the retained ExcelJS version.

## WU-8 Implementation Summary
- Added shared modal keyboard dismissal on `Escape`, initial focus on the close button, `aria-labelledby`, and focus return to the previously focused trigger when the modal closes.
- Added live-region semantics for toast/success/error surfaces so assistive tech announces important UI feedback.
- Made evidence-backed clickable cards keyboard accessible with `role="button"`, `tabIndex={0}`, and Enter/Space activation.
- Reworked logo upload affordances to use keyboard-activatable buttons that trigger hidden file inputs, while preserving drag-and-drop behavior.
- Added `htmlFor`/`id` associations across the touched login, modal, and admin configuration forms.

## Files Changed in WU-8
| File | Action | Notes |
|---|---|---|
| `frontend/src/components/ui.tsx` | Modified | Modal Escape handling, focus placement/return, `aria-labelledby`. |
| `frontend/src/components/UsuarioForm.tsx` | Modified | `htmlFor`/`id` wiring and announced errors. |
| `frontend/src/pages/LoginPage.tsx` | Modified | `htmlFor`/`id` wiring and announced login errors. |
| `frontend/src/pages/DashboardColaborador.tsx` | Modified | Toast `role`/`aria-live`. |
| `frontend/src/pages/EspelhoPage.tsx` | Modified | Toast `role`/`aria-live`; modal/edit-form label wiring. |
| `frontend/src/pages/RelatorioDetalhadoPage.tsx` | Modified | Toast `role`/`aria-live`; modal label wiring. |
| `frontend/src/pages/CursosPage.tsx` | Modified | Keyboard-accessible course cards; modal/form label wiring; announced import/save errors. |
| `frontend/src/pages/ProfessorTurmasPage.tsx` | Modified | Keyboard-accessible turma cards. |
| `frontend/src/pages/EmpresaConfigPage.tsx` | Modified | Keyboard-activatable logo upload, form label wiring, announced success/error feedback. |
| `frontend/src/pages/SuperAdminEmpresaForm.tsx` | Modified | Keyboard-activatable logo upload, form label wiring, announced errors. |
| `openspec/changes/audit-remediation-2026/tasks.md` | Modified | Marked WU-8 checkbox complete. |

## Work Unit Evidence
| Evidence | Result |
|---|---|
| Focused command and exact result | `cd frontend && npm run lint` → exit 0. |
| Build command and exact result | `cd frontend && npm run build` → exit 0; Vite production build completed successfully. |
| Runtime harness command/scenario and exact result | `cd frontend && npm run dev -- --host 127.0.0.1 --port 4173` → Vite ready on `http://127.0.0.1:4173/`; `curl -I http://127.0.0.1:4173` → `HTTP/1.1 200 OK`. Browser automation attempt was blocked by Chrome's "Allow remote debugging?" permission popup, so no staging or browser-driven local interaction evidence is claimed. |
| Rollback boundary | Revert only the WU-8 frontend files listed above plus the single WU-8 checkbox in `openspec/changes/audit-remediation-2026/tasks.md`. |

## TDD Cycle Evidence
| Task | Test File | Layer | Safety Net | RED | GREEN | TRIANGULATE | REFACTOR |
|---|---|---|---|---|---|---|---|
| 4.3 / WU-8 | N/A | N/A | `npm run lint` and `npm run build` were green before edits | Not available — no frontend automated test runner or frontend spec files exist in this repo | `npm run lint` exit 0; `npm run build` exit 0 after implementation | Not available for the same reason | Shared modal behavior consolidated in `ui.tsx`; no behavior change beyond scoped a11y fixes |

## Deviations from Design
- No staging QA was performed or claimed. Only safe local/non-production evidence was collected.
- Strict RED→GREEN frontend automation could not be executed because the frontend repo currently lacks a runnable test harness.

## Issues Found
- Browser Use QA is currently blocked on this machine by a Chrome permission prompt: `Allow remote debugging?`
- The repository still has non-WU-8 pre-existing changes outside this slice; they were not modified.

## Remaining Tasks
- [x] 3.3 4.3 DPO contact: configured from the legally supplied contact.
- [x] 4.2 WU-7 8.2: ExcelJS retained at `4.4.0` with the dependency risk explicitly accepted and documented.

## Workload / PR Boundary
- Mode: chained PR slice
- Chain strategy: feature-branch-chain
- Current work unit: WU-8
- Boundary: frontend accessibility and safe local QA only; no backend, DPO gate, or ExcelJS decision changes.
- Estimated review budget impact: small, frontend-only accessibility patch set.

## Status
- WU-8 is complete and verified with lint/build/local-server evidence.
- The planned implementation tasks are complete. Final SDD verification and external JWT/PAT gates remain before archive/release.
