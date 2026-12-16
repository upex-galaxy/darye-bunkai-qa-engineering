import type { CreateTokenPayload } from '@api/TokensApi';
import type { PatScope } from '@schemas/auth.types';

import { randomUUID } from 'node:crypto';
import { DataFactory } from '@DataFactory';

export const SIGN_OUT_MESSAGES = {
  patCannotSignOut: 'Sign-out ends a browser session. A personal access token cannot sign itself out.',
  invalidToken: 'Invalid token.',
  authenticationRequired: 'Authentication required.',
} as const;

export const TRIO_SCOPES: readonly PatScope[][] = [['atc:read'], ['atc:write'], ['run:execute']];

export const SIGN_IN_PACING_MS = 8_000;

export function patName(label: string): string {
  return `${DataFactory.runPrefix}-bk2447-${label}`.slice(0, 80);
}

export function patPayload(label: string, overrides: Partial<CreateTokenPayload> = {}): CreateTokenPayload {
  return { name: patName(label), scopes: ['atc:read'], ...overrides };
}

export function trioPayloads(label: string): CreateTokenPayload[] {
  return TRIO_SCOPES.map((scopes, index) => patPayload(`${label}-${index + 1}`, { scopes: [...scopes] }));
}

export function invalidBearerVariants(revokedToken: string): { label: string, authorization: string }[] {
  return [
    { label: 'revoked PAT', authorization: `Bearer ${revokedToken}` },
    { label: 'garbage bk_pat_ value', authorization: 'Bearer bk_pat_garbage' },
    { label: 'short opaque value', authorization: 'Bearer abc' },
    { label: 'empty Bearer', authorization: 'Bearer ' },
  ];
}

export interface DataApiAttempt {
  label: string
  method: 'PATCH' | 'POST' | 'DELETE'
  params?: Record<string, string>
  body?: Record<string, unknown>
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
