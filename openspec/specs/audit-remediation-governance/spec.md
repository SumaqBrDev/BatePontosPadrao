# Audit Remediation Governance Specification

## Purpose

Define the decision gates, work-unit boundaries, and residual-scope rules for the `audit-remediation-2026` remediation program.

## Requirements

### Requirement: Secret and Decision Gate Control

The system MUST track manual, product, legal, environment, and dependency gates before apply or merge. It MUST record JWT rotation and PAT cleanup as manual prerequisites, MUST remove committed-secret helper artifacts and related active references from the repository scope, and MUST NOT invent blocked inputs such as DPO contact values. Subscription enforcement, Cloudflare-origin narrowing, and ExcelJS keep-or-replace decisions SHALL remain blocked until explicitly approved.

#### Scenario: Manual prerequisite still pending

- GIVEN the repository change is ready for review but JWT rotation or PAT cleanup is unconfirmed
- WHEN release readiness is evaluated for the affected slice
- THEN the slice is marked blocked for apply or merge
- AND the missing prerequisite is reported as a manual dependency rather than auto-completed

#### Scenario: Legal or product input is missing

- GIVEN a slice depends on subscription approval, Cloudflare policy, DPO contact, or ExcelJS direction
- WHEN the required input has not been supplied
- THEN the system SHALL preserve the blocker explicitly
- AND the blocked scope SHALL remain deferred without invented values or silent defaults

### Requirement: Chained Reviewable Work Units

The remediation program MUST execute as ordered reviewable work units WU-0 through WU-8. Each slice MUST have autonomous scope, verification, and rollback, and SHOULD stay within the 400-line review budget. If a slice would exceed that budget, the system SHALL require chained delivery rather than a single oversized apply.

#### Scenario: Oversized slice forecast

- GIVEN planned changes exceed the review budget
- WHEN delivery is prepared
- THEN the decision state SHALL indicate that chained PRs are required
- AND the work SHALL remain split into independently reviewable slices

#### Scenario: Verified slice handoff

- GIVEN a work unit completes its scoped remediation
- WHEN the next unit is prepared
- THEN the completed unit includes verification and rollback guidance
- AND unrelated older OpenSpec changes remain untouched

### Requirement: Deferred Scope Preservation

The remediation program MUST preserve coverage for auth, subscription, attendance, upload, perimeter, dependency, test, and accessibility remediation across the work-unit chain. Staging QA SHALL remain incomplete until a safe non-production environment exists, and dependency or accessibility follow-ups MAY be scheduled as later approved slices instead of being dropped.

#### Scenario: Safe staging is unavailable

- GIVEN no non-production environment is available for visual or accessibility QA
- WHEN closure is assessed
- THEN staging QA SHALL remain deferred honestly
- AND the change MUST NOT claim completion for that slice without evidence

#### Scenario: Later-slice coverage check

- GIVEN early security slices have been specified
- WHEN downstream planning is reviewed
- THEN dependency cleanup and accessibility work remain represented in later units
- AND each deferred item retains its acceptance expectation
