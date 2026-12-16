import type { ApiFixture } from '@ApiFixture';
import type { SandboxMember, SandboxWorkspace, SeededProject } from '@data/types';
import type { InviteRole } from '@schemas/members.types';
import type { TestContextOptions } from '@TestContext';
import type { Role } from '@variables';

import { TestContext } from '@TestContext';

export type AsRole = (role: Role, options?: { via?: 'pat' | 'cookie' }) => Promise<ApiFixture>;

export type InvitableRole = Exclude<Role, 'owner' | 'outsider'>;

const INVITE_ROLE: Record<InvitableRole, InviteRole> = {
  admin: 'admin',
  member: 'member',
  viewer: 'viewer',
  target: 'member',
};

export class SeedSteps extends TestContext {
  private readonly asRole: AsRole;

  constructor(asRole: AsRole, options: TestContextOptions = {}) {
    super(options);
    this.asRole = asRole;
  }

  async sandboxWorkspace(roles: InvitableRole[] = []): Promise<SandboxWorkspace> {
    const owner = await this.asRole('owner');
    const ownerCookie = await this.asRole('owner', { via: 'cookie' });

    const [, created] = await owner.workspaces.createWorkspace(this.data.createWorkspace());
    const [, ownerMe] = await owner.auth.getMe();
    const members: SandboxMember[] = [{ role: 'owner', userId: ownerMe.user.id }];

    for (const role of roles) {
      const invitee = await this.asRole(role);
      const [, me] = await invitee.auth.getMe();
      const [, invite] = await ownerCookie.members.inviteMember(created.workspace.id, {
        email: me.user.email ?? '',
        role: INVITE_ROLE[role],
      });
      await invitee.members.acceptInvite(invite.token);
      members.push({ role, userId: me.user.id });
    }

    return { workspaceId: created.workspace.id, workspaceSlug: created.workspace.slug, members };
  }

  async removeSandbox(workspaceId: string): Promise<void> {
    const ownerCookie = await this.asRole('owner', { via: 'cookie' });
    await ownerCookie.workspaces.softDeleteWorkspace(workspaceId);
  }

  async seededProject(workspaceId: string): Promise<SeededProject> {
    const owner = await this.asRole('owner');

    const [, { project }] = await owner.projects.createProject(workspaceId, this.data.createProject());
    const [, { module }] = await owner.projects.createModule(project.id, this.data.createModule());
    const [, { environment }] = await owner.projects.createEnvironment(project.id, {
      name: this.data.createEnvironmentName(),
    });
    const [, { user_story: story }] = await owner.assets.createUserStory(module.id, this.data.createUserStory());
    const [, { acceptance_criterion: criterion }] = await owner.assets.createAcceptanceCriterion(story.id, {
      title: this.data.createAcceptanceCriterionTitle(),
    });
    const [, { atc }] = await owner.assets.createAtc(this.data.createAtc({
      module_id: module.id,
      user_story_id: story.id,
      acceptance_criterion_ids: [criterion.id],
    }));
    const [, { test }] = await owner.tests.createTest({
      title: this.data.createTestTitle(),
      atc_ids: [atc.id],
      workspace_id: workspaceId,
    });
    const [, { run }] = await owner.runs.createRun({
      test_id: test.id,
      environment_id: environment.id,
      executor_mode: 'agent',
    });
    for (const runAtc of run.atcs) {
      for (const runStep of runAtc.steps) {
        await owner.runs.markStep({ runId: run.id, stepId: runStep.id, payload: { status: 'passed' } });
      }
    }
    await owner.runs.finishRun(run.id, { verdict: 'passed' });

    return {
      workspaceId,
      projectId: project.id,
      projectSlug: project.slug,
      moduleId: module.id,
      environmentId: environment.id,
      userStoryId: story.id,
      acceptanceCriterionId: criterion.id,
      atcId: atc.id,
      testId: test.id,
      runId: run.id,
    };
  }
}
