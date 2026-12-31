import { existsSync } from 'node:fs';
import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import type { AccountOptions } from './src/fixtures';
import { accountsFromEnv, authFileFor } from './src/test-data/accounts';

// Local runs read a .env file (git-ignored); on CI the variables come from the pipeline
// (variables + secrets). Variables already set in the shell win over the file.
if (existsSync('.env')) process.loadEnvFile('.env');

const IS_CI = Boolean(process.env.CI);
const BROWSER = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } };
const LOCKED_OUT_SUITE = /locked-out\.spec\.ts/;
const SETUP_SUITE = /auth\.setup\.ts/;
// For projects that type a password: traces store typed values, so no trace there.
const PASSWORD_SAFE = { trace: 'off' } as const;
const ACCOUNTS = accountsFromEnv();
const CI_REPORTERS: ReporterDescription[] = [['github'], ['blob']];
const LOCAL_REPORTERS: ReporterDescription[] = [['list'], ['html', { open: 'never' }]];

export default defineConfig<AccountOptions>({
  testDir: './src/tests',
  // Tests and projects (= accounts) run in parallel, up to `workers` at a time.
  fullyParallel: true,
  forbidOnly: IS_CI,
  // Retry only on CI, to absorb flaky third-party responses from the target site.
  retries: IS_CI ? 2 : 0,
  // Override per run with --workers=N (e.g. one worker per account).
  workers: IS_CI ? 1 : undefined,
  // CI: each parallel job writes a blob report; the workflow merges them into one HTML report.
  // Allure writes raw results to allure-results/ everywhere; `npm run allure` builds the report.
  reporter: [
    ...(IS_CI ? CI_REPORTERS : LOCAL_REPORTERS),
    // detail: false drops Playwright's auto steps (e.g. 'Fill "<password>"') from Allure;
    // named test.step() blocks are still reported.
    ['allure-playwright', { resultsDir: 'allure-results', detail: false, reportMatchers: true }],
  ],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    // SauceDemo marks elements with data-test="..."; getByTestId() reads that.
    testIdAttribute: 'data-test',
    // Headed locally for visibility; CI has no display, so it stays headless there.
    headless: IS_CI,
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  expect: {
    timeout: 5_000,
  },

  // Per account: `setup-<username>` types the password once (trace off, because a
  // trace records typed values) and saves the session; `<username>` reuses that
  // session for every other test. The project name is the username, so the report
  // and --project=<username> both work per account.
  projects: [
    ...ACCOUNTS.users.flatMap((account) => [
      {
        name: `setup-${account.username}`,
        testMatch: SETUP_SUITE,
        use: { ...BROWSER, ...PASSWORD_SAFE, account },
      },
      {
        name: account.username,
        testIgnore: [SETUP_SUITE, LOCKED_OUT_SUITE],
        dependencies: [`setup-${account.username}`],
        use: { ...BROWSER, account, storageState: authFileFor(account.username) },
      },
    ]),
    ...(ACCOUNTS.lockedOut
      ? [
          {
            name: 'locked-out',
            testMatch: LOCKED_OUT_SUITE,
            use: { ...BROWSER, ...PASSWORD_SAFE, account: ACCOUNTS.lockedOut },
          },
        ]
      : []),
  ],
});
