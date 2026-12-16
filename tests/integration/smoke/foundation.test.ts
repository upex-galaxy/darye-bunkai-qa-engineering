import { SeedSteps } from '@steps/SeedSteps';
import { expect, test } from '@TestFixture';

test.describe('Foundation smoke: API', { tag: ['@critical'] }, () => {
  test('should resolve the owner PAT on /me and create then soft-delete a sandbox workspace', async ({ asRole }) => {
    const owner = await asRole('owner');
    const [, me] = await owner.auth.getMe();
    expect(me.auth.source).toBe('bearer');

    const seed = new SeedSteps(asRole);
    const sandbox = await seed.sandboxWorkspace();
    const [, { workspace }] = await owner.workspaces.getWorkspace(sandbox.workspaceId);
    expect(workspace.owner_user_id).toBe(me.user.id);

    await seed.removeSandbox(sandbox.workspaceId);
  });
});
