# Test Baseline and Migration Safety Specification

## Purpose

Guarantees a green Jest baseline and safe, idempotent schema reconciliation for the functional parity port.

## Requirements

### Requirement: Green Jest Baseline

The test suite MUST pass with zero failures when run via the project's standard Jest command, and MUST NOT include stale `dist` compiled suites.

#### Scenario: Baseline runs green

- GIVEN a clean checkout with dependencies installed
- WHEN the standard Jest command runs
- THEN all tests pass with zero failures
- AND no stale `dist` suites are executed

#### Scenario: Stale suite excluded

- GIVEN compiled `dist` test artifacts from a previous build
- WHEN Jest collects test files
- THEN the stale `dist` suites are excluded from the run

### Requirement: Additive Migration Safety

Database migrations MUST be additive only and MUST apply cleanly to a fresh database via `prisma migrate deploy`.

#### Scenario: Fresh deploy succeeds

- GIVEN an empty database
- WHEN `prisma migrate deploy` runs
- THEN all migrations apply successfully with no destructive operations

#### Scenario: Migration failure surfaces

- GIVEN a database in a conflicting schema state
- WHEN `prisma migrate deploy` runs
- THEN the command fails with a clear error and leaves no partial schema changes

### Requirement: Idempotent Reconciliation and Backfill

The reconciliation migration MUST correct drifted fields and create missing TurmaAula progress rows, and MUST be idempotent.

#### Scenario: Drift reconciled

- GIVEN rows with drifted field values
- WHEN the reconciliation migration runs
- THEN the drifted fields are corrected to canonical values

#### Scenario: Backfill rerun is safe

- GIVEN the reconciliation already ran once
- WHEN it runs again
- THEN no duplicate rows are created and existing progress rows are unchanged
