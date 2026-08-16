# Excel Imports Specification

## Purpose

Defines atomic, empresa-scoped Excel imports for courses and lessons with whole-file duplicate rejection.

## Requirements

### Requirement: Atomic Course and Lesson Import

An Excel import of courses or lessons MUST be atomic: either the entire file is imported or none of it is.

#### Scenario: Valid file imported

- GIVEN a valid Excel file with new courses or lessons
- WHEN an authorized user imports it
- THEN all rows are created and a success result is returned

#### Scenario: Partial failure rolls back

- GIVEN a file where one row fails validation mid-import
- WHEN the import runs
- THEN no rows from the file are persisted and an error is returned

### Requirement: Whole-File Duplicate Rejection

An import file MUST be rejected in its entirety when it contains any duplicate course or lesson.

#### Scenario: Duplicate rejects whole file

- GIVEN a file with at least one duplicate entry
- WHEN the import runs
- THEN the whole file is rejected with a duplicate error and nothing is persisted

#### Scenario: Duplicate-free file accepted

- GIVEN a file with no duplicates
- WHEN the import runs
- THEN the file is accepted and all rows are imported

### Requirement: Empresa-Scoped Pre-Validated Import

Imports MUST be scoped to the authenticated user's empresa, and the file MUST be fully pre-validated before any transaction begins.

#### Scenario: Cross-company import rejected

- GIVEN a file referencing data outside the user's empresa
- WHEN the import runs
- THEN the import is rejected before any write

#### Scenario: Malformed file rejected

- GIVEN a malformed or unreadable Excel file
- WHEN the import runs
- THEN a clear error is returned and no data is written
