# Feature Specification: Contract Types, Lunch Rules, Salary Dashboard & Day Metrics

**Feature Branch**: `001-tipos-contrato-metricas`

**Created**: 2025-09-13

**Status**: Draft

**Input**: User description: "Tipos de contrato configurables, regla de almuerzo por horas configuradas, dashboard de salario con desglose normal/extras/excedente y métricas de días completos, parciales e irregulares."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Manage Contract Types (Priority: P1)

As an administrator, I need to create and manage contract types so that each employee's working hours schedule is formally defined and reusable.

**Why this priority**: Without a defined contract type per employee, all downstream rules (lunch entitlement, salary calculation, day classification) have no basis. This is the foundational data layer.

**Independent Test**: An admin can create a "Full Time" contract (Mon–Fri 8h, Sat 4h), a "Meio Período" contract (Mon–Fri 4h, Sat 2h), and a "Por Horas" contract. The sidebar shows a "Contratos" menu entry. The list page displays the three contracts with their monthly-hour totals. Editing a contract updates the schedule without affecting already-assigned employees retroactively.

**Acceptance Scenarios**:

1. **Given** an admin is logged in, **When** they open the sidebar, **Then** they see a "Contratos" navigation entry under the management section.
2. **Given** the Contracts page is open, **When** the admin creates a contract by selecting base type "Full Time", **Then** the daily-hour grid is pre-filled with Mon–Fri 8h and Sat 4h, and the monthly total shows 176h (read-only).
3. **Given** the admin selects base type "Meio Período", **Then** the grid pre-fills Mon–Fri 4h and Sat 2h, and monthly total shows 88h.
4. **Given** the admin selects base type "Por Horas", **Then** no daily grid is pre-filled and the admin can manually enter a monthly hour ceiling (or leave it as unlimited).
5. **Given** a contract has active employees assigned, **When** the admin tries to delete it, **Then** the system refuses and explains that employees must be re-assigned first.
6. **Given** the admin edits a contract's daily schedule, **Then** the monthly-hour total recalculates automatically in the UI before saving.

---

### User Story 2 — Assign Contract to Employee (Priority: P1)

As an administrator, I need to assign a contract type to each employee so that the system knows that employee's working schedule and can apply the correct rules.

**Why this priority**: Directly depends on US1; unblocks all salary, lunch, and metrics logic.

**Independent Test**: Open an employee's edit form, select "Full Time" from the contract dropdown, and save. The employee's monthly hours update automatically to match the contract — the monthly-hours field is not manually editable when a contract is assigned.

**Acceptance Scenarios**:

1. **Given** the employee edit form is open, **When** the admin selects a contract from the dropdown, **Then** a read-only summary shows the daily schedule and monthly hours of that contract.
2. **Given** a contract is selected, **When** the form is saved, **Then** the employee record stores the contract reference and the monthly hours are set to the contract's value without requiring manual entry.
3. **Given** an employee has a "Por Horas" contract assigned, **Then** the salary section shows hourly-rate logic instead of a fixed monthly salary divided by hours.

---

### User Story 3 — Lunch Entitlement Rule by Contract (Priority: P2)

As a collaborator (employee), I need the system to respect my contract's daily hours when deciding whether I get a lunch break, so the punch-in record doesn't require lunch stamps on short days.

**Why this priority**: Incorrect lunch handling distorts the daily total and makes records look incomplete for employees who never get a lunch break.

**Independent Test**: An employee with a "Meio Período" contract (4h/day) registers entry and exit without any lunch stamps — the daily total is computed correctly and the day is NOT marked as incomplete. An employee with "Full Time" (8h/day) who skips lunch stamps IS marked as having a missing stamp.

**Acceptance Scenarios**:

1. **Given** an employee's contract assigns ≤ 8 hours for a given day, **When** the daily total is calculated, **Then** no lunch time is deducted and the record is not flagged as incomplete for missing lunch stamps.
2. **Given** an employee's contract assigns > 8 hours for a given day, **When** the daily total is calculated, **Then** one hour of lunch is expected; if lunch stamps are missing the record is flagged as incomplete.
3. **Given** a "Por Horas" employee (no fixed schedule), **Then** lunch entitlement is never required regardless of actual hours worked.

---

### User Story 4 — Salary Dashboard with Normal, Overtime & Excess Breakdown (Priority: P2)

As an administrator, I need to see each employee's monthly salary split into normal pay, overtime reference, and excess deduction so I can understand the true payment obligation.

**Why this priority**: The business explicitly does not pay overtime and needs to surface excess hours for compensation negotiation.

**Independent Test**: Open the salary dashboard for a given month. For an employee with 140 normal hours and 18 overtime hours (total 158h, contract cap 176h): normal pay shows 140h × rate, overtime shows 18h × rate as a reference (marked "empresa não paga"), total effective is 158h, and excess is 0h (within cap).

**Acceptance Scenarios**:

1. **Given** the salary dashboard for a month is open, **When** viewing an employee's data, **Then** the card shows: normal pay (hours ≤ contracted daily hours), overtime reference (hours beyond the contracted daily hours), total effective hours (capped by monthly contract ceiling), excess hours (above cap), and estimated total payment.
2. **Given** an employee's total hours exceed the monthly ceiling, **Then** the excess hours and their monetary value are shown separately with a clear label that they are not paid.
3. **Given** an employee has a "Por Horas" contract, **Then** salary is calculated purely on hours worked × hourly rate, with no fixed ceiling unless one was set on the contract.
4. **Given** the dashboard shows overtime hours, **Then** there is a visible notice that the company does not pay overtime and the value is shown for compensation reference only.

---

