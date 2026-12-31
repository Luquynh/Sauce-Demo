# Handoff — SauceDemo automation

Status: login + checkout **done and verified** (2027-01-01).

## What exists

- Credentials only in env (`SAUCE_USERS`, `SAUCE_PASSWORD`, optional `SAUCE_LOCKED_OUT_USER`), read by `src/test-data/accounts.ts`; missing ones fail the run at start. `.env.example` lists them.
- `playwright.config.ts`: one project per user (named by username) running `login.spec.ts` (TC01–TC02) and `checkout.spec.ts` (CO01–CO04); project `locked-out` (TC03, `locked-out.spec.ts`) only when `SAUCE_LOCKED_OUT_USER` is set. CI reporter is blob (merged by the workflow).
- Login is a fixture: `inventory` in `src/fixtures/index.ts` logs in as the project's `account`.
- Reports: Playwright HTML + Allure 3. Password safety: per-account `setup-<user>` project (auth.setup.ts, trace off, `fillSecret`) saves the session; other tests use storageState. Scanned all outputs with trace forced on: no leak from our code.
- CI schedule (Mon–Fri 08:00 VN) is written but commented out in e2e.yml and uploads `failures-<user>` (error-context.md only). Cheap CI-fix procedure is in `CLAUDE.md`.
- CI: `.github/workflows/e2e.yml` — plan → matrix test per user → report (merged Playwright HTML + Allure) → pages (main only). Never run on GitHub or act (not a git repo; no Docker on this machine).

## Last verified run

3 users (standard_user, visual_user, performance_glitch_user) + locked-out, `--workers=3`: 19 passed. Typecheck/lint clean. Blob merge tried locally with one report.

## Next

- Not a git repo yet — ask before `git init`/committing.
- Possible coverage: cancel/continue-shopping, sorting, remove from cart, `error_user`.
