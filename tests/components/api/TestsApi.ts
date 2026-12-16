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
import { step } from '@utils/decorators';

export type { CreateTestPayload, TestCase } from '@schemas/tests.types';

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
