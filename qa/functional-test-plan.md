# Functional Test Plan — Bate Pontos Padrão

## Source Documents
- `PRODUCT.md`
- `docs/DEPLOY.md`
- `backend/prisma/seed.ts`

## Goal
Validate the main application flows end-to-end and confirm that the deployed/runtime environment is ready for real testing.

## Scope
### In scope
- Login / logout / password change
- Role-based routing: `colaborador`, `administrador`, `super_admin`
- Main dashboards
- User management
- Company settings
- Pedagogical module: cursos, turmas, cargos, aulas
- Subscription/request flow
- Basic visual sanity checks on the rebranded UI

### Out of scope for this first pass
- Deep Stripe test-clock flows
- Email delivery validation
- Heavy load/performance testing
- Database migration changes

## Environment Readiness Checks
1. Confirm frontend is reachable in the browser.
2. Confirm backend `/health` responds.
3. Confirm authentication succeeds with a seeded validation user.
4. Confirm the database accepts reads/writes from the runtime.

## Validation Users
These are the standard seed credentials defined in `backend/prisma/seed.ts` and intended for validation once the database is available:

| Role | Email | Password | Notes |
|---|---|---|---|
| super_admin | `admin@sistema.com.br` | `Admin@123` | Permanent seed account |
| administrador | `admin@jumper.com.br` | `Admin@123` | Company admin seed |
| colaborador | `maria@jumper.com.br` | `Colab@123` | Collaborator seed |
| colaborador | `joao@jumper.com.br` | `Colab@123` | Collaborator seed |
| colaborador | `ana@jumper.com.br` | `Colab@123` | Collaborator seed |

## Test Execution Order

### 1. Smoke / readiness
- Open the frontend home/login page
- Check `/health`
- Attempt login with the super admin seed

### 2. Authentication and routing
- Login as `super_admin`
- Verify redirect to super admin area
- Logout
- Login as `administrador`
- Verify redirect to company admin area
- Login as `colaborador`
- Verify redirect to collaborator dashboard

### 3. Core business flows
- Mark point as collaborator
- Review point list / history
- Admin: create/edit/disable user
- Admin: update company settings
- Super admin: create company + initial admin
- Super admin: manage company details and admins

### 4. Pedagogical module
- Create/edit/delete curso
- Create/edit/delete turma
- Create/edit/delete cargo
- Create/edit/delete aula

### 5. Visual sanity checks
- Check header/logo proportion
- Confirm cards, buttons, and spacing look balanced
- Confirm login page branding is compact and consistent

## Evidence to Capture
- HTTP status codes
- Screenshots of each major screen
- API responses for create/update/delete actions
- Any runtime errors with exact message
- Final list of created validation users and passwords

## Stop Conditions
- Database authentication failure
- Login cannot complete
- Any protected route or mutation returns 500 instead of a domain error
- Browser flow diverges from the expected role-based routing

## Notes
- If the database is unavailable, stop the execution phase and fix the root cause before continuing.
- Keep the test plan aligned with the current seed data and role model.

## LGPD / PER-18 Regression Cases

These cases validate the technical privacy controls. They do not replace legal/DPO approval of the documents, purposes, legal bases, retention, or controller contact.

### LGPD-01 — Public legal documents

1. Open `/termos`, `/privacidade`, and `/cookies` while logged out.
2. Confirm each page loads the current document title, version, effective date, and development/legal-approval status.
3. Open the links from `/login` and confirm they point to the corresponding legal route instead of the signup page.

Expected: all documents are publicly readable and version metadata is visible.

### LGPD-02 — Mandatory signup consent

1. Open `/solicitar-assinatura` in a clean browser session.
2. Confirm the mandatory Terms/Privacy checkbox is unchecked.
3. Confirm the submit action is disabled before acceptance.
4. Fill the form and open the legal documents in a new tab.
5. Return to the signup tab and confirm the typed values remain.
6. Submit without mandatory acceptance.

Expected: the client blocks submission, identifies the checkbox error accessibly, and does not call the signup endpoint.

### LGPD-03 — Optional consent separation

1. Accept mandatory Terms/Privacy.
2. Leave marketing and newsletter unchecked.
3. Submit a valid signup.

Expected: signup succeeds; optional choices never block account creation.

### LGPD-04 — Server-side enforcement

1. Use browser DevTools or an API client to send `POST /api/public/solicitar-assinatura` without mandatory consent.
2. Repeat with a false mandatory value, duplicated type, unknown type, and stale document version.

Expected: every invalid request is rejected by the backend and no partial company, user, subscription, or consent records remain.

### LGPD-05 — Existing-user re-consent

1. Authenticate a user without current mandatory consent.
2. Request a protected dashboard or attendance operation.
3. Confirm redirection to `/privacidade/reconsentimento`.
4. Confirm logout and legal-document links remain available.
5. Accept the current versions and confirm return to the originally requested route.

Expected: protected operations are blocked until current mandatory consent exists; recovery routes remain usable.

### LGPD-06 — Consent history and optional revocation

1. Open `/privacidade/consentimentos` as an authenticated user.
2. Confirm current state and history are shown.
3. Grant an optional purpose.
4. Revoke the optional purpose.
5. Refresh the page.

Expected: the grant and revoke are separate history events; the original event is not overwritten.

### LGPD-07 — Export and tenant isolation

1. Download the authenticated user export.
2. Inspect the JSON locally without uploading it anywhere.
3. Confirm passwords, password hashes, JWTs, refresh tokens, session tokens, and other users are absent.
4. As an administrator, request consent history for a user in the same company.
5. Repeat for a user in another company.

Expected: own export succeeds; same-company history follows authorization; cross-company access returns `403`.

### LGPD-08 — Cookie and optional-script boundary

1. Open a clean browser session and inspect the Network panel.
2. Confirm the preference starts undecided.
3. Select necessary-only and reload.
4. Select optional categories and reload.
5. Change the preference back to necessary-only.

Expected: no optional third-party request occurs before a matching choice. Current application has no optional providers; future providers must use the centralized loader.

### LGPD-09 — Accessibility and responsive behavior

1. Complete the signup flow using keyboard only.
2. Inspect checkbox labels, error association, focus rings, and legal link purpose with a screen reader.
3. Repeat at mobile viewport width.

Expected: all mandatory controls are operable, errors are announced, focus remains visible, and legal text does not become unusable on mobile.

### LGPD Evidence

Record results in `qa/lgpd-test-evidence.md`. Never store passwords, tokens, raw exports, or unnecessary personal data in the repository or Jira.
