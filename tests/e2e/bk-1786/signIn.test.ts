import { withWrongPassword } from '@data/BK-1786';
import { config, test } from '@TestFixture';

test.describe.serial('BK-1786: sign in on the login page with email and password', { tag: ['@regression'] }, () => {
  test('BK-3360: should leave /login and show the account menu when the credentials are valid given a confirmed user', async ({ ui }) => {
    const outsider = config.userFor('outsider');
    await ui.login.goto();

    await ui.login.loginSuccessfully(outsider);
  });

  test('BK-3361: should show the sign-in error and stay on /login when the credentials are invalid given a confirmed user and a wrong password', async ({ ui }) => {
    const outsider = config.userFor('outsider');
    await ui.login.goto();

    await ui.login.loginWithInvalidCredentials(withWrongPassword(outsider));
  });
});
