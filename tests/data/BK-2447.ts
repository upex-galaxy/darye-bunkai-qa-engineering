import type { DataApiAttempt } from '@api/SupabaseApi';
import type { CreateTokenPayload } from '@api/TokensApi';
import type { PatScope } from '@schemas/auth.types';

import { randomUUID } from 'node:crypto';
import { SIGN_OUT_MESSAGES } from '@api/AuthApi';
import { DataFactory } from '@DataFactory';

export const TRIO_SCOPES: readonly PatScope[][] = [['atc:read'], ['atc:write'], ['run:execute']];

export const SIGN_IN_PACING_MS = 8_000;

export function patName(label: string): string {
  return `${DataFactory.runPrefix}-bk2447-${label}`.slice(0, 80);
}

export function patPayload(label: string, overrides: Partial<CreateTokenPayload> = {}): CreateTokenPayload {
  return { name: patName(label), scopes: ['atc:read'], expires_in_days: 1, ...overrides };
}

export function trioPayloads(label: string): CreateTokenPayload[] {
  return TRIO_SCOPES.map((scopes, index) => patPayload(`${label}-${index + 1}`, { scopes: [...scopes] }));
}

export function invalidBearerVariants(revokedToken: string): { label: string, authorization: string, message: string }[] {
  return [
    { label: 'revoked PAT', authorization: `Bearer ${revokedToken}`, message: SIGN_OUT_MESSAGES.invalidToken },
    { label: 'garbage bk_pat_ value', authorization: 'Bearer bk_pat_garbage', message: SIGN_OUT_MESSAGES.invalidToken },
    { label: 'short opaque value', authorization: 'Bearer abc', message: SIGN_OUT_MESSAGES.invalidToken },
    { label: 'empty Bearer', authorization: 'Bearer ', message: SIGN_OUT_MESSAGES.invalidAuthorizationHeader },
  ];
}

export function dataApiTamperAttempts(target: { userId: string, revokedId: string, activeId: string }): DataApiAttempt[] {
  const active = { id: `eq.${target.activeId}` };
  return [
    { label: 'clear revoked_at on a revoked PAT', method: 'PATCH', params: { id: `eq.${target.revokedId}` }, body: { revoked_at: null } },
    { label: 'clear expires_at on an active PAT', method: 'PATCH', params: active, body: { expires_at: null } },
    { label: 'widen scopes to workspace:admin', method: 'PATCH', params: active, body: { scopes: ['workspace:admin'] } },
    { label: 'move the PAT to another workspace', method: 'PATCH', params: active, body: { workspace_id: randomUUID() } },
    {
      label: 'insert a new PAT row',
      method: 'POST',
      body: { user_id: target.userId, token_prefix: 'bk2447tamper', scopes: ['atc:read'], name: patName('tamper-insert') },
    },
    { label: 'delete an active PAT row', method: 'DELETE', params: active },
  ];
}
