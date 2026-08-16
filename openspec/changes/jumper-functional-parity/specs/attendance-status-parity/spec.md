# Attendance Status Parity Specification

## Purpose

Defines Feriado (holiday) status with justification and admin-only Faltou (absence) marking, including audit.

## Requirements

### Requirement: Feriado with Justification

A Feriado status MUST record a justification, and the justification MUST be required for the status to be applied.

#### Scenario: Holiday marked with justification

- GIVEN an authorized user
- WHEN they mark a day as Feriado with a justification
- THEN the status is applied with the justification stored

#### Scenario: Missing justification rejected

- GIVEN an authorized user
- WHEN they mark a day as Feriado without a justification
- THEN the request is rejected with a validation error

### Requirement: Admin-Only Faltou Marking

Only admin users MUST be allowed to mark a day as Faltou; all other roles MUST be denied.

#### Scenario: Admin marks absence

- GIVEN an admin user
- WHEN they mark a day as Faltou
- THEN the status is applied

#### Scenario: Non-admin denied

- GIVEN a non-admin user
- WHEN they attempt to mark a day as Faltou
- THEN the request is rejected with 403

### Requirement: Status Change Audit

Every Feriado and Faltou status change MUST create an audit record identifying the actor, target, previous status, and timestamp.

#### Scenario: Audit trail recorded

- GIVEN a status change to Feriado or Faltou
- WHEN the change is applied
- THEN an audit record with actor, target, previous status, and timestamp is created

#### Scenario: Cross-company change blocked

- GIVEN a user of empresa A
- WHEN they attempt to change the status of a record belonging to empresa B
- THEN the request is rejected and no audit record is created
