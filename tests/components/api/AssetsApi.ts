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
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { step } from '@utils/decorators';

export type { AcceptanceCriterion, Atc, CreateAtcPayload, UserStory } from '@schemas/assets.types';

export class AssetsApi extends ApiBase {
  private readonly endpoints = {
    userStories: (moduleId: string) => `/modules/${moduleId}/user-stories`,
    criteria: (storyId: string) => `/user-stories/${storyId}/acceptance-criteria`,
    atcs: '/atcs',
    atc: (id: string) => `/atcs/${id}`,
    atcSearch: '/atcs/search',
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
}
