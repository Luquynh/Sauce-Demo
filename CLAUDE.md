# Working on this project

Read `HANDOFF.md` first. Credentials come only from env (`.env`, see `.env.example`); never write them in code.

## Fixing a test that failed on CI (keep it cheap)

Go from smallest to largest source; stop as soon as the cause is clear.

1. Failed test names + error lines: `gh run view <run-id> --log-failed | grep -E "Error|expect|›" | head -50`. Do not read the full log.
2. Page state at failure: `gh run download <run-id> -n failures-<username> -D .ci-failures`, then read only the `error-context.md` of the failing test.
3. Reproduce locally, one test, one account, no retries:
   `npx playwright test --project=<username> -g "<test id>" --retries=0 --reporter=line`
4. Only if still unclear: trace (`npx playwright show-trace <trace.zip>`), and look at it yourself rather than reading it as text.

After the fix, rerun only what failed: `npx playwright test --last-failed`, then `npm run check`.
Do not open `playwright-report/`, `allure-report/`, videos or traces as text: they are large and hold little extra.
