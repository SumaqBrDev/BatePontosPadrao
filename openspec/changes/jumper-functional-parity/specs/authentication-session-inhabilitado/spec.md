# Authentication, Session, and Inhabilitado Specification

## Purpose

Defines the 10-minute session, JWT-only role derivation, and read/export-only access for inhabilitado users.

## Requirements

### Requirement: Ten-Minute Session

An authenticated session MUST expire 10 minutes after issuance; expired tokens MUST be rejected by the backend and the frontend MUST end the session.

#### Scenario: Valid session

- GIVEN a user authenticated within the last 10 minutes
- WHEN the user calls an authenticated endpoint
- THEN the request succeeds

#### Scenario: Session expiry

- GIVEN a token older than 10 minutes
- WHEN the user calls an authenticated endpoint
- THEN the request is rejected with 401
- AND the frontend returns the user to the login screen

### Requirement: JWT-Only Professor Derivation

The professor role MUST be derived exclusively from the JWT payload and MUST NOT trust client-supplied role claims.

#### Scenario: Professor derived from token

- GIVEN a JWT containing professor claims
- WHEN a professor-only endpoint is called
- THEN authorization is based only on the token payload

#### Scenario: Forged role rejected

- GIVEN a non-professor token with a client-supplied professor flag
- WHEN a professor-only endpoint is called
- THEN the request is rejected with 403

### Requirement: Inhabilitado Read/Export-Only

An inhabilitado user MUST be able to read and export their own data but MUST NOT perform any write operation.

#### Scenario: Read and export allowed

- GIVEN an inhabilitado user
- WHEN they request their records or an export
- THEN the read or export succeeds

#### Scenario: Write denied

- GIVEN an inhabilitado user
- WHEN they attempt any write endpoint
- THEN the request is rejected with 403

### Requirement: Profile Update

The system MUST support `PATCH /auth/profile` for active authenticated users to update their own editable profile fields. An inhabilitado user MUST NOT update profile fields or change their password.

#### Scenario: Profile updated

- GIVEN an authenticated user
- WHEN they PATCH their own profile
- THEN the update is persisted and the updated profile is returned

#### Scenario: Unauthorized profile change

- GIVEN a user attempting to patch another user's profile
- WHEN the request is sent
- THEN it is rejected with 403

#### Scenario: Inhabilitado profile change denied

- GIVEN an inhabilitado user
- WHEN they attempt to update their phone or password
- THEN the request is rejected with 403
