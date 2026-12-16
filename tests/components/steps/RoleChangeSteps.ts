import type { BugsApi } from '@api/BugsApi';
import type { ApiFixture } from '@ApiFixture';
import type { RefusalActor } from '@data/BK-2542';
import type { AsRole, InvitableRole } from '@steps/SeedSteps';
import type { TestContextOptions } from '@TestContext';

import type { Role } from '@variables';
import { SeedSteps } from '@steps/SeedSteps';
import { TestContext } from '@TestContext';

export interface RoleChangeWorld {
  workspaceId: string
  workspaceName: string
  userIds: Partial<Record<Role, string>>
}

export class RoleChangeSteps extends TestContext {
  private readonly asRole: AsRole;

  private readonly seed: SeedSteps;

  private readonly workspaceIds: string[] = [];

  private readonly mintedTokens: { role: Role, tokenId: string }[] = [];

  constructor(asRole: AsRole, options: TestContextOptions = {}) {
    super(options);
    this.asRole = asRole;
    this.seed = new SeedSteps(asRole, options);
  }

  async build(roles: InvitableRole[] = ['admin', 'member', 'viewer', 'target']): Promise<RoleChangeWorld> {
    const sandbox = await this.seed.sandboxWorkspace(roles);
    this.workspaceIds.push(sandbox.workspaceId);
    const userIds: Partial<Record<Role, string>> = {};
    for (const member of sandbox.members) {
      userIds[member.role] = member.userId;
    }
    return { workspaceId: sandbox.workspaceId, workspaceName: sandbox.workspaceSlug, userIds };
  }

  userId(world: RoleChangeWorld, role: Role): string {
    const id = world.userIds[role];
    if (!id) {
      throw new Error(`Role "${role}" is not part of workspace ${world.workspaceId}.`);
    }
    return id;
  }

  async cookieOf(role: Role): Promise<ApiFixture> {
    return this.asRole(role, { via: 'cookie' });
  }

  async emailOf(role: Role): Promise<string> {
    const client = await this.asRole(role);
    const [, me] = await client.auth.getMe();
    if (!me.user.email) {
      throw new Error(`Role "${role}" has no email on /me.`);
    }
    return me.user.email;
  }

  async outsiderUserId(): Promise<string> {
    const outsider = await this.asRole('outsider');
    const [, me] = await outsider.auth.getMe();
    return me.user.id;
  }

  async setRole(world: RoleChangeWorld, change: { target: Role, role: 'viewer' | 'member' | 'admin' }): Promise<void> {
    const owner = await this.cookieOf('owner');
    await owner.members.changeMemberRole({
      workspaceId: world.workspaceId,
      userId: this.userId(world, change.target),
      payload: { role: change.role },
    });
  }

  async mintBoundAdminToken(world: RoleChangeWorld, role: Role): Promise<{ client: ApiFixture, tokenId: string }> {
    const cookie = await this.cookieOf(role);
    const [, minted] = await cookie.tokens.mintToken({
      name: `${this.data.runPrefix}-admin-${role}`.slice(0, 60),
      scopes: ['workspace:admin'],
      workspace_id: world.workspaceId,
      expires_in_days: 1,
    });
    this.mintedTokens.push({ role, tokenId: minted.id });
    const client = await this.asRole(role);
    client.setAuthToken(minted.token);
    return { client, tokenId: minted.id };
  }

  async assignBugs(world: RoleChangeWorld, args: { count: number, assignee: Role }): Promise<string[]> {
    const owner = await this.asRole('owner');
    const [, { project }] = await owner.projects.createProject(world.workspaceId, this.data.createProject());
    const [, { module }] = await owner.projects.createModule(project.id, this.data.createModule());
    const bugs = await this.bugs();
    const assigneeUserId = this.userId(world, args.assignee);
    const bugIds: string[] = [];
    for (let index = 1; index <= args.count; index++) {
      const [, created] = await bugs.createBug({
        project_id: project.id,
        module_id: module.id,
        title: `${this.data.runPrefix} bug ${index}`,
        severity: 'P3',
      });
      await bugs.assignBug({ bugId: created.bug.id, assigneeUserId });
      bugIds.push(created.bug.id);
    }
    return bugIds;
  }

  async bugs(): Promise<BugsApi> {
    const owner = await this.asRole('owner');
    return owner.bugs;
  }

  async clientForActor(actor: RefusalActor, args: { unauthenticated: ApiFixture, boundElsewhere: ApiFixture }): Promise<ApiFixture> {
    if (actor === 'none') {
      return args.unauthenticated;
    }
    if (actor === 'boundElsewhere') {
      return args.boundElsewhere;
    }
    return this.cookieOf(actor);
  }

  async countUnassignedBugEntries(workspaceId: string): Promise<number> {
    const owner = await this.cookieOf('owner');
    let count = 0;
    let cursor: string | undefined;
    do {
      const [, page] = await owner.activity.listActivity({ workspace_id: workspaceId, kind: 'bugs', limit: 50, cursor });
      count += page.items.filter(item => item.action === 'bug.unassigned').length;
      cursor = page.next_cursor ?? undefined;
    } while (cursor);
    return count;
  }

  async teardown(): Promise<void> {
    for (const minted of this.mintedTokens) {
      try {
        const cookie = await this.cookieOf(minted.role);
        await cookie.tokens.revokeToken(minted.tokenId);
      }
      catch (error) {
        console.warn(`Teardown: token ${minted.tokenId} was not revoked: ${String(error)}`);
      }
    }
    for (const workspaceId of this.workspaceIds) {
      try {
        await this.seed.removeSandbox(workspaceId);
      }
      catch (error) {
        console.warn(`Teardown: workspace ${workspaceId} was not removed: ${String(error)}`);
      }
    }
  }
}
