import type { Atc } from '@api/AssetsApi';
import type { ApiFixture } from '@ApiFixture';
import type { AsRole } from '@steps/SeedSteps';
import type { TestContextOptions } from '@TestContext';

import { SeedSteps } from '@steps/SeedSteps';
import { TestContext } from '@TestContext';

export type StepOutcome = 'passed' | 'failed' | 'blocked' | 'unmarked';

export type SettledResult = 'passed' | 'failed' | 'blocked' | 'skipped' | 'running' | 'unrun';

export interface Workbench {
  workspaceId: string
  projectId: string
  projectSlug: string
  moduleId: string
  environmentId: string
  environmentName: string
  userStoryId: string
  criterionId: string
}

export interface ChainedTest {
  bench: Workbench
  testId: string
  atcIds: string[]
}

export interface StartedRun {
  runId: string
  stepIds: string[][]
}

export class LatestResultSteps extends TestContext {
  private readonly asRole: AsRole;

  constructor(asRole: AsRole, options: TestContextOptions = {}) {
    super(options);
    this.asRole = asRole;
  }

  private async owner(): Promise<ApiFixture> {
    return this.asRole('owner');
  }

  async withSandbox(body: (workspaceId: string) => Promise<void>): Promise<void> {
    const seed = new SeedSteps(this.asRole);
    const sandbox = await seed.sandboxWorkspace();
    try {
      await body(sandbox.workspaceId);
    }
    finally {
      await seed.removeSandbox(sandbox.workspaceId);
    }
  }

  async workbench(workspaceId: string, projectName?: string): Promise<Workbench> {
    const owner = await this.owner();
    const [, { project }] = await owner.projects.createProject(workspaceId, this.data.createProject(
      projectName === undefined ? undefined : { name: projectName },
    ));
    const [, { module }] = await owner.projects.createModule(project.id, this.data.createModule());
    const environmentName = this.data.createEnvironmentName();
    const [, { environment }] = await owner.projects.createEnvironment(project.id, { name: environmentName });
    const [, { user_story: story }] = await owner.assets.createUserStory(module.id, this.data.createUserStory());
    const [, { acceptance_criterion: criterion }] = await owner.assets.createAcceptanceCriterion(story.id, {
      title: this.data.createAcceptanceCriterionTitle(),
    });
    return {
      workspaceId,
      projectId: project.id,
      projectSlug: project.slug,
      moduleId: module.id,
      environmentId: environment.id,
      environmentName,
      userStoryId: story.id,
      criterionId: criterion.id,
    };
  }

  async atc(bench: Workbench, title: string): Promise<Atc> {
    return this.atcIn({ bench, title });
  }

  async atcIn(args: { bench: Workbench, title: string, where?: { moduleId?: string, userStoryId?: string, criterionId?: string } }): Promise<Atc> {
    const { bench, title, where } = args;
    const owner = await this.owner();
    const [, { atc }] = await owner.assets.createAtc(this.data.createAtc({
      module_id: where?.moduleId ?? bench.moduleId,
      user_story_id: where?.userStoryId ?? bench.userStoryId,
      acceptance_criterion_ids: [where?.criterionId ?? bench.criterionId],
    }, { title }));
    return atc;
  }

  async module(args: { projectId: string, name: string, parentModuleId?: string }): Promise<string> {
    const owner = await this.owner();
    const [, { module }] = await owner.projects.createModule(args.projectId, {
      name: args.name,
      ...(args.parentModuleId === undefined ? {} : { parent_module_id: args.parentModuleId }),
    });
    return module.id;
  }

  async userStory(args: { moduleId: string, title?: string }): Promise<{ userStoryId: string, criterionId: string }> {
    const owner = await this.owner();
    const [, { user_story: story }] = await owner.assets.createUserStory(
      args.moduleId,
      this.data.createUserStory(args.title === undefined ? undefined : { title: args.title }),
    );
    const [, { acceptance_criterion: criterion }] = await owner.assets.createAcceptanceCriterion(story.id, {
      title: this.data.createAcceptanceCriterionTitle(),
    });
    return { userStoryId: story.id, criterionId: criterion.id };
  }

