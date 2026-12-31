import { expect, test } from '../fixtures';
import { INVENTORY_TITLE } from '../test-data/login.data';

// The only place a valid password is typed. Runs once per account (project
// `setup-<username>`, trace off) and saves the session; every other test of that
// account starts from this session and never sees the password.
test('TC01 - account can log in and reach the inventory page', async ({
  page,
  login,
  account,
  authFile,
}) => {
  await login.fillForm(account);
  await login.submit();

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.getByTestId('title')).toHaveText(INVENTORY_TITLE);
  await page.context().storageState({ path: authFile });
});
