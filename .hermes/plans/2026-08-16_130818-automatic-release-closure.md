# Jumper Functional Parity Automatic Release Closure Plan

> **For Hermes:** Use subagent-driven-development skill to execute this plan task-by-task.

**Goal:** Close the already-pushed `jumper-functional-parity` change through controlled staging migration transition, automated QA, browser QA, and final release evidence.

**Architecture:** Keep Render backend + Netlify frontend, Prisma migrations as the deployment authority, and the existing multi-tenant/RLS/Stripe architecture. The code is already pushed to `main` at `e8c2406`; this plan covers only the remaining operational closure and verification work.

**Tech Stack:** Node.js, TypeScript, Prisma 5, PostgreSQL/Neon, Jest, React, Vite, Render, Netlify, Playwright/browser QA if available.

---

## Current Context and Assumptions

- Repository: `D:/hermes_workspace/BatePontosPadrao`.
- Commit already pushed: `e8c2406 feat: complete jumper functional parity`.
- Backend automated verification: 17 suites / 201 tests passing.
- Frontend verification: `tsc -b` and Vite build passing; 1,894 modules transformed.
- Shadow migration validation: `prisma migrate diff` returns `No difference detected` against the supplied non-production Neon shadow database.
- Migration chain now includes a generated initial schema baseline, multi-tenant/RLS migrations, Stripe migration, WU1/WU4A migrations, and final schema reconciliation.
- Remaining uncertainty: the existing staging/production `_prisma_migrations` state is unknown. Do not run `migrate resolve` or production deployment without reading that state first.
- Manual browser QA requires a staging frontend URL, backend/API URL if separate, and test accounts/data. Do not use production credentials in automated logs.

---

## Task 1: Prepare staging configuration

**Objective:** Ensure a disposable staging environment exists with the committed code and safe database credentials.

**Files:**
- Read: `render.yaml`
- Read: `netlify.toml`
- Read: `backend/prisma/schema.prisma`
- Read: `backend/.env.example`
- Do not modify production secrets or commit any `.env` file.

**Steps:**

1. Set the staging backend to commit `e8c2406` or the equivalent branch revision.
2. Configure staging `DATABASE_URL` to a staging database, never the supplied shadow database.
3. Configure `SHADOW_DATABASE_URL` only in the migration verification environment; never commit it.
4. Configure the required JWT, CORS, and Stripe test-mode variables.
5. Configure the staging frontend API base URL.
6. Confirm Render build command remains:

```bash
npm install && npx prisma generate && npx prisma migrate deploy && npx tsc
```

**Verification:**

```bash
curl -fsS "$STAGING_API_URL/health"
```

Expected: HTTP 200 and a healthy API response.

---

## Task 2: Inspect staging migration history before applying anything

**Objective:** Determine whether staging is a fresh database, an existing `db push` database, or a database with partial Prisma migration history.

**Files:**
- Read: `backend/prisma/migrations/*/migration.sql`
- Read: `backend/prisma/schema.prisma`
- No source changes.

**Steps:**

1. Use a read-only PostgreSQL query through a temporary secure session:

```sql
SELECT migration_name, finished_at, rolled_back_at, applied_steps_count
FROM _prisma_migrations
ORDER BY started_at;
```

2. Record whether the migration table exists.
3. Compare the returned migration names/checksums with the committed chain.
4. Inspect the presence of critical objects:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'tb_usuarios', 'tb_empresas', 'tb_configuracoes_empresa',
    'tb_cursos', 'tb_aulas', 'tb_turmas', 'tb_turma_aulas',
    'tb_assinaturas', 'tb_stripe_events'
  )
ORDER BY table_name;
```

**Decision rule:**

- Fresh database: run `npx prisma migrate deploy` normally.
- Existing database with matching migration history: run `npx prisma migrate deploy` normally.
- Existing database without matching history: stop, take a backup, and use a reviewed `prisma migrate resolve --applied` transition. Never mark migrations applied without verifying every schema object they represent.

---

## Task 3: Apply and verify staging migrations

**Objective:** Prove that the committed migration chain can initialize or upgrade staging safely.

**Files:**
- No source changes unless a verified migration defect is found.

**Fresh staging path:**

```bash
cd backend
DATABASE_URL="$STAGING_DATABASE_URL" npx prisma migrate deploy
DATABASE_URL="$STAGING_DATABASE_URL" npx prisma validate
DATABASE_URL="$STAGING_DATABASE_URL" npx prisma migrate status
```

**Existing staging path:**

1. Create a database backup/snapshot.
2. Run the migration plan against a disposable clone first.
3. Resolve only migrations already represented by the actual schema and database history.
4. Run `npx prisma migrate deploy`.
5. Verify no pending migrations remain.

**Verification queries:**

```sql
SELECT column_name
FROM information_schema.columns
WHERE table_name IN ('tb_usuarios', 'tb_registros_ponto', 'tb_turmas')
  AND column_name IN (
    'inhabilitado', 'telefone', 'feriado', 'faltou',
    'status', 'tipo', 'justificativa_fechamento', 'fechada_em'
  )
ORDER BY table_name, column_name;

