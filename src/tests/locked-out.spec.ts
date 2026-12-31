import { expect, test } from '../fixtures';
import { LOCKED_OUT_ERROR } from '../test-data/login.data';

// Runs only in the `locked-out` project, which exists only when SAUCE_LOCKED_OUT_USER is set.
test('TC03 - locked-out account is refused with the locked-out error', async ({
  page,
  login,
  account,
}) => {
  await login.fillForm(account);
  await login.submit();

  await expect(page).not.toHaveURL(/inventory\.html/);
  await expect(login.errorMessage).toHaveText(LOCKED_OUT_ERROR);
});
