import type { ApiFixture } from '@ApiFixture';
import type { RefusalActor, RefusalOrderRow, RefusalTarget } from '@data/BK-2542';
import type { RoleChangeWorld } from '@steps/RoleChangeSteps';

import { MALFORMED_UUID, REFUSAL_ORDER_ROWS } from '@data/BK-2542';
import { RoleChangeSteps } from '@steps/RoleChangeSteps';
import { test } from '@TestFixture';

test.describe('BK-2542: change a teammate role, refusal order', { tag: ['@regression'] }, () => {
  let steps: RoleChangeSteps;
  let world: RoleChangeWorld;
  let otherWorld: RoleChangeWorld;

  test.beforeEach(async ({ asRole }) => {
    steps = new RoleChangeSteps(asRole);
    world = await steps.build();
    otherWorld = await steps.build([]);
  });

  test.afterEach(async () => {
    await steps.teardown();
  });

  test('BK-2675: should refuse in the documented order, given several refusals apply at once', async ({ api }) => {
    api.clearAuthToken();
    const { client: boundElsewhere } = await steps.mintBoundAdminToken(otherWorld, 'owner');
    const strangerId = await steps.outsiderUserId();

    async function clientFor(actor: RefusalActor): Promise<ApiFixture> {
      if (actor === 'none') {
        return api;
      }
      if (actor === 'boundElsewhere') {
        return boundElsewhere;
      }
      return steps.cookieOf(actor);
    }

    function targetId(row: RefusalOrderRow): string {
      const byTarget: Record<RefusalTarget, () => string> = {
        member: () => steps.userId(world, 'target'),
        owner: () => steps.userId(world, 'owner'),
        admin: () => steps.userId(world, 'admin'),
        self: () => steps.userId(world, row.actor === 'none' || row.actor === 'boundElsewhere' ? 'owner' : row.actor),
        stranger: () => strangerId,
      };
      return byTarget[row.target]();
    }

    for (const row of REFUSAL_ORDER_ROWS) {
      await test.step(row.name, async () => {
        const client = await clientFor(row.actor);
        await client.members.refuseInDocumentedOrder({
          workspaceId: row.workspaceId === 'valid' ? world.workspaceId : MALFORMED_UUID,
          userId: row.userId === 'valid' ? targetId(row) : MALFORMED_UUID,
          role: row.role,
          status: row.status,
          reason: row.reason,
        });
      });
    }

    const owner = await steps.cookieOf('owner');
    await owner.members.expectRoleUnchanged({ workspaceId: world.workspaceId, userId: steps.userId(world, 'target'), role: 'member' });
  });
});
