import type { APIResponse } from '@playwright/test';
import type {
  AcceptInvitePayload,
  AcceptInviteResponse,
  ChangeMemberRolePayload,
  ChangeMemberRoleResponse,
  CreateInvitePayload,
  CreateInviteResponse,
  ListInvitesResponse,
  RemoveMemberResponse,
} from '@schemas/members.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { step } from '@utils/decorators';

export type { CreateInvitePayload, InviteRole, WorkspaceInvite } from '@schemas/members.types';

export class MembersApi extends ApiBase {
  private readonly endpoints = {
    invites: (workspaceId: string) => `/workspaces/${workspaceId}/invites`,
    accept: '/invites/accept',
    member: (workspaceId: string, userId: string) => `/workspaces/${workspaceId}/members/${userId}`,
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async inviteMember(workspaceId: string, payload: CreateInvitePayload): Promise<[APIResponse, CreateInviteResponse]> {
    const [response, body] = await this.apiPOST<CreateInviteResponse, CreateInvitePayload>(
      this.endpoints.invites(workspaceId),
      payload,
    );
    expect(response.status()).toBe(201);
    expect(body.token).toBeTruthy();
    return [response, body];
  }

  @step
  async listInvites(workspaceId: string): Promise<[APIResponse, ListInvitesResponse]> {
    const [response, body] = await this.apiGET<ListInvitesResponse>(this.endpoints.invites(workspaceId));
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async acceptInvite(inviteToken: string): Promise<[APIResponse, AcceptInviteResponse]> {
    const [response, body] = await this.apiPOST<AcceptInviteResponse, AcceptInvitePayload>(
      this.endpoints.accept,
      { token: inviteToken },
    );
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async changeMemberRole(
    args: { workspaceId: string, userId: string, payload: ChangeMemberRolePayload },
  ): Promise<[APIResponse, ChangeMemberRoleResponse]> {
    const [response, body] = await this.apiPATCH<ChangeMemberRoleResponse, ChangeMemberRolePayload>(
      this.endpoints.member(args.workspaceId, args.userId),
      args.payload,
    );
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async removeMember(workspaceId: string, userId: string): Promise<[APIResponse, RemoveMemberResponse]> {
    const [response, body] = await this.apiDELETE<RemoveMemberResponse>(this.endpoints.member(workspaceId, userId));
    expect(response.status()).toBe(200);
    return [response, body];
  }
}
