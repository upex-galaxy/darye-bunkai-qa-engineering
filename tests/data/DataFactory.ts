import type { TestCredentials, TestUser } from '@data/types';
import type { CreateAtcPayload, CreateUserStoryPayload } from '@schemas/assets.types';
import type { CreateModulePayload } from '@schemas/projects.types';
import type { CreateProjectPayload, CreateWorkspacePayload } from '@schemas/workspaces.types';

import { faker } from '@faker-js/faker';
import { config } from '@variables';

const RUN_ID = `${Date.now().toString(36)}${faker.string.alphanumeric(4).toLowerCase()}`;

export class DataFactory {
  private static uniqueId(): string {
    return `${Date.now()}-${faker.string.alphanumeric(6)}`;
  }

  private static testEmail(prefix = 'test'): string {
    const id = faker.string.alphanumeric(6).toLowerCase();
    const name = faker.person.firstName().toLowerCase();
    return `${prefix}.${name}.${id}@example.com`;
  }

  private static securePassword(): string {
    return `Test${faker.string.alphanumeric(8)}!`;
  }

  static get runPrefix(): string {
    return `qa-${config.worker.toLowerCase()}-${RUN_ID}`;
  }

  private static runName(kind: string): string {
    return `${this.runPrefix}-${kind}-${faker.string.alphanumeric(4).toLowerCase()}`;
  }

  static createUser(overrides?: Partial<TestUser>): TestUser {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();

    return {
      email: this.testEmail(),
      password: this.securePassword(),
      name: `${firstName} ${lastName}`,
      firstName,
      lastName,
      ...overrides,
    };
  }

  static createCredentials(overrides?: Partial<TestCredentials>): TestCredentials {
    return {
      email: this.testEmail(),
      password: this.securePassword(),
      ...overrides,
    };
  }

  static createTestId(prefix = 'test'): string {
    return `${prefix}-${this.uniqueId()}`;
  }

  static createWorkspace(overrides?: Partial<CreateWorkspacePayload>): CreateWorkspacePayload {
    const slug = this.runName('ws').slice(0, 40);
    return { name: slug, slug, ...overrides };
  }

  static createProject(overrides?: Partial<CreateProjectPayload>): CreateProjectPayload {
    return { name: this.runName('project'), ...overrides };
  }

  static createModule(overrides?: Partial<CreateModulePayload>): CreateModulePayload {
    return { name: this.runName('module'), ...overrides };
  }

  static createUserStory(overrides?: Partial<CreateUserStoryPayload>): CreateUserStoryPayload {
    return { title: `${this.runPrefix} ${faker.hacker.phrase()}`.slice(0, 200), ...overrides };
  }

  static createAcceptanceCriterionTitle(): string {
    return `${this.runPrefix} ${faker.hacker.phrase()}`.slice(0, 200);
  }

  static createAtc(
    refs: Pick<CreateAtcPayload, 'module_id' | 'user_story_id' | 'acceptance_criterion_ids'>,
    overrides?: Partial<CreateAtcPayload>,
  ): CreateAtcPayload {
    return {
      title: `${this.runPrefix} ${faker.hacker.phrase()}`.slice(0, 200),
      layer: 'API',
      steps: [{ position: 1, content: faker.hacker.phrase(), expected: faker.hacker.phrase() }],
      ...refs,
      ...overrides,
    };
  }

  static createTestTitle(): string {
    return `${this.runPrefix} ${faker.hacker.phrase()}`.slice(0, 200);
  }

  static createEnvironmentName(): string {
    return this.runName('env').slice(0, 50);
  }
}

export default DataFactory;
