# Tasks: Contract Types, Lunch Rules, Salary Dashboard & Day Metrics

**Feature**: `001-tipos-contrato-metricas`
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)
**Total tasks**: 40

---

## Phase 1 — Setup & Migration

**Goal**: Database schema in place; migration runs clean on Neon.

- [x] T001 [P] Add `TipoContratoBase` enum and `TipoContrato` model to `backend/prisma/schema.prisma`
- [x] T002 [P] Add `tipoContratoId Int?` FK field to `Usuario` model in `backend/prisma/schema.prisma`
- [x] T003 Add `TipoContrato[]` inverse relation to `Empresa` model in `backend/prisma/schema.prisma`
- [x] T004 Write migration SQL file `backend/prisma/migrations/20250913_tipos_contrato/migration.sql` — CREATE TYPE enum, CREATE TABLE tb_tipos_contrato, ALTER TABLE tb_usuarios ADD COLUMN tipo_contrato_id; ends with COMMIT
- [x] T005 Run `npx prisma generate` in `backend/` and confirm no TypeScript errors from the new models
- [x] T006 Add seed function in `backend/prisma/seed.ts` that creates the 3 base contracts (Full Time 176h, Meio Período 88h, Por Horas 0h) for each existing company if they don't already exist

**Independent Test (Phase 1)**: Run migration against Neon dev DB → `\dt` shows `tb_tipos_contrato`; `\d tb_usuarios` shows `tipo_contrato_id` column; seed runs without error and inserts 3 rows per company.

---

## Phase 2 — Backend Foundational Utilities

**Goal**: Pure business logic functions with unit tests, no HTTP layer yet.

- [x] T007 Create `backend/src/utils/contratoUtils.ts` with function `calcularHorasMensuais(diasConfig: Record<string, number>): number` — sums hours across all days and multiplies by 4.33, rounds to nearest int
- [x] T008 [US3] Add function `temDireitoAlmoco(diasConfig: Record<string, number>, data: Date): boolean` to `contratoUtils.ts` — returns true only when contracted hours for that ISO weekday > 8
- [x] T009 [US5] Add function `classificarDia(registro, diasConfig, data): ClassificacaoDia` to `contratoUtils.ts` — implements nao_laboral / falta / parcial / irregular / completo logic per spec FR-010
- [x] T010 Update `backend/src/utils/calcularTotal.ts` to accept an optional `descontaAlmoco: boolean` parameter (default true) — when false, skip the lunch deduction block entirely
- [x] T011 Write unit tests in `backend/src/__tests__/contrato-utils.test.ts` covering: calcularHorasMensuais (fulltime, meio_periodo, custom), temDireitoAlmoco (=8h = no entitlement, >8h = entitlement), classificarDia (all 5 outcomes), calcularTotal with descontaAlmoco=false

**Independent Test (Phase 2)**: `npx jest contrato-utils` → all tests pass; `npx jest calcular-total` → existing tests still pass.

---

## Phase 3 — Backend: Contract CRUD API (US1)

**Goal**: Admins can manage contract types via REST.

- [x] T012 Create `backend/src/controllers/contrato.controller.ts` with handlers: `listarContratos`, `criarContrato`, `atualizarContrato`, `excluirContrato`
- [x] T013 [US1] In `criarContrato`: validate with Zod schema (nome, tipoBase, diasConfig, horasMensuais?); compute `horasMensuais` from `calcularHorasMensuais` for fulltime/meio_periodo; for por_horas use body value or 0; enforce tenant scope via `escopoEmpresa`
- [x] T014 [US1] In `excluirContrato`: check for active users with that `tipoContratoId`; if any exist return 409 with list of affected employee names; otherwise set `ativo = false`
- [x] T015 Create `backend/src/routes/contrato.routes.ts` — GET/POST/PUT/DELETE routes, all behind `autenticar` + `exigirRole('administrador')`
- [x] T016 Register contract router in `backend/src/server.ts`: `app.use('/api/admin/contratos', contratoRouter)`

**Independent Test (Phase 3)**: `curl -X POST /api/admin/contratos` with fulltime payload → 201 with horasMensuais=176; `DELETE /api/admin/contratos/:id` with assigned employees → 409.

---

## Phase 4 — Backend: Employee ↔ Contract Assignment (US2)

**Goal**: Employees can be assigned a contract; monthly hours derive from it automatically.

- [x] T017 [US2] Add `tipoContratoId` to `criarUsuarioSchema` and `atualizarUsuarioSchema` in `backend/src/controllers/admin.controller.ts` (nullable Int)
- [x] T018 [US2] In `criarUsuario` and `atualizarUsuario` handlers: when `tipoContratoId` is provided, fetch the contract, validate it belongs to the same empresa, and set `horasMensuais = contract.horasMensuais` automatically — do not allow manual `horasMensuais` override while a contract is assigned
- [x] T019 [US2] In `listarUsuarios` and `buscarUsuario` responses, include `tipoContrato: { id, nome, tipoBase, horasMensuais, diasConfig }` in the select

**Independent Test (Phase 4)**: PATCH `/api/admin/usuarios/:id` with `tipoContratoId` → response shows `horasMensuais` auto-set to contract value; subsequent GET confirms the field persisted.

---

## Phase 5 — Backend: Lunch Rule Integration (US3)

**Goal**: Punch calculation respects the employee's contract for lunch entitlement.

- [x] T020 [US3] In `backend/src/controllers/ponto.controller.ts`, when computing `totalTrabalhado` for a record: fetch the employee's `tipoContrato.diasConfig`; call `temDireitoAlmoco(diasConfig, dataRegistro)`; pass the result as `descontaAlmoco` to `calcularTotal`
- [x] T021 [US3] When no contract is assigned to the employee, fall back to `cargaHorariaDiaria >= 480` (company config) to decide lunch entitlement — keeps backward compatibility
- [x] T022 Write unit test in `backend/src/__tests__/ponto-lunch-rule.test.ts`: employee with 4h/day contract → lunch not deducted; employee with 9h/day → lunch deducted; employee with no contract → falls back to company config

