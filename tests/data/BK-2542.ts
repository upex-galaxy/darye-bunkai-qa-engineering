export const ROLE_CHANGE_MESSAGES = {
  notAnAdmin: 'You must be an admin or owner of this workspace to change a teammate\'s role.',
  ownRole: 'You can\'t change your own role.',
  ownerRole: 'The Owner role can\'t be changed.',
  invalidRole: 'Role must be one of viewer, member or admin.',
} as const;

export type RefusalActor = 'none' | 'admin' | 'member' | 'outsider' | 'boundElsewhere';

export type RefusalTarget = 'member' | 'owner' | 'admin' | 'self' | 'stranger';

export interface RefusalOrderRow {
  name: string
  actor: RefusalActor
  workspaceId: 'valid' | 'malformed'
  userId: 'valid' | 'malformed'
  target: RefusalTarget
  role: unknown
  status: number
  code: string
  reason?: string
}

export const REFUSAL_ORDER_ROWS: RefusalOrderRow[] = [
  { name: 'no credential, bad ids, invalid role', actor: 'none', workspaceId: 'malformed', userId: 'malformed', target: 'member', role: 'superadmin', status: 401, code: 'unauthorized' },
  { name: 'admin, a bad workspace id, invalid role', actor: 'admin', workspaceId: 'malformed', userId: 'valid', target: 'member', role: 'superadmin', status: 400, code: 'bad_request' },
  { name: 'admin, a bad user id, invalid role', actor: 'admin', workspaceId: 'valid', userId: 'malformed', target: 'member', role: 'superadmin', status: 400, code: 'bad_request' },
  { name: 'token bound elsewhere, valid ids, invalid role', actor: 'boundElsewhere', workspaceId: 'valid', userId: 'valid', target: 'member', role: 'superadmin', status: 422, code: 'validation_failed', reason: 'invalid_member_role' },
  { name: 'outsider, invalid role', actor: 'outsider', workspaceId: 'valid', userId: 'valid', target: 'member', role: 'superadmin', status: 422, code: 'validation_failed', reason: 'invalid_member_role' },
  { name: 'token bound elsewhere, valid role', actor: 'boundElsewhere', workspaceId: 'valid', userId: 'valid', target: 'member', role: 'viewer', status: 403, code: 'forbidden' },
  { name: 'outsider with a cookie, valid role', actor: 'outsider', workspaceId: 'valid', userId: 'valid', target: 'member', role: 'viewer', status: 404, code: 'not_found' },
  { name: 'member targeting herself', actor: 'member', workspaceId: 'valid', userId: 'valid', target: 'self', role: 'viewer', status: 403, code: 'forbidden', reason: 'not_an_admin' },
  { name: 'admin targeting himself', actor: 'admin', workspaceId: 'valid', userId: 'valid', target: 'self', role: 'viewer', status: 409, code: 'conflict', reason: 'cannot_change_own_role' },
  { name: 'admin targeting a user who is not a member', actor: 'admin', workspaceId: 'valid', userId: 'valid', target: 'stranger', role: 'viewer', status: 404, code: 'not_found' },
  { name: 'admin targeting the Owner', actor: 'admin', workspaceId: 'valid', userId: 'valid', target: 'owner', role: 'viewer', status: 403, code: 'forbidden', reason: 'cannot_change_owner_role' },
];

export const MALFORMED_UUID = 'not-a-uuid';

export const BUGS_BEYOND_ONE_PAGE = 51;

export const MANY_BUGS_TIMEOUT_MS = 420_000;
