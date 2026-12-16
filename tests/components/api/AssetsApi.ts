import type { APIResponse } from '@playwright/test';
import type {
  AtcResponse,
  CreateAtcPayload,
  CreateAtcResponse,
  CreateCriterionPayload,
  CreateCriterionResponse,
  CreateUserStoryPayload,
  CreateUserStoryResponse,
  SearchAtcsQuery,
  SearchAtcsResponse,
} from '@schemas/assets.types';
import type { Run } from '@schemas/runs.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export type { AcceptanceCriterion, Atc, CreateAtcPayload, UserStory } from '@schemas/assets.types';

export interface SubmitAutomatedRunPayload {
  test_id: string
  environment: string
  verdict: 'passed' | 'failed'
  duration_seconds: number
  steps: { position: number, result: 'pass' | 'fail' | 'block' }[]
  idempotency_key: string
}

interface ChatCardsResponse {
  cards: Record<string, { status?: { value: string } }>
}

export type LatestResult = 'pass' | 'fail' | 'blocked' | 'skipped' | 'running' | 'unrun';

export interface DerivedStatusSearchArgs {
  projectId: string
  query: string
  expected: Record<string, LatestResult>
  foreignProjectId: string
}

export interface DerivedStatusReadArgs {
  atcId: string
  testId: string
  expectedAtcStatus: LatestResult
}

export class AssetsApi extends ApiBase {
  private readonly endpoints = {
    userStories: (moduleId: string) => `/modules/${moduleId}/user-stories`,
    criteria: (storyId: string) => `/user-stories/${storyId}/acceptance-criteria`,
    atcs: '/atcs',
    atc: (id: string) => `/atcs/${id}`,
    atcSearch: '/atcs/search',
    submissions: '/runs/submissions',
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async createUserStory(
    moduleId: string,
    payload: CreateUserStoryPayload,
  ): Promise<[APIResponse, CreateUserStoryResponse]> {
    const [response, body] = await this.apiPOST<CreateUserStoryResponse, CreateUserStoryPayload>(
      this.endpoints.userStories(moduleId),
      payload,
    );
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async createAcceptanceCriterion(
    storyId: string,
    payload: CreateCriterionPayload,
  ): Promise<[APIResponse, CreateCriterionResponse]> {
    const [response, body] = await this.apiPOST<CreateCriterionResponse, CreateCriterionPayload>(
      this.endpoints.criteria(storyId),
      payload,
    );
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async createAtc(payload: CreateAtcPayload): Promise<[APIResponse, CreateAtcResponse]> {
    const [response, body] = await this.apiPOST<CreateAtcResponse, CreateAtcPayload>(this.endpoints.atcs, payload);
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async getAtc(atcId: string): Promise<[APIResponse, AtcResponse]> {
    const [response, body] = await this.apiGET<AtcResponse>(this.endpoints.atc(atcId));
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async searchAtcs(query: SearchAtcsQuery): Promise<[APIResponse, SearchAtcsResponse]> {
    const params = Object.fromEntries(
      Object.entries(query).filter(([, value]) => value !== undefined).map(([key, value]) => [key, String(value)]),
    );
    const [response, body] = await this.apiGET<SearchAtcsResponse>(this.endpoints.atcSearch, { params });
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async searchAtcsUnchecked(query: SearchAtcsQuery): Promise<[APIResponse, Record<string, unknown>]> {
    const params = Object.fromEntries(
      Object.entries(query).filter(([, value]) => value !== undefined).map(([key, value]) => [key, String(value)]),
    );
    return this.apiGET<Record<string, unknown>>(this.endpoints.atcSearch, { params });
  }

  @step
  async chatCardStatus(args: { workspaceId: string, atcId: string, projectSlug: string }): Promise<string | undefined> {
    const [response, body] = await this.apiPOST<ChatCardsResponse, { refs: { type: string, id: string, project_slug: string }[] }>(
      `/workspaces/${args.workspaceId}/chat/entities/resolve`,
      { refs: [{ type: 'atc', id: args.atcId, project_slug: args.projectSlug }] },
    );
    expect(response.status()).toBe(200);
    return body.cards[`atc:${args.atcId}`]?.status?.value;
  }

  @step
  async archiveAtc(atcId: string): Promise<APIResponse> {
    const [response] = await this.apiDELETE(this.endpoints.atc(atcId));
    expect(response.status()).toBe(204);
    return response;
  }

  @step
  async submitAutomatedRun(payload: SubmitAutomatedRunPayload): Promise<[APIResponse, { run: Run }]> {
    const [response, body] = await this.apiPOST<{ run: Run }, SubmitAutomatedRunPayload>(this.endpoints.submissions, payload);
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @atc('BK-3002')
  async searchCarriesDerivedStatus(args: DerivedStatusSearchArgs): Promise<void> {
    const [response, body] = await this.searchAtcs({ query: args.query, project_id: args.projectId });
    expect(response.status()).toBe(200);
    const byTitle = new Map(body.items.map(item => [item.title, item.status]));
    for (const [title, status] of Object.entries(args.expected)) {
      expect(byTitle.get(title), `status of "${title}"`).toBe(status);
    }

    const unknownProjectId = '00000000-0000-4000-8000-000000000000';
    const [foreign, foreignBody] = await this.searchAtcsUnchecked({ query: args.query, project_id: args.foreignProjectId });
    const [unknown, unknownBody] = await this.searchAtcsUnchecked({ query: args.query, project_id: unknownProjectId });
    expect([200, 404]).toContain(unknown.status());
    expect(foreign.status()).toBe(unknown.status());
    expect(foreignBody.items ?? []).toEqual([]);
    expect(foreignBody).toEqual(unknownBody);
  }

  @atc('BK-3019')
  async readsDerivedStatusFromAtcAndTest(args: DerivedStatusReadArgs): Promise<void> {
    const [atcResponse, atcBody] = await this.getAtc(args.atcId);
    expect(atcResponse.status()).toBe(200);
    expect(atcBody.atc.status).toBe(args.expectedAtcStatus);

    const [testResponse, testBody] = await this.apiGET<{ test: { atcs: { id: string, status: LatestResult }[] } }>(
      `/tests/${args.testId}`,
    );
    expect(testResponse.status()).toBe(200);
    const chained = testBody.test.atcs.find(item => item.id === args.atcId);
    expect(chained?.status).toBe(args.expectedAtcStatus);
  }
}
