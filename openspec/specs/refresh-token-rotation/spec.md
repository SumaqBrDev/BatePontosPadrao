# Refresh Token Rotation Specification

## Purpose

Define single-use refresh-token renewal while preserving the existing absolute-session boundary.

## Requirements

### Requirement: Single-Use Refresh Renewal

The system MUST issue a new access token and a new refresh token for each successful refresh. Once a refresh token has been used successfully, the previously submitted refresh token MUST NOT authorize another refresh.

#### Scenario: Successful refresh rotates credentials

- GIVEN an active session and a valid unexpired refresh token
- WHEN the client requests token refresh
- THEN the response includes a new access token and a new refresh token
- AND the previously submitted refresh token becomes unusable for future refresh requests

#### Scenario: Reuse of an old refresh token

- GIVEN a refresh token was already exchanged successfully
- WHEN the same refresh token is submitted again
- THEN the request is rejected as an invalid or expired session
- AND no new tokens are issued

### Requirement: Client Storage Coordination

The client MUST replace its stored refresh token with the newly returned refresh token as part of the same refresh flow. A client that continues using an older stored refresh token SHALL receive the same rejection behavior as any other reused token.

#### Scenario: Coordinated client update

- GIVEN the refresh response contains replacement tokens
- WHEN the client persists the returned credentials
- THEN later automatic refresh attempts continue to succeed within session limits

#### Scenario: Client keeps stale token

- GIVEN the client updates only the access token and keeps the old refresh token
- WHEN the next refresh attempt uses the stale token
- THEN the refresh request is rejected
- AND the failure does not extend the session

### Requirement: Absolute Session Boundary Preservation

Refresh rotation MUST preserve the existing absolute session lifetime. A session that has exceeded its maximum lifetime SHALL be rejected even if earlier refreshes succeeded, and successful refreshes MUST NOT reset that absolute boundary.

#### Scenario: Refresh within absolute lifetime

- GIVEN a session is still within its absolute lifetime
- WHEN refresh is requested with the current valid refresh token
- THEN the request succeeds
- AND the session remains bound to the original login lifetime

#### Scenario: Refresh after absolute expiry

- GIVEN the session has reached its absolute lifetime limit
- WHEN refresh is requested
- THEN the request is rejected
- AND the client is required to authenticate again
