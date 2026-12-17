import { withWrongPassword } from '@data/BK-1786';
import { config, test } from '@TestFixture';

test.describe.serial('BK-1786: sign in through the API with email and password', { tag: ['@regression'] }, () => {
  test('BK-3358: should sign in and authenticate on /me with the issued PAT when the credentials are valid given a confirmed user', async ({ api }) => {
    const outsider = config.userFor('outsider');
    api.clearAuthToken();

    const [, body] = await api.auth.signInSuccessfully(outsider);

    await api.tokens.revokeToken(body.pat.id);
  });

  test('BK-3359: should answer 401 unauthorized and issue no token when the credentials are invalid given a confirmed user and a wrong password', async ({ api }) => {
    const outsider = config.userFor('outsider');
    api.clearAuthToken();

    await api.auth.signInWithInvalidCredentials(withWrongPassword(outsider));
  });
});
