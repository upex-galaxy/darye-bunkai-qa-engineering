import type { BrowserSession } from '@steps/SignOutSteps';

import { APP_PAGE, webPatPayloads } from '@data/BK-2706';
import { SignOutSteps } from '@steps/SignOutSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2706: sign out from the account menu ends only this browser', { tag: ['@regression'] }, () => {
  test('BK-3320: should end only this browser and keep the other session and every active PAT working when Sign out is chosen given a person signed in on two browsers with 3 active PATs', async ({ browser, playwright }) => {
    const steps = new SignOutSteps(playwright);
    let second: BrowserSession | undefined;
    try {
      const first = await steps.browserSession(browser, { slot: 4, label: 'tc2-first' });
      second = await steps.browserSession(browser, { slot: 4, label: 'tc2-second' });
      const pats = await steps.mintPats(first.api, webPatPayloads('tc2'));
      const patIds = pats.map(pat => pat.id).sort();
      await steps.keepOnlyActive(first.api, patIds);
      expect((await first.api.tokens.activeTokens()).map(token => token.id).sort(), 'exactly the 3 seeded PATs are active').toEqual(patIds);
      for (const session of [first, second]) {
        await session.ui.page.goto(APP_PAGE);
        await expect(session.ui.page.getByTestId('account-menu-trigger')).toBeVisible();
      }

      const firstState = await first.context.storageState();

      await first.ui.accountMenu.signOutThisBrowserOnly();

      const [replayedMe] = await (await steps.replay(firstState)).auth.getMe();
      expect(replayedMe.status(), 'the first browser session is ended on the server').toBe(401);
      await second.ui.page.reload();
      expect(new URL(second.ui.page.url()).pathname, 'the second browser stays signed in').not.toBe('/login');
      await expect(second.ui.page.getByTestId('account-menu-trigger')).toBeVisible();
      const probe = await steps.bare();
      for (const pat of pats) {
        expect(await probe.tokens.listStatus(pat.token), 'each PAT still authenticates').toBe(200);
      }
    }
    finally {
      if (second !== undefined) {
        const [secondMe] = await second.api.auth.getMe();
        if (secondMe.status() === 200) {
          await steps.keepOnlyActive(second.api, []);
        }
      }
      await steps.dispose();
    }
  });
});
