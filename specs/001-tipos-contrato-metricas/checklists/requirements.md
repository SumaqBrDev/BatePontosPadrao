# Requirements Checklist: Contract Types, Lunch Rules, Salary Dashboard & Day Metrics

**Purpose**: Validate spec quality, requirement completeness, and feature readiness before planning.
**Created**: 2025-09-13
**Feature**: [spec.md](../spec.md)

---

## Content Quality

- [x] CHK001 Spec is written in business language — no framework, language, DB, or hosting names appear in requirements or user stories.
- [x] CHK002 Every user story has a clear "Why this priority" explanation.
- [x] CHK003 Every user story has an "Independent Test" scenario that can be run without the other stories.
- [x] CHK004 All acceptance scenarios follow Given/When/Then format.
- [x] CHK005 Edge cases are listed and cover boundary conditions (no contract assigned, mid-month contract switch, unlimited ceiling).
- [x] CHK006 No `[NEEDS CLARIFICATION]` markers remain — all ambiguities were resolved in the plan document.

## Requirement Completeness

- [x] CHK007 FR-001 through FR-012 cover all user stories and edge cases without gaps.
- [x] CHK008 Every FR maps to at least one acceptance scenario.
- [x] CHK009 Key entities are defined with their relationships (ContractType → Employee → PunchRecord).
- [x] CHK010 The "Por Horas" case (unlimited ceiling) is explicitly handled in FR-009 and the edge-case section.
- [x] CHK011 The retroactive vs. prospective contract change policy is stated in Assumptions.
- [x] CHK012 The company's non-payment of overtime is encoded as a requirement (FR-007, FR-008), not just a UI nicety.

## Feature Readiness

- [x] CHK013 All 5 user stories are independently testable as described.
- [x] CHK014 Success criteria (SC-001 through SC-005) are measurable and technology-agnostic.
- [x] CHK015 Dependencies between stories are explicit: US2 depends on US1; US3–US5 depend on US1+US2.
- [x] CHK016 The spec does not contain implementation details (no SQL, no API paths, no component names).
- [x] CHK017 The three seeded contract types and their canonical values (176h, 88h) are defined as a business convention in Assumptions.
- [x] CHK018 Blocking behavior for contract deletion with active employees is specified (FR-012, SC-005).

## Notes

- All items passed on first review. No clarification rounds required — the original user description was sufficiently detailed.
- The spec is ready to advance to `/speckit-plan`.
