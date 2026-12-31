# SauceDemo Login Automation - Playwright POM

Automation project implemented with **Playwright Test + TypeScript + Page Object Model**.

## Project structure

```text
src/fixtures/index.ts                    # test.extend fixture (fresh page per test); re-exports expect
src/pages/login.page.ts       # Locators, page actions
src/tests/login.spec.ts       # Test cases, all expect() calls
src/test-data/types.ts                    # Shared types for test data
src/test-data/login.data.ts   # buildLoginData() factory and shared constants
playwright.config.ts                      # Chromium project, timeouts, reporter
eslint.config.mjs                         # ESLint (typescript-eslint, playwright, kebab-case files)
.prettierrc.json                          # Prettier formatting rules
```

## Requirements

- Node.js 22.15 or newer (needed for `--use-system-ca`, see below)
- npm

## Install and run

```bash
npm install
npx playwright install chromium
npm test
```

### Browser download fails with `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`

On networks that intercept HTTPS (for example a corporate proxy), Node does not trust the company root certificate and the Playwright browser download fails. Tell Node to use the Windows certificate store:

```powershell
$env:NODE_OPTIONS = "--use-system-ca"
npx playwright install chromium
npm test
```

To make this permanent for your Windows user, run once:

```powershell
[Environment]::SetEnvironmentVariable('NODE_OPTIONS', '--use-system-ca', 'User')
```

`npm test` runs headed locally (`headless: IS_CI` in `playwright.config.ts`); CI stays headless since it has no display.

Run in Playwright UI mode:

```bash
npm run test:ui
```

Open the HTML report after a test run:

```bash
npm run report
```

Code quality checks:

```bash
npm run check         # typecheck + lint + format:check in one go
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint (includes no-floating-promises)
npm run format:check  # Prettier
```

Point at another environment with `BASE_URL`:

```bash
BASE_URL=https://www.saucedemo.com npx playwright test
```

## Accounts and parallel runs

No username or password is written in code. They come only from the environment:

| Variable                | Meaning                                                 |
| ----------------------- | ------------------------------------------------------- |
| `SAUCE_USERS`           | Required. Comma-separated usernames                     |
| `SAUCE_PASSWORD`        | Required, secret. Password shared by those users        |
| `SAUCE_LOCKED_OUT_USER` | Optional. A user the site must refuse (TC03, runs once) |
| `BASE_URL`              | Optional. Target site                                   |

Missing a required variable stops the run at start with `Missing env ...`.

Every user in `SAUCE_USERS` becomes one Playwright project named after the username, running login (TC01–TC02) and checkout (CO01–CO04) with that account. The report groups results by username.

### Local, 3 users in parallel

Copy `.env.example` to `.env` (git-ignored) and fill it, then:

```powershell
npx playwright test --workers=3          # all users in parallel
npx playwright test --project=<username> # one user only
```

Variables set in the shell win over `.env`.

### CI, 3 users in parallel (`.github/workflows/e2e.yml`)

- Repository variable `SAUCE_USERS`, optional variable `SAUCE_LOCKED_OUT_USER`, secret `SAUCE_PASSWORD`.
- Job `plan` splits `SAUCE_USERS` into a matrix; job `test` runs once per user in parallel (`fail-fast: false`, so one failing user does not cancel the others). The locked-out case runs in the first job only.
- Job `report` merges the per-user blob reports into one HTML report (artifact `playwright-report`).
- A manual run (`workflow_dispatch`) can pass a different user list.

Known: `problem_user` fails CO01, CO02 and CO04 by design of the site (its Last Name field does not accept input).

## Reports

Every run writes both reports:

- Playwright HTML: `npm run report` (local). On CI: artifact `playwright-report` (merged from all users).
- Allure: results go to `allure-results/`; `npm run allure` builds and opens the report (`npm run allure:generate` builds only). On CI: artifact `allure-report`, and on `main` it is published to GitHub Pages (enable Settings > Pages > Source: GitHub Actions).

Passwords never reach a report: each account logs in once in project `setup-<username>` (trace off, password typed via `fillSecret`, so no `Fill "<password>"` step), saves the session to `.auth/` (git-ignored), and every other test reuses it. Verified by scanning blob report, Allure results and traces with tracing forced on: the only hit was the SauceDemo login page itself, which prints the demo password in its HTML.

## Running the workflow locally with act (no commit needed)

[act](https://github.com/nektos/act) runs `.github/workflows/*.yml` in Docker on your machine. Needs Docker (Docker Desktop, Rancher Desktop or Podman).

```powershell
winget install nektos.act
# .vars:    SAUCE_USERS=...   and   SAUCE_LOCKED_OUT_USER=...
# .secrets: SAUCE_PASSWORD=...           (both files are git-ignored)
act push --var-file .vars --secret-file .secrets --artifact-server-path $env:TEMP\act-artifacts
```

The `pages` job only runs on `main` on GitHub; locally it is skipped.
