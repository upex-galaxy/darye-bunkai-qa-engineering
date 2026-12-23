import type { APIResponse } from '@playwright/test';
import type {
  BulkEditTestsPayload,
  BulkEditTestsResponse,
  CreateTestPayload,
  CreateTestResponse,
  SearchTestsQuery,
  SearchTestsResponse,
  SetTestTagsPayload,
  SetTestTagsResponse,
  TestResponse,
} from '@schemas/tests.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export type { CreateTestPayload, TestCase } from '@schemas/tests.types';

export interface BulkTagArgs {
  workspaceId: string
  tag: string
  testIds: string[]
}

export class TestsApi extends ApiBase {
  private readonly endpoints = {
    tests: '/tests',
    test: (id: string) => `/tests/${id}`,
    tags: (id: string) => `/tests/${id}/tags`,
    search: '/tests/search',
    bulkEdit: '/tests/bulk-edit',
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async createTest(payload: CreateTestPayload): Promise<[APIResponse, CreateTestResponse]> {
    const [response, body] = await this.apiPOST<CreateTestResponse, CreateTestPayload>(this.endpoints.tests, payload);
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async getTest(testId: string): Promise<[APIResponse, TestResponse]> {
    const [response, body] = await this.apiGET<TestResponse>(this.endpoints.test(testId));
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async setTestTags(testId: string, payload: SetTestTagsPayload): Promise<[APIResponse, SetTestTagsResponse]> {
    const [response, body] = await this.apiPUT<SetTestTagsResponse, SetTestTagsPayload>(this.endpoints.tags(testId), payload);
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async bulkEditTags(payload: BulkEditTestsPayload): Promise<[APIResponse, BulkEditTestsResponse]> {
    const [response, body] = await this.apiPOST<BulkEditTestsResponse, BulkEditTestsPayload>(this.endpoints.bulkEdit, payload);
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @atc('BK-2498')
  async addTagReportingChangedAndUnchanged(args: BulkTagArgs): Promise<[APIResponse, BulkEditTestsResponse]> {
    const [t1, t2, t3] = args.testIds;
    const before = await this.readTests(args.testIds);
    const [response, body] = await this.bulkEditTags({
      workspace_id: args.workspaceId,
      test_ids: args.testIds,
      mode: 'add',
      tags: [args.tag],
      dry_run: false,
    });
    expect(response.status()).toBe(200);
    expect(body.requested).toBe(3);
    expect(body.changed).toBe(2);
    expect(body.unchanged).toBe(1);
    expect(body.refused).toBe(0);

    const outcomeOf = (id: string) => body.outcomes.find(item => item.test_id === id);
    expect(outcomeOf(t1)?.outcome).toBe('changed');
    expect(outcomeOf(t1)?.tags).toEqual(['smoke']);
    expect(outcomeOf(t1)?.version).toBe(before[t1].version + 1);
    expect(outcomeOf(t2)?.outcome).toBe('unchanged');
    expect(outcomeOf(t3)?.outcome).toBe('changed');
    expect(outcomeOf(t3)?.tags).toEqual(['login', 'smoke']);

    const after = await this.readTests(args.testIds);
    expect(after[t1].tags).toEqual(['smoke']);
    expect(after[t1].version).toBe(before[t1].version + 1);
    expect(after[t2].tags).toEqual(['smoke']);
    expect(after[t2].version).toBe(before[t2].version);
    expect(after[t2].updated_at).toBe(before[t2].updated_at);
    expect(after[t3].tags).toEqual(['login', 'smoke']);
    expect(after[t3].version).toBe(before[t3].version + 1);
    return [response, body];
  }

  @atc('BK-2506')
  async removeTagFromHoldersOnly(args: BulkTagArgs): Promise<[APIResponse, BulkEditTestsResponse]> {
    const [t1, t2] = args.testIds;
    const before = await this.readTests(args.testIds);
    const [response, body] = await this.bulkEditTags({
      workspace_id: args.workspaceId,
      test_ids: args.testIds,
      mode: 'remove',
      tags: [args.tag],
      dry_run: false,
    });
    expect(response.status()).toBe(200);
    expect(body.requested).toBe(2);
    expect(body.changed).toBe(1);
    expect(body.unchanged).toBe(1);
    expect(body.refused).toBe(0);

    const outcomeOf = (id: string) => body.outcomes.find(item => item.test_id === id);
    expect(outcomeOf(t1)?.outcome).toBe('changed');
    expect(outcomeOf(t1)?.tags).toEqual(['api']);
    expect(outcomeOf(t1)?.version).toBe(before[t1].version + 1);
    expect(outcomeOf(t2)?.outcome).toBe('unchanged');

    const after = await this.readTests(args.testIds);
    expect(after[t1].tags).toEqual(['api']);
    expect(after[t1].version).toBe(before[t1].version + 1);
    expect(after[t2].version).toBe(before[t2].version);
    expect(after[t2].updated_at).toBe(before[t2].updated_at);
    return [response, body];
  }

  private async readTests(testIds: string[]): Promise<Record<string, TestResponse['test']>> {
    const states: Record<string, TestResponse['test']> = {};
    for (const id of testIds) {
      const [, { test }] = await this.getTest(id);
      states[id] = test;
    }
    return states;
  }

  @step
  async getTestState(testId: string): Promise<{ tags: string[], version: number }> {
    const [, { test }] = await this.getTest(testId);
    return { tags: test.tags, version: test.version };
  }

  @step
  async searchTests(query: SearchTestsQuery): Promise<[APIResponse, SearchTestsResponse]> {
    const params = Object.fromEntries(
      Object.entries(query).filter(([, value]) => value !== undefined).map(([key, value]) => [key, String(value)]),
    );
    const [response, body] = await this.apiGET<SearchTestsResponse>(this.endpoints.search, { params });
    expect(response.status()).toBe(200);
    return [response, body];
  }
}
