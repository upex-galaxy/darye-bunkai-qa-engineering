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
import { ROLE_CHANGE_MESSAGES } from '@data/BK-2542';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export type { CreateInvitePayload, InviteRole, WorkspaceInvite } from '@schemas/members.types';

export interface RefusalBody {
  error: { code: string, message: string, details?: { reason?: string } }
}

export interface RoleChangeArgs {
  workspaceId: string
  userId: string
}

export interface RoleChangeToArgs extends RoleChangeArgs {
  role: unknown
}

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

  private async sendRoleChange(args: RoleChangeToArgs): Promise<[APIResponse, ChangeMemberRoleResponse & RefusalBody]> {
    const [response, body] = await this.apiPATCH<ChangeMemberRoleResponse & RefusalBody, { role?: unknown }>(
      this.endpoints.member(args.workspaceId, args.userId),
      args.role === undefined ? {} : { role: args.role },
    );
    return [response, body];
  }

  private expectRefusal(
    sent: [APIResponse, RefusalBody],
    expected: { status: number, code: string, reason?: string, message?: string },
  ): [APIResponse, RefusalBody] {
    const [response, body] = sent;
    expect(response.status()).toBe(expected.status);
    expect(body.error.code).toBe(expected.code);
    if (expected.reason !== undefined) {
      expect(body.error.details?.reason).toBe(expected.reason);
    }
    if (expected.message !== undefined) {
      expect(body.error.message).toBe(expected.message);
    }
    return sent;
  }

  @step
  async expectRoleUnchanged(args: RoleChangeArgs & { role: 'viewer' | 'member' | 'admin' }): Promise<void> {
    const [response, body] = await this.sendRoleChange(args);
    expect(response.status()).toBe(200);
    expect(body.previous_role).toBe(args.role);
    expect(body.changed).toBe(false);
  }

  @atc('BK-2645')
  async lowerAdminToMember(args: RoleChangeArgs): Promise<[APIResponse, ChangeMemberRoleResponse]> {
    const [response, body] = await this.sendRoleChange({ ...args, role: 'member' });
    expect(response.status()).toBe(200);
    expect(body.user_id).toBe(args.userId);
    expect(body.previous_role).toBe('admin');
    expect(body.role).toBe('member');
    expect(body.changed).toBe(true);
    expect(body.unassigned_bug_count).toBe(0);
    return [response, body];
  }

  @atc('BK-2647')
  async raiseViewerToMember(args: RoleChangeArgs): Promise<[APIResponse, ChangeMemberRoleResponse]> {
    const [response, body] = await this.sendRoleChange({ ...args, role: 'member' });
    expect(response.status()).toBe(200);
    expect(body.previous_role).toBe('viewer');
    expect(body.role).toBe('member');
    expect(body.changed).toBe(true);
    return [response, body];
  }

  @atc('BK-2649')
  async lowerAdminToViewerUnassigningBugs(
    args: RoleChangeArgs & { expectedUnassigned: number },
  ): Promise<[APIResponse, ChangeMemberRoleResponse]> {
    const [response, body] = await this.sendRoleChange({ ...args, role: 'viewer' });
    expect(response.status()).toBe(200);
    expect(body.previous_role).toBe('admin');
    expect(body.role).toBe('viewer');
    expect(body.changed).toBe(true);
    expect(body.unassigned_bug_count).toBe(args.expectedUnassigned);
    return [response, body];
  }

  @atc('BK-2678')
  async lowerMemberToViewerUnassigningManyBugs(
    args: RoleChangeArgs & { expectedUnassigned: number },
  ): Promise<[APIResponse, ChangeMemberRoleResponse]> {
    const [response, body] = await this.sendRoleChange({ ...args, role: 'viewer' });
    expect(response.status()).toBe(200);
    expect(body.previous_role).toBe('member');
    expect(body.role).toBe('viewer');
    expect(body.unassigned_bug_count).toBe(args.expectedUnassigned);
    return [response, body];
  }

  @atc('BK-2658')
  async refuseChangingTheOwner(args: RoleChangeArgs): Promise<[APIResponse, RefusalBody]> {
    const sent = await this.sendRoleChange({ ...args, role: 'member' });
    return this.expectRefusal(sent, {
      status: 403,
      code: 'forbidden',
      reason: 'cannot_change_owner_role',
      message: ROLE_CHANGE_MESSAGES.ownerRole,
    });
  }

  @atc('BK-2659')
  async refuseChangingOwnRole(args: RoleChangeToArgs): Promise<[APIResponse, RefusalBody]> {
    const sent = await this.sendRoleChange(args);
    return this.expectRefusal(sent, {
      status: 409,
      code: 'conflict',
      reason: 'cannot_change_own_role',
      message: ROLE_CHANGE_MESSAGES.ownRole,
    });
  }

  @atc('BK-2660')
  async refuseOwnerRoleRequest(args: RoleChangeArgs): Promise<[APIResponse, RefusalBody]> {
    const sent = await this.sendRoleChange({ ...args, role: 'owner' });
    return this.expectRefusal(sent, {
      status: 422,
      code: 'validation_failed',
      reason: 'invalid_member_role',
      message: ROLE_CHANGE_MESSAGES.invalidRole,
    });
  }

  @atc('BK-2662')
  async refuseMemberSendingTheRequest(args: RoleChangeToArgs): Promise<[APIResponse, RefusalBody]> {
    const sent = await this.sendRoleChange(args);
    expect(sent[1].error.details?.reason).not.toBe('not_a_member');
    return this.expectRefusal(sent, {
      status: 403,
      code: 'forbidden',
      reason: 'not_an_admin',
      message: ROLE_CHANGE_MESSAGES.notAnAdmin,
    });
  }

  @atc('BK-2669')
  async refuseInviteFromLoweredAdminToken(
    args: { workspaceId: string, payload: CreateInvitePayload },
  ): Promise<[APIResponse, RefusalBody]> {
    const [response, body] = await this.apiPOST<RefusalBody, CreateInvitePayload>(
      this.endpoints.invites(args.workspaceId),
      args.payload,
    );
    return this.expectRefusal([response, body], { status: 403, code: 'forbidden' });
  }

  @atc('BK-2670')
  async refuseTokenWithoutAdminScope(args: RoleChangeArgs): Promise<[APIResponse, RefusalBody]> {
    const sent = await this.sendRoleChange({ ...args, role: 'viewer' });
    return this.expectRefusal(sent, { status: 403, code: 'forbidden' });
  }

  @atc('BK-2674')
  async refuseWithoutCredential(args: RoleChangeArgs): Promise<[APIResponse, RefusalBody]> {
    const sent = await this.sendRoleChange({ ...args, role: 'viewer' });
    return this.expectRefusal(sent, { status: 401, code: 'unauthorized' });
  }

  @atc('BK-2675')
  async refuseInDocumentedOrder(
    args: RoleChangeToArgs & { status: number, code: string, reason?: string },
  ): Promise<[APIResponse, RefusalBody]> {
    const [response, body] = await this.sendRoleChange(args);
    expect(response.status()).toBe(args.status);
    expect(body.error.code).toBe(args.code);
    if (args.reason !== undefined) {
      expect(body.error.details?.reason).toBe(args.reason);
    }
    return [response, body];
  }

  @atc('BK-2691')
  async changeRoleWithBoundAdminToken(args: RoleChangeArgs): Promise<[APIResponse, ChangeMemberRoleResponse]> {
    const [response, body] = await this.sendRoleChange({ ...args, role: 'admin' });
    expect(response.status()).toBe(200);
    expect(body.user_id).toBe(args.userId);
    expect(body.previous_role).toBe('member');
    expect(body.role).toBe('admin');
    expect(body.changed).toBe(true);
    expect(body.unassigned_bug_count).toBe(0);
    return [response, body];
  }
}
