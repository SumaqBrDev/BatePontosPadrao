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