SELECT indexname
FROM pg_indexes
WHERE indexname = 'unq_turma_aula_empresa_turma_aula';
```

Expected: all required columns and the tenant-safe unique index exist; no pending migration remains.

---

## Task 4: Run automated release gates against the final commit

**Objective:** Reproduce the final code and schema evidence after staging migration changes.

**Files:**
- No source changes.

**Commands:**

```bash
cd backend
npm test -- --runInBand
npx tsc --noEmit
npx prisma validate
npx prisma migrate diff \
  --from-migrations prisma/migrations \
  --to-schema-datamodel prisma/schema.prisma \
  --shadow-database-url "$SHADOW_DATABASE_URL" \
  --exit-code

cd ../frontend
npx tsc -b
npm run build
```

Expected:

- 17 suites / 201 tests pass.
- TypeScript exits 0.
- Prisma schema is valid.
- Migration diff prints `No difference detected`.
- Frontend build exits 0.

---

## Task 5: Execute bounded manual browser QA on staging

**Objective:** Validate runtime behavior that compilation and unit tests cannot prove.

**Files:**
- No source changes during QA.
- Create an external QA evidence file only if the QA tool requires it; do not commit credentials.

**Test accounts/data:**
- Administrator account.
- Enabled collaborator account.
- Disabled collaborator account.
- Professor account with an assigned course/turma.
- Course with at least three lessons.

**Scenarios:**

1. Login succeeds and redirects by role.
2. Session expires at the absolute 10-minute boundary; expired sessions fail closed and redirect to login.
3. Disabled collaborator can read/export but cannot mutate point data, phone, or password.
4. Administrator can toggle collaborator inhabilitado status.
5. Collaborator can mark/unmark feriado with a valid justification.
6. Only administrator can mark faltou.
7. Professor can list assigned turmas, open diary, update a valid batch, and receives visible validation errors for invalid batches.
8. Excel import accepts a valid file and reports the imported count.
9. Excel import rejects malformed, duplicate, overlapping, cross-company, and partially invalid files without partial writes.
10. Different-company records are not visible or writable.

**Evidence:**

- Capture URL, role, action, expected result, actual result, and timestamp for each scenario.
- Redact credentials, tokens, personal data, and database URLs.
- Any failed scenario becomes a blocking defect; do not mark WU7.1 complete.

---

## Task 6: Resolve remaining defects, if any

**Objective:** Fix only staging-confirmed defects and expand regression tests.

**Rules:**

- Use strict TDD for every backend defect: RED → GREEN → REFACTOR.
- Add a regression test before changing production code.
- Re-run the full backend suite and frontend build.
- Re-run shadow migration diff if migrations change.
- Do not mutate production data during diagnosis.
- Keep one bounded correction cycle per reviewed issue.

---

## Task 7: Close SDD and release evidence

**Objective:** Mark the change complete only after migration transition and staging QA pass.

**Files:**
- Modify: `openspec/changes/jumper-functional-parity/tasks.md`
- Update: Engram topic `sdd/jumper-functional-parity/apply-progress`
- Save: final release-readiness memory

**Steps:**

1. Check WU7.1 only when automated gates, migration transition, and manual QA all pass.
2. Keep WU7.2 checked.
3. Record staging URL only if it is non-sensitive and safe to store.
4. Record migration history outcome and any `migrate resolve` operation.
5. Run the final repository status check:

```bash
git status --short --untracked-files=all
git log -1 --oneline
git ls-remote --heads origin main
```

6. Confirm the working tree contains no unintended tracked changes.
7. If fixes were required, create a conventional commit and push it.
8. Do not report “release ready” while any migration or QA warning remains.

---

## Risks and Tradeoffs

- **Existing migration history:** The highest risk. A production database may have been initialized with `db push` or manually applied SQL. Blindly running `migrate deploy` can fail on checksum/history conflicts.
- **Baseline migration:** The new baseline makes fresh initialization reproducible, but existing databases still require a controlled transition and backup.
- **Shadow database:** Must remain disposable. Never use production as the Prisma shadow database.
- **Stripe:** Use test-mode credentials in staging. Do not create or mutate live Stripe objects during QA.
- **Manual QA:** Build success does not prove timer expiry, role redirects, browser forms, or atomic Excel behavior.
- **Rollback:** For schema changes, restore the staging snapshot or use the documented migration rollback procedure; do not improvise destructive SQL.

---

## Completion Criteria

The change is fully closed only when all are true:

- [ ] Staging health endpoint returns 200.
- [ ] Staging migration history is understood and reconciled safely.
- [ ] `prisma migrate deploy` completes without pending migrations.
- [ ] `prisma migrate diff` returns `No difference detected`.
- [ ] Backend 17/201 automated tests pass.
- [ ] Frontend TypeScript and Vite build pass.
- [ ] Manual staging QA scenarios pass.
- [ ] WU7.1 and WU7.2 are checked in OpenSpec.
- [ ] Final commit is pushed to `origin/main`.
- [ ] No secrets, local agent artifacts, or unintended files are committed.

**Handoff:** Execute this plan only after providing the staging frontend/API URL and non-production test accounts. The shadow database is already available from the current session and must not be reused as the application staging database.
