import type { APIResponse } from '@playwright/test';
import type { ApiErrorResponse } from '@schemas/auth.types';
import type {
  CreateEnvironmentPayload,
  CreateEnvironmentResponse,
  CreateModulePayload,
  CreateModuleResponse,
  ListEnvironmentsResponse,
  TraceabilityResponse,
} from '@schemas/projects.types';
import type { CreateProjectPayload, CreateProjectResponse } from '@schemas/workspaces.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export type { Module, ProjectEnvironment, TraceabilityResponse } from '@schemas/projects.types';
export type { CreateProjectPayload, Project } from '@schemas/workspaces.types';

export class ProjectsApi extends ApiBase {
  private readonly endpoints = {
    projects: (workspaceId: string) => `/workspaces/${workspaceId}/projects`,
    modules: (projectId: string) => `/projects/${projectId}/modules`,
    environments: (projectId: string) => `/projects/${projectId}/environments`,
    traceability: (projectId: string) => `/projects/${projectId}/traceability`,
    userStory: (storyId: string) => `/user-stories/${storyId}`,
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async createProject(workspaceId: string, payload: CreateProjectPayload): Promise<[APIResponse, CreateProjectResponse]> {
    const [response, body] = await this.apiPOST<CreateProjectResponse, CreateProjectPayload>(
      this.endpoints.projects(workspaceId),
      payload,
    );
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async createModule(projectId: string, payload: CreateModulePayload): Promise<[APIResponse, CreateModuleResponse]> {
    const [response, body] = await this.apiPOST<CreateModuleResponse, CreateModulePayload>(
      this.endpoints.modules(projectId),
      payload,
    );
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async listEnvironments(projectId: string): Promise<[APIResponse, ListEnvironmentsResponse]> {
    const [response, body] = await this.apiGET<ListEnvironmentsResponse>(this.endpoints.environments(projectId));
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async createEnvironment(
    projectId: string,
    payload: CreateEnvironmentPayload,
  ): Promise<[APIResponse, CreateEnvironmentResponse]> {
    const [response, body] = await this.apiPOST<CreateEnvironmentResponse, CreateEnvironmentPayload>(
      this.endpoints.environments(projectId),
      payload,
    );
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async getTraceability(projectId: string, storyId: string): Promise<[APIResponse, TraceabilityResponse]> {
    const [response, body] = await this.apiGET<TraceabilityResponse>(this.endpoints.traceability(projectId), {
      params: { story: storyId },
    });
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async getTraceabilityRaw(
    projectId: string,
    storyValue: string,
  ): Promise<[APIResponse, TraceabilityResponse | ApiErrorResponse]> {
    return this.apiGET<TraceabilityResponse | ApiErrorResponse>(this.endpoints.traceability(projectId), {
      params: { story: storyValue },
    });
  }

  @step
  async archiveUserStory(storyId: string): Promise<APIResponse> {
    const [response] = await this.apiDELETE(this.endpoints.userStory(storyId));
    expect(response.status()).toBe(200);
    return response;
  }

  @atc('BK-2764')
  async readsTraceabilityOrRefusesBadStoryValue(
    args: { projectId: string, storyValue: string, expectedStatus: 200 | 400 | 404, expectedStoryTitle?: string },
  ): Promise<[APIResponse, TraceabilityResponse | ApiErrorResponse]> {
    const [response, body] = await this.getTraceabilityRaw(args.projectId, args.storyValue);
    expect(response.status()).toBe(args.expectedStatus);
    if (args.expectedStatus === 200) {
      expect((body as TraceabilityResponse).story.title).toBe(args.expectedStoryTitle);
      return [response, body];
    }
    const { error } = body as ApiErrorResponse;
    expect(typeof error.code).toBe('string');
    expect(typeof error.message).toBe('string');
    expect(JSON.stringify(body)).not.toMatch(/node_modules|\.tsx?:\d+|\bat \S+ \(/);
    return [response, body];
  }

  @atc('BK-2763')
  async answersSameForForeignAndMissingStory(
    args: { projectId: string, foreignStoryId: string, missingStoryId: string, forbiddenTerms: string[] },
  ): Promise<[[APIResponse, TraceabilityResponse | ApiErrorResponse], [APIResponse, TraceabilityResponse | ApiErrorResponse]]> {
    const foreign = await this.getTraceabilityRaw(args.projectId, args.foreignStoryId);
    const missing = await this.getTraceabilityRaw(args.projectId, args.missingStoryId);
    expect(foreign[0].status()).toBe(404);
    expect(missing[0].status()).toBe(404);
    const strip = (body: TraceabilityResponse | ApiErrorResponse) => {
      const { error } = body as ApiErrorResponse;
      return { code: error.code, message: error.message, details: error.details };
    };
    expect(strip(foreign[1])).toEqual(strip(missing[1]));
    expect(Object.keys(foreign[1])).toEqual(Object.keys(missing[1]));
    const text = JSON.stringify(foreign[1]).toLowerCase();
    for (const term of args.forbiddenTerms) {
      expect(text).not.toContain(term.toLowerCase());
    }
    return [foreign, missing];
  }
}
