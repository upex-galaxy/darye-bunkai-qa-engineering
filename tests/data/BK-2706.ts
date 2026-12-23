import type { SignOutResponse } from '@api/AuthApi';
import type { CreateTokenPayload } from '@api/TokensApi';

import { DataFactory } from '@DataFactory';

export const APP_PAGE = '/home';

export const EVERYWHERE_ANSWER: SignOutResponse = { revoked_pats: 3 };

export const EVERYWHERE_MESSAGE = 'You were signed out everywhere. 3 tokens were revoked.';

export function webPatPayloads(label: string, count = 3): CreateTokenPayload[] {
  return Array.from({ length: count }, (_, index) => ({
    name: `${DataFactory.runPrefix}-bk2706-${label}-${index + 1}`.slice(0, 80),
    scopes: ['atc:read'],
    expires_in_days: 1,
  }));
}