**Independent Test (Phase 5)**: Register entry + exit (no lunch stamps) for a Meio Período employee → `totalTrabalhado` reflects the full entry-to-exit span with no deduction.

---

## Phase 6 — Backend: Salary Dashboard Endpoint (US4)

**Goal**: New endpoint returns per-employee monthly salary breakdown.

- [x] T023 [US4] Create handler `listarSalarioMensal` in `backend/src/controllers/admin.controller.ts` (or new `salario.controller.ts`)
- [x] T024 [US4] For each employee with salary set, iterate their `RegistroPonto` for the given month; per record compute: `horasDiaContrato` from diasConfig + weekday, `minutosNormais = min(minutosReais, horasDiaContrato×60)`, `minutosExtras = max(0, minutosReais - horasDiaContrato×60)`
- [x] T025 [US4] Aggregate to monthly totals; apply ceiling: `horasTotaisMin = normais + extras`; `excedente = max(0, horasTotaisMin - horasContratoMes×60)`; `horasEfetivas = min(horasTotaisMin, horasContratoMes×60)` — for por_horas with horasMensuais=0, skip ceiling entirely
- [x] T026 [US4] Compute monetary values: `valorHora = salarioBase / horasContratoMes` (or `/horasEfetivas` if por_horas with no ceiling); `pagamentoNormal`, `pagamentoExtras`, `pagamentoTotal`, `valorExcedente`
- [x] T027 [US4] Add `classificarDia` results to same loop — count completos, parciais, irregulares, faltas, naoLaborais per employee
- [x] T028 Register route `GET /api/admin/salario-mensal` in admin routes

**Independent Test (Phase 6)**: GET `/api/admin/salario-mensal?mes=1&ano=2025` → response contains array with at least one entry showing all required fields; por_horas employee shows no ceiling enforcement.

---

## Phase 7 — Frontend: Contracts Management Page (US1)

**Goal**: Admins can manage contracts from the sidebar.

- [x] T029 [US1] Create `frontend/src/pages/TiposContratoPage.tsx` — table listing active contracts (nome, tipoBase badge, horasMensuais, diasConfig summary, ativo status, edit/delete actions)
- [x] T030 [US1] Add modal (inside TiposContratoPage) for create/edit: fields for nome (text), tipoBase (select), Mon–Sat hour inputs (0–24 each), computed horasMensuais display (read-only); for por_horas show editable horasMensuais input
- [x] T031 [US1] On tipoBase change, auto-populate hour inputs with defaults: fulltime → Mon–Fri 8, Sat 4; meio_periodo → Mon–Fri 4, Sat 2; por_horas → clear inputs; recalculate monthly total in real time
- [x] T032 [US1] Wire delete button: show confirm dialog listing affected employees if API returns 409; on 204 remove from list
- [x] T033 Add lazy route `/admin/contratos` in `frontend/src/App.tsx` inside the administrador route block
- [x] T034 Add `{ to: '/admin/contratos', label: 'Contratos', icon: <ClipboardList size={18} />, section: 'Gestão' }` to `useNavItems()` in `frontend/src/components/AppShell.tsx`; import `ClipboardList` from lucide-react

**Independent Test (Phase 7)**: Navigate to /admin/contratos → page loads, lists the 3 seeded contracts; create a new custom contract → appears in list with correct monthly total; attempt delete with active employee → modal explains the block.

---

## Phase 8 — Frontend: Employee Form with Contract Assignment (US2)

**Goal**: Employee edit form includes contract selector with auto-derived hours.

- [x] T035 [US2] In `frontend/src/pages/GestaoUsuariosPage.tsx` (employee edit form), fetch `GET /api/admin/contratos` on mount; add a contract selector field; on selection, display a read-only info strip: `"Horas mensais: 176h · Seg–Sex 8h, Sáb 4h · Almoço: dias > 8h"`; pass `tipoContratoId` in the PATCH body
- [x] T036 [US2] Remove the manual `horasMensuais` input from the edit form when a contract is assigned; show it only when no contract is selected (backward compat for employees without a contract)

**Independent Test (Phase 8)**: Open employee edit → select "Full Time" → info strip shows 176h and the schedule; save → refresh → contract still selected and hours show 176.

---

## Phase 9 — Frontend: Salary Dashboard & Day Metrics (US4, US5)

**Goal**: Dashboard shows salary breakdown and day classification counts.

- [x] T037 [US4, US5] In `frontend/src/pages/DashboardAdmin.tsx` (or dedicated section), add a monthly salary card per employee using data from `GET /api/admin/salario-mensal`; show: normal pay, overtime reference (with "empresa não paga" notice), total effective hours vs. ceiling, excess hours and value, total payment
- [x] T038 [US5] Add day-classification summary panel alongside the salary card: Complete ✅, Partial 🟡, Irregular 🔴, Absence ⚫, Non-working — with counts from the same API response

**Independent Test (Phase 9)**: Admin opens dashboard for current month → salary card shows correct split for at least one employee; day metrics panel shows sum of counts equal to total days in month.

---

## Polish

- [x] T039 [P] Add TypeScript type exports for `TipoContrato`, `SalarioMensalColaborador`, `ClassificacaoDia` in a shared types file `backend/src/types/contrato.ts`
- [x] T040 Run `npm run build` in both `backend/` and `frontend/` → zero TypeScript errors, zero lint errors (frontend `npm run lint` also passed; backend has no lint script)
