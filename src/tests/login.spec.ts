import { expect, test } from '../fixtures';
import { PASSWORD_REQUIRED_ERROR } from '../test-data/login.data';

// Successful login (TC01) is auth.setup.ts. This file never types a password.
test.describe('Login', () => {
  // Start logged out, ignoring the account's saved session.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('TC02 - blocks submit when the password is missing', async ({ page, login, account }) => {
    await login.fillForm({ ...account, password: undefined });
    await login.submit();

    await expect(page).not.toHaveURL(/inventory\.html/);
    await expect(login.errorMessage).toHaveText(PASSWORD_REQUIRED_ERROR);
  });
});
