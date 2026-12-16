import type { components, paths } from '@openapi';

type InvitesCreateOp = paths['/api/v1/workspaces/{id}/invites']['post'];
type InvitesListOp = paths['/api/v1/workspaces/{id}/invites']['get'];
type InviteRevokeOp = paths['/api/v1/workspaces/{id}/invites/{inviteId}']['delete'];
type InviteAcceptOp = paths['/api/v1/invites/accept']['post'];
type MemberRoleOp = paths['/api/v1/workspaces/{id}/members/{userId}']['patch'];
type MemberRemoveOp = paths['/api/v1/workspaces/{id}/members/{userId}']['delete'];
type MembershipLeaveOp = paths['/api/v1/workspaces/{id}/membership']['delete'];

export type WorkspaceInvite = components['schemas']['WorkspaceInvite'];
export type InviteRole = components['schemas']['WorkspaceMemberRoleChangeRequest']['role'];
export type CreateInvitePayload = NonNullable<InvitesCreateOp['requestBody']>['content']['application/json'];
export type CreateInviteResponse = InvitesCreateOp['responses'][201]['content']['application/json'];
export type ListInvitesResponse = InvitesListOp['responses'][200]['content']['application/json'];
export type RevokeInviteResponse = InviteRevokeOp['responses'][200]['content']['application/json'];
export type AcceptInvitePayload = NonNullable<InviteAcceptOp['requestBody']>['content']['application/json'];
export type AcceptInviteResponse = InviteAcceptOp['responses'][200]['content']['application/json'];
export type ChangeMemberRolePayload = NonNullable<MemberRoleOp['requestBody']>['content']['application/json'];
export type ChangeMemberRoleResponse = MemberRoleOp['responses'][200]['content']['application/json'];
export type RemoveMemberResponse = MemberRemoveOp['responses'][200]['content']['application/json'];
export type LeaveWorkspaceResponse = MembershipLeaveOp['responses'][200]['content']['application/json'];
