import type { APIResponse } from '@playwright/test';
import type {
  CreateWorkspacePayload,
  CreateWorkspaceResponse,
  DeleteWorkspaceResponse,
  RestoreWorkspaceResponse,
  WorkspaceResponse,
} from '@schemas/workspaces.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { step } from '@utils/decorators';

export type { CreateWorkspacePayload, Workspace } from '@schemas/workspaces.types';

export class WorkspacesApi extends ApiBase {
  private readonly endpoints = {
    workspaces: '/workspaces',
    workspace: (id: string) => `/workspaces/${id}`,
    restore: (id: string) => `/workspaces/${id}/restore`,
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async createWorkspace(payload: CreateWorkspacePayload): Promise<[APIResponse, CreateWorkspaceResponse]> {
    const [response, body] = await this.apiPOST<CreateWorkspaceResponse, CreateWorkspacePayload>(
      this.endpoints.workspaces,
      payload,
    );
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async getWorkspace(workspaceId: string): Promise<[APIResponse, WorkspaceResponse]> {
    const [response, body] = await this.apiGET<WorkspaceResponse>(this.endpoints.workspace(workspaceId));
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async softDeleteWorkspace(workspaceId: string): Promise<[APIResponse, DeleteWorkspaceResponse]> {
    const [response, body] = await this.apiDELETE<DeleteWorkspaceResponse>(this.endpoints.workspace(workspaceId));
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async restoreWorkspace(workspaceId: string): Promise<[APIResponse, RestoreWorkspaceResponse]> {
    const [response, body] = await this.apiPOST<RestoreWorkspaceResponse, Record<string, never>>(
      this.endpoints.restore(workspaceId),
      {},
    );
    expect(response.status()).toBe(200);
    return [response, body];
  }
}
