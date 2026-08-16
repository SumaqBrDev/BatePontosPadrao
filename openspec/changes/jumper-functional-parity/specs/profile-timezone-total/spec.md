# Profile, Timezone, and Total Specification

## Purpose

Defines profile phone editing, company-aware timezone handling, and total calculation with idempotent backfill.

## Requirements

### Requirement: Profile Phone Editing

An authenticated user MUST be able to update their phone number via their profile.

#### Scenario: Phone updated

- GIVEN an authenticated user
- WHEN they update their phone number
- THEN the new phone is persisted and returned

#### Scenario: Invalid phone rejected

- GIVEN a user submitting an invalid phone format
- WHEN they update their profile
- THEN the request is rejected with a validation error

### Requirement: Company-Aware Timezone

The system MUST use the user's empresa timezone for day boundaries and time computations, and MUST fall back to the company default timezone when no user override exists.

#### Scenario: Company timezone applied

- GIVEN a user without a timezone override in a company with a configured timezone
- WHEN day boundaries or totals are computed
- THEN the company timezone is used

#### Scenario: Invalid timezone rejected

- GIVEN a user submitting an invalid timezone identifier
- WHEN they update their profile
- THEN the request is rejected with a validation error

### Requirement: Total Calculation and Backfill

Totals MUST be calculated from records using the company-aware timezone, and the backfill MUST be idempotent.

#### Scenario: Total recalculated

- GIVEN records with recorded times
- WHEN a total is requested
- THEN the total reflects the company-aware timezone calculation

#### Scenario: Backfill idempotent

- GIVEN users with missing totals
- WHEN the backfill job runs
- THEN missing totals are filled and rerunning produces no changes

#### Scenario: Unauthorized total access denied

- GIVEN a user of empresa A
- WHEN they request totals of empresa B
- THEN the request is rejected with 403 or 404
