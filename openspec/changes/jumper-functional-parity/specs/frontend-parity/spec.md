# Frontend Parity Specification

## Purpose

Defines approved frontend workflows: session enforcement and guards, status display, user and professor pages, and import UI.

## Requirements

### Requirement: Session Enforcement and Guards

The frontend MUST enforce the 10-minute session, redirect to login on expiry, and gate routes by user type.

#### Scenario: Expired session redirects

- GIVEN a session expired beyond 10 minutes
- WHEN the user navigates or acts
- THEN the user is redirected to the login screen with no data mutation

#### Scenario: Route guard by role

- GIVEN a non-professor user
- WHEN they navigate to a professor-only route
- THEN the route is blocked and the user is redirected

### Requirement: Status Display and Controls

The frontend MUST display Feriado and Faltou statuses as chips and expose status toggles only to users authorized for them.

#### Scenario: Status chip shown

- GIVEN a day with Feriado or Faltou status
- WHEN the day is rendered
- THEN the correct status chip is displayed

#### Scenario: Toggle hidden for unauthorized

- GIVEN a non-admin user
- WHEN the day view renders
- THEN the Faltou toggle is not shown

### Requirement: User and Professor Pages

The frontend MUST provide user management views and professor diary pages matching the backend contracts.

#### Scenario: Professor diary page loads

- GIVEN an authenticated professor
- WHEN they open the diary page
- THEN the diary list renders from the backend contract

#### Scenario: API error surfaced

- GIVEN a failing diary or user API call
- WHEN the page loads
- THEN an error state is shown without crashing

### Requirement: Import UI

The frontend MUST provide an Excel import UI that submits files, shows progress, and surfaces atomic rejection errors.

#### Scenario: Successful import feedback

- GIVEN a valid file selected
- WHEN the user submits the import
- THEN success feedback is shown and the data refreshes

#### Scenario: Duplicate rejection surfaced

- GIVEN a file rejected for duplicates
- WHEN the user submits the import
- THEN the whole-file rejection message is displayed and no partial state is shown
