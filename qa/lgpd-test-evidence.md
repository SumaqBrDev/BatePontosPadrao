# LGPD (PER-18) Test Evidence

**Project:** BatePontosPadrao
**Status:** Technical implementation completed for development verification; production release blocked pending legal/DPO approval.
**Legal content:** Development placeholders only.
**Last verification:** 2026-08-17

## Automated verification

| Area | Command | Result |
|---|---|---|
| Backend full test suite | `cd backend && npm test -- --runInBand` | PASS — 24 suites, 266 tests |
| Backend build | `cd backend && npm run build` | PASS — Prisma generate and TypeScript compilation |
| Signup consent suite | `cd backend && npm test -- --runInBand signup-consent.test.ts` | PASS — 11 tests |
| Migration safety suite | `cd backend && npx jest migration-safety` | PASS — 14 tests |
| Legal document seed suite | `cd backend && npx jest legal-documents-seed` | PASS — 6 tests |
| Public legal document API suite | `cd backend && npx jest legal-docs` | PASS — 6 tests |
| Authenticated consent suites | `cd backend && npx jest consent-routes consent-gating admin-consent-access consent-immutability` | PASS — 33 tests |
| Frontend production build | `cd frontend && npm run build` | PASS — Vite build and TypeScript compilation |
| Frontend global lint | `cd frontend && npm run lint` | WARNING — 11 pre-existing errors and 1 warning remain outside the LGPD implementation scope |

## Implemented automated cases

### Signup

- Mandatory Terms and Privacy acceptance is required.
- Mandatory controls start unchecked.
- Missing, false, duplicated, unknown, or stale mandatory consent is rejected.
- Optional marketing/newsletter decisions do not block signup.
- Consent evidence is created inside the same transaction as account creation.
- Failed consent persistence cannot leave a partial signup.

### Legal documents

- Only active document versions are returned as current.
- Public legal-document endpoints require no authentication.
- Unknown document types return the standard not-found envelope.
- Document version and hash are exposed for evidence matching.
- Seed is idempotent and refuses to overwrite a version with a different hash.

### Consent API

- Requests without authentication return `401`.
- Queries are scoped to the authenticated subject.
- Current status identifies missing or stale mandatory versions.
- Grant operations resolve document versions server-side.
- Repeated current-state grants are idempotent.
- Optional revocation creates a new immutable event.
- Mandatory revocation is rejected by default.
- Exports exclude passwords, password hashes, access tokens, refresh tokens, session tokens, and unrelated users.
- Disabled users cannot perform consent writes when the existing middleware requires an enabled account.

### Re-consent gate

- Users missing current mandatory versions receive `403 CONSENT_REQUIRED` on protected operations.
- Users with current mandatory evidence pass the gate.
- Stale versions remain blocked.
- `super_admin` behavior follows the documented exemption.
- Logout, legal pages, consent status, and consent acceptance remain available for recovery.

### Tenant isolation

- Admins can read consent history only for users in their own company.
- Cross-company consent history requests return `403`.
- Unknown users return `404`.

## Manual QA matrix

Execute these cases in a clean browser session and record the date, browser, viewport, result, and evidence path.

| ID | Scenario | Expected result | Status |
|---|---|---|---|
| LGPD-001 | Open `/termos` logged out | Legal page loads and displays title, version, effective date, and pending-approval marker | Pending runtime QA |
| LGPD-002 | Open `/privacidade` logged out | Privacy page loads without authentication | Pending runtime QA |
| LGPD-003 | Open `/cookies` logged out | Cookie policy page loads and shows current version | Pending runtime QA |
| LGPD-004 | Open legal links from login | Links open the correct document without redirecting to signup | Pending runtime QA |
| LGPD-005 | Open signup with a fresh session | Mandatory checkbox is unchecked and submit is disabled | Pending runtime QA |
| LGPD-006 | Fill signup, open legal document in a new tab, return | Previously entered values remain in the signup tab | Pending runtime QA |
| LGPD-007 | Submit signup without mandatory acceptance | Client blocks submission and announces the error accessibly | Pending runtime QA |
| LGPD-008 | Accept mandatory documents, leave optional choices false | Signup can be submitted; optional choices do not block access | Pending runtime QA |
| LGPD-009 | Force a signup request without consent using DevTools | Backend rejects the request; no partial company/user/subscription is created | Pending runtime QA |
| LGPD-010 | Login as a user without current consent | User is redirected to re-consent while logout remains available | Pending runtime QA |
| LGPD-011 | Accept current mandatory versions | User returns to the original requested route | Pending runtime QA |
| LGPD-012 | Open consent settings | Current state and immutable history are visible | Pending runtime QA |
| LGPD-013 | Revoke optional marketing consent | A revoke event appears and the original grant remains in history | Pending runtime QA |
| LGPD-014 | Attempt to revoke mandatory service consent | Operation is rejected with an explanatory message | Pending runtime QA |
| LGPD-015 | Download personal-data export | JSON downloads without secrets or unrelated users | Pending runtime QA |
| LGPD-016 | Open consent settings as an admin | Same-company user history is visible only when authorized | Pending runtime QA |
| LGPD-017 | Request another company user history | API returns `403` and UI exposes no data | Pending runtime QA |
| LGPD-018 | Open a clean browser before cookie choice | No optional third-party network requests are made | Pending runtime QA |
| LGPD-019 | Choose necessary-only cookies | Preference persists after reload; optional loader remains disabled | Pending runtime QA |
| LGPD-020 | Choose optional categories, then revoke | Preference version/timestamp updates and optional loader becomes disabled | Pending runtime QA |
| LGPD-021 | Navigate signup with keyboard only | Focus order, checkbox, links, error, and submit are usable | Pending runtime QA |
| LGPD-022 | Use a screen reader on signup | Labels, required state, error association, and link purpose are announced | Pending runtime QA |
| LGPD-023 | Test mobile viewport | Legal text and consent controls remain readable and usable | Pending runtime QA |

## Database verification procedure

Use a disposable development database and a dedicated test account. Do not paste personal data into Jira.

1. Verify `tb_documentos_legais` contains the expected development versions and hashes.
2. Submit a valid signup and confirm two mandatory grant rows reference the created user and current legal versions.
3. Submit an invalid signup and confirm no partial consent row exists.
4. Revoke an optional consent and confirm a new row exists with `concedido = false`.
5. Confirm the original grant row was not updated or deleted.
6. Confirm `ip_address` and `user_agent` remain `NULL` until legal approval authorizes collection.
7. Confirm export data contains no password, token, or unrelated-user fields.

## Known limitations

- Legal text is not approved for production.
- The migration `20260817000001_lgpd_consentimento` has not been applied to Neon because the configured database has unapplied earlier migrations and no approved shadow-database workflow.
- Frontend has no dedicated test runner; production build is the automated frontend gate.
- Global frontend lint still reports pre-existing errors outside the LGPD files. These must be addressed separately before enforcing a repository-wide lint gate.
