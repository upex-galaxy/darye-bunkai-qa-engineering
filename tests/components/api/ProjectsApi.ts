import type { APIResponse } from '@playwright/test';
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
import { step } from '@utils/decorators';

export type { Module, ProjectEnvironment, TraceabilityResponse } from '@schemas/projects.types';
export type { CreateProjectPayload, Project } from '@schemas/workspaces.types';

export class ProjectsApi extends ApiBase {
  private readonly endpoints = {
    projects: (workspaceId: string) => `/workspaces/${workspaceId}/projects`,
    modules: (projectId: string) => `/projects/${projectId}/modules`,
    environments: (projectId: string) => `/projects/${projectId}/environments`,
    traceability: (projectId: string) => `/projects/${projectId}/traceability`,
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
}
