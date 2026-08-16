# Turma Lifecycle and Professor Diary Specification

## Purpose

Defines Turma lifecycle states (open, close, cyclic reset), automatic TurmaAula creation, and professor diary list/detail with batch updates.

## Requirements

### Requirement: Turma Lifecycle

A Turma MUST support open, close, and cyclic reset states; a closed Turma MUST NOT be reopened, and a cyclic reset MUST start a new cycle.

#### Scenario: Close a turma

- GIVEN an open Turma
- WHEN an authorized user closes it
- THEN its lifecycle column is set to closed

#### Scenario: Reopen denied

- GIVEN a closed Turma
- WHEN an authorized user attempts to reopen it
- THEN the request is rejected with an error

#### Scenario: Cyclic reset starts new cycle

- GIVEN a Turma eligible for cyclic reset
- WHEN the reset is applied
- THEN a new cycle starts and progress data is reset for the new cycle

### Requirement: TurmaAula Creation

The system MUST create TurmaAula rows automatically when a Turma is activated or a cycle starts.

#### Scenario: Aulas backfilled

- GIVEN an activated Turma
- WHEN activation completes
- THEN TurmaAula progress rows exist for each expected aula

#### Scenario: No duplicates on rerun

- GIVEN TurmaAula rows already exist
- WHEN the creation logic runs again
- THEN no duplicate rows are created

### Requirement: Professor Diary

A professor MUST be able to list their diary, view diary details, and apply batch updates to diary entries.

#### Scenario: Diary list scoped to professor

- GIVEN an authenticated professor
- WHEN they request their diary list
- THEN only entries belonging to them are returned

#### Scenario: Batch update applied

- GIVEN a valid batch of diary entries
- WHEN the professor submits the batch update
- THEN all entries are updated atomically

#### Scenario: Invalid batch rejected

- GIVEN a batch containing an invalid entry
- WHEN the professor submits it
- THEN the whole batch is rejected and no partial updates persist

#### Scenario: Non-professor denied

- GIVEN a non-professor user
- WHEN they request diary endpoints
- THEN the request is rejected with 403

#### Scenario: Cross-company diary blocked

- GIVEN a professor of empresa A
- WHEN they access diary entries of empresa B
- THEN the request is rejected with 403 or 404
