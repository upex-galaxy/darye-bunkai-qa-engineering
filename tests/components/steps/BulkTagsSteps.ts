import type { BulkWorld, SeededTest } from '@data/BK-2474';
import type { SeededProject, TestSeed } from '@data/types';
import type { AsRole, InvitableRole } from '@steps/SeedSteps';
import type { TestContextOptions } from '@TestContext';

import { SeedSteps } from '@steps/SeedSteps';
import { TestContext } from '@TestContext';

export interface TestState {
  tags: string[]
  version: number
}

export class BulkTagsSteps extends TestContext {
  private readonly asRole: AsRole;

  constructor(asRole: AsRole, options: TestContextOptions = {}) {
    super(options);
    this.asRole = asRole;
  }

  async seedTests(args: { seeded: SeededProject, specs: TestSeed[] }): Promise<Record<string, SeededTest>> {
    const owner = await this.asRole('owner');
    const created: Record<string, SeededTest> = {};
    for (const spec of args.specs) {
      const [, { test }] = await owner.tests.createTest({
        title: spec.title,
        atc_ids: [args.seeded.atcId],
        workspace_id: args.seeded.workspaceId,
      });
      if (spec.tags && spec.tags.length > 0) {
        await owner.tests.setTestTags(test.id, { tags: spec.tags });
      }
      created[spec.title] = { id: test.id, title: spec.title };
    }
    return created;
  }

  async buildWorld(roles: InvitableRole[], specs: TestSeed[]): Promise<BulkWorld> {
    const seed = new SeedSteps(this.asRole);
    const sandbox = await seed.sandboxWorkspace(roles);
    const seeded = await seed.seededProject(sandbox.workspaceId);
    const tests = await this.seedTests({ seeded, specs });
    return { sandbox, seeded, tests, total: specs.length + 1 };
  }

  async seedVolumeTests(seeded: SeededProject, input: { count: number, tag: string }): Promise<string[]> {
    const owner = await this.asRole('owner');
    const ids: string[] = [];
    const batchSize = 8;
    for (let start = 0; start < input.count; start += batchSize) {
      const size = Math.min(batchSize, input.count - start);
      const batch = await Promise.all(
        Array.from({ length: size }, async (_, offset) => {
          const [, { test }] = await owner.tests.createTest({
            title: `Volume test ${String(start + offset + 1).padStart(3, '0')}`,
            atc_ids: [seeded.atcId],
            workspace_id: seeded.workspaceId,
          });
          return test.id;
        }),
      );
      ids.push(...batch);
    }
    const ceiling = 200;
    for (let start = 0; start < ids.length; start += ceiling) {
      await owner.tests.bulkEditTags({
        workspace_id: seeded.workspaceId,
        test_ids: ids.slice(start, start + ceiling),
        mode: 'add',
        tags: [input.tag],
        dry_run: false,
      });
    }
    return ids;
  }

  async snapshot(tests: Record<string, SeededTest>): Promise<TestState[]> {
    const owner = await this.asRole('owner');
    const states: TestState[] = [];
    for (const listed of Object.values(tests)) {
      states.push(await owner.tests.getTestState(listed.id));
    }
    return states;
  }
}
