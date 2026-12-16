import type { APIResponse } from '@playwright/test';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { step } from '@utils/decorators';

export interface BugSummary {
  id: string
  title: string
  status: string
  assignee_user_id: string | null
  assignee: { user_id: string, email: string | null } | null
}

export interface CreateBugPayload {
  project_id: string
  module_id: string
  title: string
  severity: 'P1' | 'P2' | 'P3' | 'P4'
}

export interface BugResponse {
  bug: BugSummary
}

export interface WorkspaceBugsPage {
  data: BugSummary[]
  next_cursor: string | null
}

export class BugsApi extends ApiBase {
  private readonly endpoints = {
    bugs: '/bugs',
    assign: (bugId: string) => `/bugs/${bugId}/assign`,
    workspaceBugs: (workspaceId: string) => `/workspaces/${workspaceId}/bugs`,
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async createBug(payload: CreateBugPayload): Promise<[APIResponse, BugResponse]> {
    const [response, body] = await this.apiPOST<BugResponse, CreateBugPayload>(this.endpoints.bugs, payload);
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async assignBug(args: { bugId: string, assigneeUserId: string | null }): Promise<[APIResponse, BugResponse]> {
    const [response, body] = await this.apiPOST<BugResponse, { assignee_user_id: string | null }>(
      this.endpoints.assign(args.bugId),
      { assignee_user_id: args.assigneeUserId },
    );
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async listWorkspaceBugs(args: { workspaceId: string, cursor?: string }): Promise<[APIResponse, WorkspaceBugsPage]> {
    const params: Record<string, string> = { limit: '50' };
    if (args.cursor) {
      params.cursor = args.cursor;
    }
    const [response, body] = await this.apiGET<WorkspaceBugsPage>(
      this.endpoints.workspaceBugs(args.workspaceId),
      { params },
    );
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async listAllWorkspaceBugs(workspaceId: string): Promise<BugSummary[]> {
    const bugs: BugSummary[] = [];
    let cursor: string | undefined;
    do {
      const [, page] = await this.listWorkspaceBugs({ workspaceId, cursor });
      bugs.push(...page.data);
      cursor = page.next_cursor ?? undefined;
    } while (cursor);
    return bugs;
  }
}
