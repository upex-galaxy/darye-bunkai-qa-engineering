import { MASK, maskSecrets, maskSecretText } from '@utils/allure';

import { describe, expect, it } from 'bun:test';

describe('maskSecrets', () => {
  it('masks a sign-in request password and keeps the email', () => {
    const masked = maskSecrets({ email: 'qa@example.test', password: 'hunter2', pat_name: 'qa-w1-owner' });

    expect(masked).toEqual({ email: 'qa@example.test', password: MASK, pat_name: 'qa-w1-owner' });
  });

  it('masks nested session and PAT tokens in a sign-in response', () => {
    const masked = maskSecrets({
      user: { id: 'u1', email: 'qa@example.test' },
      session: { access_token: 'a', refresh_token: 'r', expires_at: 1 },
      pat: { token: 'bk_pat_x', id: 'p1', scopes: ['atc:read'] },
    });

    expect(masked.session).toEqual({ access_token: MASK, refresh_token: MASK, expires_at: 1 });
    expect(masked.pat).toEqual({ token: MASK, id: 'p1', scopes: ['atc:read'] });
    expect(masked.user).toEqual({ id: 'u1', email: 'qa@example.test' });
  });

  it('masks inside arrays and matches keys case-insensitively', () => {
    const masked = maskSecrets({ items: [{ Client_Secret: 's', API_KEY: 'k', name: 'n' }] });

    expect(masked.items).toEqual([{ Client_Secret: MASK, API_KEY: MASK, name: 'n' }]);
  });

  it('masks token-shaped values under any key and inside plain strings', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.c2lnbmF0dXJl';
    const masked = maskSecrets({
      note: 'sent bk_pat_AbCdEfGhIjKl.MnOpQrStUv123 as the credential',
      header: 'Bearer abc.def-ghi',
      session: jwt,
      list: ['sb_secret_abc123', 'plain'],
    });

    expect(masked.note).toBe(`sent ${MASK} as the credential`);
    expect(masked.header).toBe(MASK);
    expect(masked.session).toBe(MASK);
    expect(masked.list).toEqual([MASK, 'plain']);
  });

  it('masks a bare token string the way the ATC step title and the failure text use it', () => {
    expect(maskSecretText('bk_pat_0abc.DEF456')).toBe(MASK);
    expect(maskSecretText('expected 401 but got bk_pat_0abc.DEF456 in the body')).toBe(`expected 401 but got ${MASK} in the body`);
    expect(maskSecretText('no secret here')).toBe('no secret here');
  });

  it('leaves the input untouched and passes primitives through', () => {
    const input = { password: 'p' };
    maskSecrets(input);

    expect(input.password).toBe('p');
    expect(maskSecrets('plain')).toBe('plain');
    expect(maskSecrets(null)).toBeNull();
  });
});
