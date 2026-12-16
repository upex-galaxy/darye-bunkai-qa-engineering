import { expect, test } from '@TestFixture';

test.describe('Foundation smoke: UI', { tag: ['@critical'] }, () => {
  test('should load the home page under the owner saved session', async ({ uiAs }) => {
    const owner = await uiAs('owner');
    await owner.page.goto(owner.buildUrl('/home'));

    await expect(owner.page).not.toHaveURL(/\/login/);
    await owner.accountMenu.open();
    await expect(owner.accountMenu.signOutItem).toBeVisible();
  });
});
