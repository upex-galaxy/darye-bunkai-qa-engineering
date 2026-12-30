import type { BrowserSession, FreshSession } from '@steps/SignOutSteps';

import { APP_PAGE, EVERYWHERE_ANSWER, EVERYWHERE_MESSAGE, webPatPayloads } from '@data/BK-2706';
import { SignOutSteps } from '@steps/SignOutSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2706: sign out everywhere from the account menu revokes the tokens and ends every session', { tag: ['@regression'] }, () => {
  test('BK-3322: should end every session, revoke the 3 active PATs and report the count when Sign out everywhere is confirmed given a person signed in on two browsers with 3 active PATs', async ({ browser, playwright }) => {
    test.slow();
    const steps = new SignOutSteps(playwright);
    let first: BrowserSession | undefined;
    let other: BrowserSession | undefined;
    let post: FreshSession | undefined;
    let workspaceId: string | undefined;
    const otherOwnIds: string[] = [];
    try {
      first = await steps.browserSession(browser, { slot: 5, label: 'tc4-first' });
      const second = await steps.browserSession(browser, { slot: 5, label: 'tc4-second' });
      other = await steps.browserSession(browser, { slot: 3, label: 'tc4-other' });
      otherOwnIds.push(other.signin.pat.id);
      workspaceId = await steps.sharedWorkspace(first, other);
      const otherPats = await steps.mintPats(other.api, webPatPayloads('tc4-other', 2));
      otherOwnIds.push(...otherPats.map(pat => pat.id));
      const revoked = await steps.revokedPat(first.api, 'tc4-r');
      const pats = await steps.mintPats(first.api, webPatPayloads('tc4'));
      const patIds = pats.map(pat => pat.id).sort();
      await steps.keepOnlyActive(first.api, patIds);
      expect((await first.api.tokens.activeTokens()).map(token => token.id).sort(), 'exactly the 3 seeded PATs are active').toEqual(patIds);
      const probe = await steps.bare();
      for (const pat of pats) {
        expect(await probe.tokens.listStatus(pat.token), 'each PAT authenticates before the action').toBe(200);
      }
      for (const session of [first, second, other]) {
        await session.ui.page.goto(APP_PAGE);
        await expect(session.ui.page.getByTestId('account-menu-trigger')).toBeVisible();
      }

      const firstState = await first.context.storageState();

      await first.ui.accountMenu.signOutEverywhereConfirmed({ answer: EVERYWHERE_ANSWER, message: EVERYWHERE_MESSAGE });

      const [replayedMe] = await (await steps.replay(firstState)).auth.getMe();
      expect(replayedMe.status(), 'the first browser session is ended on the server').toBe(401);
      await second.ui.page.reload();
      expect(new URL(second.ui.page.url()).pathname, 'the second browser is sent to /login').toBe('/login');
      for (const pat of pats) {
        expect(await probe.tokens.listStatus(pat.token), 'each revoked PAT is refused').toBe(401);
      }
      post = await steps.freshSession(5, 'tc4-post');
      expect((await post.api.tokens.tokenById(revoked.id))?.revoked_at, 'the already revoked PAT keeps its revoked_at').toBe(revoked.revokedAt);
      for (const pat of otherPats) {
        expect(await probe.tokens.listStatus(pat.token), 'the other member PAT still authenticates').toBe(200);
      }
      await other.ui.page.reload();
      expect(new URL(other.ui.page.url()).pathname, 'the other member stays signed in').not.toBe('/login');
      await expect(other.ui.page.getByTestId('account-menu-trigger')).toBeVisible();
    }
    finally {
      if (first !== undefined && workspaceId !== undefined) {
        const [firstMe] = await first.api.auth.getMe();
        const cleaner = post ?? (firstMe.status() === 200 ? first : undefined);
        await cleaner?.api.workspaces.softDeleteWorkspace(workspaceId);
      }
      if (post !== undefined) {
        await steps.keepOnlyActive(post.api, []);
      }
      if (other !== undefined) {
        const [otherMe] = await other.api.auth.getMe();
        if (otherMe.status() === 200) {
          await steps.revokeOwn(other.api, otherOwnIds);
        }
      }
      await steps.dispose();
    }
  });
});