### User Story 5 — Day Classification: Complete, Partial, Irregular (Priority: P3)

As an administrator, I need each worked day to be automatically classified as Complete, Partial, or Irregular based on the employee's contract, so I can quickly identify attendance issues.

**Why this priority**: Provides the operational lens for spotting problems; depends on US1–US3 being in place.

**Independent Test**: For a Full Time employee (Mon–Fri 8h, Sat 4h): a day with all required stamps and ≥ 8h worked = Complete; a day missing the exit stamp = Partial; a day with all stamps but only 6h worked = Irregular.

**Acceptance Scenarios**:

1. **Given** an employee's contract defines hours for a given day and all required stamps are present and the worked total meets the contracted hours, **Then** the day is classified as **Complete**.
2. **Given** a required stamp (entry, lunch-out, lunch-in, or exit) is missing for that employee's contract on that day, **Then** the day is classified as **Partial** (missing marks).
3. **Given** all required stamps are present but the calculated worked total is below the contracted hours for that day, **Then** the day is classified as **Irregular** (hours not met).
4. **Given** the employee's contract has zero hours configured for that day (non-working day), **Then** no classification is applied (day is not laboral).
5. **Given** the employee is marked as absent (faltou = true), **Then** the day is classified as **Absence** and excluded from Complete/Partial/Irregular counts.
6. **Given** classification data is available, **Then** the monthly summary shows counts: Complete days, Partial days, Irregular days, Absences, and Non-working days.

---

### Edge Cases

- What happens when an employee has no contract assigned? → The system falls back to the company's global daily-hour configuration and marks no lunch entitlement for days ≤ 8h.
- What happens if a "Por Horas" employee works on a day that has no hours in `diasConfig`? → Hours are counted as worked and included in the monthly total; no day classification is applied.
- What if the monthly hours exceed the ceiling midway through the month? → Only hours up to the ceiling are counted for pay; excess is shown and flagged but not paid.
- What if a contract is edited after employees are already assigned? → The change applies prospectively (new records), not retroactively (existing punch records are not reprocessed).
- What if an employee switches contracts mid-month? → The classification and salary calculation use the contract in effect at the time each `RegistroPonto` was created.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide a dedicated management section where administrators can create, view, edit, and deactivate contract types.
- **FR-002**: Each contract type MUST store a per-day working-hours schedule (at minimum Mon–Sat), a base type category (full-time / half-time / hourly), and a monthly hour ceiling.
- **FR-003**: The system MUST ship with three pre-seeded base contract types per company: Full Time (176h/month), Meio Período (88h/month), and Por Horas (configurable ceiling).
- **FR-004**: When a base type is selected, the system MUST auto-populate the daily schedule and calculate the monthly ceiling automatically; the monthly total MUST be read-only for non-hourly types.
- **FR-005**: The employee configuration MUST include a contract type selector; selecting a contract MUST auto-set monthly hours to the contract value and make that field non-editable while a contract is assigned.
- **FR-006**: The system MUST apply the following lunch entitlement rule: a lunch deduction applies to a day's worked total ONLY if the employee's contract specifies > 8 hours for that day.
- **FR-007**: The salary dashboard MUST separately display: hours worked at normal rate, hours worked at overtime rate (for reference), total effective hours (capped at the monthly ceiling), excess hours above the ceiling, and the total monetary value of each.
- **FR-008**: The system MUST display a clear notice that overtime is not paid by the company and show the compensable excess amount.
- **FR-009**: For "Por Horas" employees, salary MUST be calculated as hours worked × hourly rate (salary ÷ ceiling, or salary ÷ actual hours if no ceiling is set).
- **FR-010**: Each worked day MUST be classified as Complete, Partial, Irregular, Absence, or Non-working based on the employee's contract schedule and actual punch records.
- **FR-011**: The monthly attendance summary MUST display day-classification counts per employee.
- **FR-012**: Deleting (deactivating) a contract type MUST be rejected if the contract has any currently active employee assignments.

### Key Entities

- **ContractType**: The reusable schedule template — base category, daily hour map (day-of-week → hours), monthly ceiling, active flag.
- **Employee**: Extended with a reference to a ContractType; monthly hours derived from the contract.
- **PunchRecord**: Existing; classification (Complete/Partial/Irregular) is derived at read time from the contract and the record's stamps.
- **DailySalarySummary**: Derived — not persisted; computed per employee per month from PunchRecords and ContractType.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An administrator can create a custom contract type from scratch (name + daily schedule) and have the monthly total calculated without manual input.
- **SC-002**: Every employee's punch record correctly applies (or skips) the lunch deduction based solely on the contracted hours for that day — zero manual overrides needed.
- **SC-003**: The salary dashboard for any given month shows the normal/overtime/excess split for each employee in under 3 seconds.
- **SC-004**: Monthly attendance reports show Complete, Partial, Irregular, Absence, and Non-working day counts with no manual tally required.
- **SC-005**: Deactivating a contract with active employees surfaces a clear blocking message naming the affected employees rather than silently failing.

---

## Assumptions

- The company week runs Monday–Saturday; Sunday is always non-working and not configurable.
- The 22-working-days/month average used for monthly ceiling calculation is an explicit business convention, not a derived calculation — the values 176h and 88h are canonical.
- An employee can have at most one active contract type at a time.
- Contract changes are prospective; historical punch records are never reprocessed.
- The overtime display is informational only — no pay multiplier is applied.
- "Por Horas" employees may or may not have a monthly ceiling; if none is set, the ceiling is effectively unlimited and excess is always zero.
- The existing company-level configuration (cargaHorariaDiaria, sabadoSimplificado) is superseded by the employee's contract when one is assigned.
