# Subscription Enforcement Specification

## Purpose

Define approved tenant-subscription enforcement for protected API routes without breaking public access paths.

## Requirements

### Requirement: Approval-Gated Subscription Enforcement

The system SHALL apply tenant-subscription enforcement to protected routes only after explicit product approval for this remediation slice. If approval has not been granted, the enforcement slice MUST remain deferred rather than partially applied.

#### Scenario: Approval missing

- GIVEN the remediation change reaches the subscription-enforcement slice
- WHEN product approval has not been recorded
- THEN the slice remains blocked or deferred
- AND protected-route behavior is not changed by partial rollout

#### Scenario: Approval granted

- GIVEN explicit product approval has been recorded
- WHEN the enforcement slice is activated
- THEN subscription checks apply consistently to the protected route groups in scope
- AND downstream verification covers denial and regression cases

### Requirement: Protected Route Denial for Inactive Tenants

After approval, the system MUST deny protected tenant routes for companies without an active or still-valid trial subscription. This enforcement SHALL cover the administrative, attendance, professor, and protected company-configuration routes in scope.

#### Scenario: Inactive subscription denied

- GIVEN a tenant subscription is canceled, expired, or otherwise inactive
- WHEN a protected admin, ponto, professor, or protected empresa route is requested
- THEN the request is rejected with the subscription-required behavior
- AND the protected action is not performed

#### Scenario: Active subscription allowed

- GIVEN a tenant subscription is active or a valid trial is still in effect
- WHEN the same protected routes are requested
- THEN the request is allowed to proceed
- AND existing route behavior remains available

### Requirement: Public and Allowlisted Route Continuity

Subscription enforcement MUST NOT break routes that are intentionally public or explicitly allowlisted outside this capability. Public company configuration access SHALL remain reachable without tenant authentication.

#### Scenario: Public company config remains reachable

- GIVEN no authenticated user is present
- WHEN the public company-configuration route is requested
- THEN the request succeeds without subscription enforcement
- AND no unauthorized error is introduced by this capability

#### Scenario: Allowlisted route family remains exempt

- GIVEN a request targets an auth, public, stripe, or super route outside the protected groups
- WHEN subscription enforcement is evaluated
- THEN the request follows its pre-existing access rules
- AND tenant subscription denial is not applied merely because the capability exists
