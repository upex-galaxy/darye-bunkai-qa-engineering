import type {
  ModuleKey,
  OtherProjectSeed,
  OtherWorkspaceSeed,
  SeededStory,
  StorefrontSeed,
  StoryKey,
} from '@data/BK-2487';
import type { AsRole } from '@steps/SeedSteps';

import type { TestContextOptions } from '@TestContext';
import {
  FOREIGN_STORY,
  MODULE_NAMES,
  OTHER_WORKSPACE,
  seededTestTitle,
  STORIES,
} from '@data/BK-2487';
import { SeedSteps } from '@steps/SeedSteps';
import { TestContext } from '@TestContext';

const STORY_KEYS = Object.keys(STORIES) as StoryKey[];

export class TraceabilitySteps extends TestContext {
  private readonly asRole: AsRole;

  private readonly seed: SeedSteps;

  constructor(asRole: AsRole, options: TestContextOptions = {}) {
    super(options);
    this.asRole = asRole;
    this.seed = new SeedSteps(asRole, options);
  }

  async arrangeStorefront(covered: StoryKey[]): Promise<StorefrontSeed> {
    const sandbox = await this.seed.sandboxWorkspace();
    try {
      return await this.seedStorefront(sandbox.workspaceId, covered);
    }
    catch (error) {
      await this.seed.removeSandbox(sandbox.workspaceId);
      throw error;
    }
  }

  async dispose(workspaceId: string): Promise<void> {
    await this.seed.removeSandbox(workspaceId);
  }

  async seedStorefront(workspaceId: string, covered: StoryKey[]): Promise<StorefrontSeed> {
    const owner = await this.asRole('owner');

    const [, { project }] = await owner.projects.createProject(workspaceId, this.data.createProject());
    const [, { environment }] = await owner.projects.createEnvironment(project.id, {
      name: this.data.createEnvironmentName(),
    });

    const moduleIds = {} as Record<ModuleKey, string>;
    for (const key of Object.keys(MODULE_NAMES) as ModuleKey[]) {
      const [, { module }] = await owner.projects.createModule(project.id, { name: MODULE_NAMES[key] });
      moduleIds[key] = module.id;
    }

    const stories = {} as Record<StoryKey, SeededStory>;
    for (const key of STORY_KEYS) {
      const definition = STORIES[key];
      const [, { user_story: story }] = await owner.assets.createUserStory(moduleIds[definition.module], {
        title: definition.title,
        ...(definition.externalId ? { external_id: definition.externalId } : {}),
      });
      const criterionIds: string[] = [];
      const atcIds: string[] = [];
      if (covered.includes(key)) {
        for (const criterionTitle of definition.criteria) {
          const [, { acceptance_criterion: criterion }] = await owner.assets.createAcceptanceCriterion(story.id, {
            title: criterionTitle,
          });
          const [, { atc }] = await owner.assets.createAtc(this.data.createAtc({
            module_id: moduleIds[definition.module],
            user_story_id: story.id,
            acceptance_criterion_ids: [criterion.id],
          }));
          criterionIds.push(criterion.id);
          atcIds.push(atc.id);
        }
        const [, { test }] = await owner.tests.createTest({
          title: seededTestTitle(key),
          atc_ids: atcIds,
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
      }
      if (definition.archived) {
        await owner.projects.archiveUserStory(story.id);
      }
      stories[key] = {
        id: story.id,
        key,
        label: definition.externalId ? `${definition.externalId} ${definition.title}` : definition.title,
        criterionIds,
      };
    }

    return { workspaceId, projectId: project.id, projectSlug: project.slug, moduleIds, stories };
  }

  async seedOtherProject(workspaceId: string): Promise<OtherProjectSeed> {
    const owner = await this.asRole('owner');
    const [, { project }] = await owner.projects.createProject(workspaceId, this.data.createProject());
    const [, { module }] = await owner.projects.createModule(project.id, this.data.createModule());
    const [, { user_story: story }] = await owner.assets.createUserStory(module.id, {
      title: FOREIGN_STORY.title,
      external_id: FOREIGN_STORY.externalId,
    });
    return { projectId: project.id, storyId: story.id };
  }

  async seedOtherWorkspace(): Promise<OtherWorkspaceSeed> {
    const outsider = await this.asRole('outsider');
    const [, created] = await outsider.workspaces.createWorkspace(this.data.createWorkspace());
    const workspaceId = created.workspace.id;
    try {
      const [, { project }] = await outsider.projects.createProject(workspaceId, {
        name: `${this.data.runPrefix} ${OTHER_WORKSPACE.projectName}`,
      });
      const [, { module }] = await outsider.projects.createModule(project.id, { name: OTHER_WORKSPACE.moduleName });
      const [, { user_story: story }] = await outsider.assets.createUserStory(module.id, {
        title: OTHER_WORKSPACE.story.title,
        external_id: OTHER_WORKSPACE.story.externalId,
      });
      return { workspaceId, projectId: project.id, storyId: story.id };
    }
    catch (error) {
      await this.removeWorkspaceAs('outsider', workspaceId);
      throw error;
    }
  }

  async removeWorkspaceAs(role: 'owner' | 'outsider', workspaceId: string): Promise<void> {
    const cookieClient = await this.asRole(role, { via: 'cookie' });
    await cookieClient.workspaces.softDeleteWorkspace(workspaceId);
  }
}
