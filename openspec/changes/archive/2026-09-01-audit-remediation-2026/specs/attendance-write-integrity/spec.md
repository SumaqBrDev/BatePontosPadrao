# Attendance Write Integrity Specification

## Purpose

Protect attendance writes from silent race overwrites and inconsistent partial edits.

## Requirements

### Requirement: Race-Safe Punch Registration

The system MUST prevent concurrent attendance-write attempts from silently overwriting the same punch slot. When two requests compete for the same next mark, at most one request SHALL succeed for that slot and the losing request MUST receive a clear validation failure.

#### Scenario: Competing updates for an existing record

- GIVEN two requests target the same user, day, and next available punch field
- WHEN one request records the mark before the other finishes
- THEN the later conflicting request is rejected with a clear validation error
- AND the earlier saved mark remains intact

#### Scenario: Competing creates for a new day record

- GIVEN two requests try to create the first attendance record for the same user and day
- WHEN both requests race to create that record
- THEN only one day record is accepted
- AND the other request receives a clear duplicate-or-concurrency failure instead of silent success

### Requirement: Final-State Validation for Partial Edits

The system MUST validate edited attendance times against the final persisted state, including values already stored when a PATCH omits some fields. A partial edit that would create an impossible sequence SHALL be rejected even if the conflicting earlier or later value was not included in the request.

#### Scenario: Partial edit conflicts with stored time

- GIVEN an attendance record already stores an entry time
- WHEN a partial edit submits a lunch-exit time earlier than that stored entry time
- THEN the edit is rejected as incoherent
- AND the persisted record remains unchanged

#### Scenario: Partial edit is coherent

- GIVEN an attendance record already stores earlier times
- WHEN a partial edit submits a new time that preserves chronological order
- THEN the edit succeeds
- AND only the requested fields are changed