  async chain(bench: Workbench, atcIds: string[]): Promise<ChainedTest> {
    const owner = await this.owner();
    const [, { test }] = await owner.tests.createTest({
      title: this.data.createTestTitle(),
      atc_ids: atcIds,
      workspace_id: bench.workspaceId,
    });
    return { bench, testId: test.id, atcIds };
  }

  async startRun(chained: ChainedTest): Promise<StartedRun> {
    const owner = await this.owner();
    const [, { run }] = await owner.runs.createRun({
      test_id: chained.testId,
      environment_id: chained.bench.environmentId,
      executor_mode: 'agent',
    });
    return { runId: run.id, stepIds: run.atcs.map(runAtc => runAtc.steps.map(runStep => runStep.id)) };
  }

  async markPositions(started: StartedRun, outcomes: StepOutcome[]): Promise<void> {
    const owner = await this.owner();
    for (const [index, outcome] of outcomes.entries()) {
      if (outcome === 'unmarked') { continue; }
      for (const stepId of started.stepIds[index] ?? []) {
        await owner.runs.markStep({ runId: started.runId, stepId, payload: { status: outcome } });
      }
    }
  }

  async finishedRun(chained: ChainedTest, outcomes: StepOutcome[]): Promise<string> {
    const owner = await this.owner();
    const started = await this.startRun(chained);
    await this.markPositions(started, outcomes);
    const worst = outcomes.some(outcome => outcome === 'failed' || outcome === 'blocked');
    await owner.runs.finishRun(started.runId, { verdict: worst ? 'failed' : 'passed' });
    return started.runId;
  }

  async openRun(chained: ChainedTest, outcomes: StepOutcome[] = []): Promise<string> {
    const started = await this.startRun(chained);
    await this.markPositions(started, outcomes);
    return started.runId;
  }

  async submittedRun(
    chained: ChainedTest,
    args: { verdict: 'passed' | 'failed', durationSeconds: number },
  ): Promise<void> {
    const { bench } = chained;
    const ownerCookie = await this.asRole('owner', { via: 'cookie' });
    const [, minted] = await ownerCookie.tokens.mintToken({
      name: `${this.data.runPrefix}-ci`.slice(0, 80),
      scopes: ['run:execute'],
      workspace_id: bench.workspaceId,
      expires_in_days: 1,
    });
    try {
      const ci = await this.asRole('owner');
      ci.setAuthToken(minted.token);
      await ci.assets.submitAutomatedRun({
        test_id: chained.testId,
        environment: bench.environmentName,
        verdict: args.verdict,
        duration_seconds: args.durationSeconds,
        steps: Array.from({ length: chained.atcIds.length }, (_, index) => ({
          position: index + 1,
          result: args.verdict === 'passed' ? 'pass' as const : 'fail' as const,
        })),
        idempotency_key: this.data.createTestId('sub').slice(0, 64),
      });
    }
    finally {
      await ownerCookie.tokens.revokeToken(minted.id);
    }
  }

  async settle(bench: Workbench, items: { atcId: string, result: SettledResult }[]): Promise<void> {
    const groups = ['passed', 'failed', 'blocked', 'skipped', 'running'] as const;
    for (const result of groups) {
      const atcIds = items.filter(item => item.result === result).map(item => item.atcId);
      if (atcIds.length === 0) { continue; }
      const chained = await this.chain(bench, atcIds);
      if (result === 'running') {
        await this.openRun(chained);
      }
      else if (result === 'skipped') {
        await this.finishedRun(chained, atcIds.map(() => 'unmarked' as const));
      }
      else {
        await this.finishedRun(chained, atcIds.map(() => result));
      }
    }
  }

  async ageRun(runId: string, seconds: number): Promise<void> {
    const owner = await this.owner();
    const [, { run }] = await owner.runs.getRun(runId);
    const remaining = Date.parse(run.started_at) + seconds * 1000 - Date.now();
    if (remaining > 0) {
      await new Promise(resolve => setTimeout(resolve, remaining));
    }
  }

  async archiveAtc(atcId: string): Promise<void> {
    const owner = await this.owner();
    await owner.assets.archiveAtc(atcId);
  }
}
