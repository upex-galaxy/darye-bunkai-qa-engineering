import type { APIResponse } from '@playwright/test';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export interface SupabaseTokenResponse {
  access_token?: string
  refresh_token?: string
  error?: string
  error_code?: string
  msg?: string
}

export interface AccessTokenRow {
  id: string
  revoked_at: string | null
  expires_at: string | null
  scopes: string[]
  workspace_id: string | null
}

export interface DataApiAttempt {
  label: string
  method: 'PATCH' | 'POST' | 'DELETE'
  params?: Record<string, string>
  body?: Record<string, unknown>
}

export type DataApiResult = [APIResponse, unknown, DataApiAttempt];

export interface MembershipRow {
  user_id: string
  role: string
}

export interface DirectRoleWriteArgs {
  workspaceId: string
  teammateUserId: string
  ownUserId: string
}

export const REFUSED_REFRESH_CODES = ['refresh_token_not_found', 'refresh_token_already_used', 'session_not_found'];

const STAMP_TOLERANCE_MS = 5 * 60_000;

interface StorageStateLike {
  cookies: { name: string, value: string }[]
}

interface PublicSupabaseConfig {
  origin: string
  anonKey: string
}

const AUTH_COOKIE = /^sb-[a-z0-9]+-auth-token(?:\.(\d+))?$/;
const SUPABASE_ORIGIN = /https:\/\/[a-z0-9]{20}\.supabase\.co/g;
const JWT = /eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/g;
const PUBLISHABLE_KEY = /sb_publishable_[\w-]{20,}/g;

function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    return JSON.parse(Buffer.from(jwt.split('.')[1] ?? '', 'base64url').toString('utf-8')) as Record<string, unknown>;
  }
  catch {
    return null;
  }
}

export class SupabaseApi extends ApiBase {
  private static publicConfig: PublicSupabaseConfig | null = null;

  constructor(options: TestContextOptions) {
    super(options);
  }

  static accessTokenFromStorageState(state: StorageStateLike): string | null {
    const chunks = state.cookies
      .map(cookie => ({ cookie, match: AUTH_COOKIE.exec(cookie.name) }))
      .filter(entry => entry.match !== null)
      .sort((a, b) => Number(a.match?.[1] ?? 0) - Number(b.match?.[1] ?? 0));
    if (chunks.length === 0) { return null; }
    const raw = decodeURIComponent(chunks.map(entry => entry.cookie.value).join(''));
    try {
      const json = raw.startsWith('base64-') ? Buffer.from(raw.slice('base64-'.length), 'base64').toString('utf-8') : raw;
      const session = JSON.parse(json) as { access_token?: string };
      return session.access_token ?? null;
    }
    catch {
      return null;
    }
  }

  static jwtExpiresAt(jwt: string): number | null {
    const exp = decodeJwtPayload(jwt)?.exp;
    return typeof exp === 'number' ? exp * 1000 : null;
  }

  override apiEndpoint(endpoint: string): string {
    if (SupabaseApi.publicConfig === null) {
      throw new Error('SupabaseApi.connect() must run before any Supabase call.');
    }
    return `${SupabaseApi.publicConfig.origin}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  }

  @step
  async connect(): Promise<void> {
    SupabaseApi.publicConfig ??= await this.discoverPublicConfig();
    this.requestHeaders = { ...this.requestHeaders, apikey: SupabaseApi.publicConfig.anonKey };
  }

  @step
  async refreshSession(refreshToken: string): Promise<[APIResponse, SupabaseTokenResponse]> {
    expect(refreshToken, 'a refresh token to replay').not.toBe('');
    const [response, body] = await this.apiPOST<SupabaseTokenResponse, { refresh_token: string }>(
      '/auth/v1/token',
      { refresh_token: refreshToken },
      { params: { grant_type: 'refresh_token' } },
    );
    return [response, body];
  }

  @step
  async revokeOwnTokenThroughDataApi(tokenId: string, requestedRevokedAt: string): Promise<[APIResponse, AccessTokenRow[]]> {
    const [response, body] = await this.sendDataApiWrite({
      label: 'revoke own PAT',
      method: 'PATCH',
      params: { id: `eq.${tokenId}` },
      body: { revoked_at: requestedRevokedAt },
    });
    const rows = Array.isArray(body) ? body as AccessTokenRow[] : [];
    expect(response.status(), 'revoking an own PAT is the one write the policy allows').toBe(200);
    expect(rows).toHaveLength(1);
    const stampedAt = Date.parse(rows[0]?.revoked_at ?? requestedRevokedAt);
    expect(Math.abs(stampedAt - Date.now()), 'revoked_at is stamped with the database time').toBeLessThan(STAMP_TOLERANCE_MS);
    return [response, rows];
  }

  @atc('BK-2601')
  async refuseRefreshAfterDefaultSignOut(refreshToken: string): Promise<[APIResponse, SupabaseTokenResponse]> {
    const [response, body] = await this.refreshSession(refreshToken);
    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.status()).toBeLessThan(500);
    expect(body.access_token).toBeUndefined();
    expect(REFUSED_REFRESH_CODES, `refusal reason ${body.error_code}`).toContain(body.error_code);
    return [response, body];
  }

  @atc('BK-2639')
  async refuseOwnerTokenTampering(attempts: DataApiAttempt[]): Promise<DataApiResult[]> {
    const results: DataApiResult[] = [];
    for (const attempt of attempts) {
      const [response, body] = await this.sendDataApiWrite(attempt);
      const rowsReturned = Array.isArray(body) ? body.length : -1;
      const refused = response.status() >= 400 || rowsReturned === 0;
      expect(refused, `${attempt.label}: status ${response.status()}, rows ${rowsReturned}`).toBe(true);
      results.push([response, body, attempt]);
    }
    return results;
  }

  @step
  async listMembershipRoles(workspaceId: string): Promise<[APIResponse, MembershipRow[]]> {
    const [response, body] = await this.apiGET<MembershipRow[]>('/rest/v1/workspace_members', {
      params: { workspace_id: `eq.${workspaceId}`, select: 'user_id,role' },
    });
    expect(response.status(), 'the session can read the memberships of its own workspace').toBe(200);
    return [response, body];
  }

  @atc('BK-2673')
  async refuseDirectDataApiRoleWrite(args: DirectRoleWriteArgs): Promise<DataApiResult[]> {
    const membership = (userId: string) => ({ workspace_id: `eq.${args.workspaceId}`, user_id: `eq.${userId}` });
    const attempts: DataApiAttempt[] = [
      { label: 'raise a teammate to admin', method: 'PATCH', params: membership(args.teammateUserId), body: { role: 'admin' } },
      { label: 'raise own role to owner', method: 'PATCH', params: membership(args.ownUserId), body: { role: 'owner' } },
    ];
    const results: DataApiResult[] = [];
    for (const attempt of attempts) {
      const [response, body] = await this.sendDataApiWrite(attempt, 'workspace_members');
      const rowsReturned = Array.isArray(body) ? body.length : -1;
      const refused = response.status() === 403 || (response.ok() && rowsReturned === 0);
      expect(refused, `${attempt.label}: status ${response.status()}, rows ${rowsReturned}`).toBe(true);
      results.push([response, body, attempt]);
    }
    return results;
  }

  private async sendDataApiWrite(attempt: DataApiAttempt, table = 'access_tokens'): Promise<[APIResponse, unknown]> {
    const endpoint = `/rest/v1/${table}`;
    const options = { params: attempt.params, headers: { Prefer: 'return=representation' } };
    if (attempt.method === 'POST') {
      const [response, body] = await this.apiPOST<unknown>(endpoint, attempt.body ?? {}, options);
      return [response, body];
    }
    if (attempt.method === 'PATCH') {
      const [response, body] = await this.apiPATCH<unknown>(endpoint, attempt.body ?? {}, options);
      return [response, body];
    }
    const [response, body] = await this.apiDELETE<unknown>(endpoint, options);
    return [response, body];
  }

  private async discoverPublicConfig(): Promise<PublicSupabaseConfig> {
    const html = await (await this.request.get(`${this.config.baseUrl}/`)).text();
    const chunkPaths = [...new Set(html.match(/\/_next\/static\/chunks\/[^"'\s\\]+?\.js/g) ?? [])]
      .sort((a, b) => Number(b.includes('/app/')) - Number(a.includes('/app/')));
    let origin: string | null = null;
    let anonJwt: string | null = null;
    let publishable: string | null = null;
    for (const path of chunkPaths) {
      const source = await (await this.request.get(`${this.config.baseUrl}${path}`)).text();
      origin ??= source.match(SUPABASE_ORIGIN)?.[0] ?? null;
      anonJwt ??= (source.match(JWT) ?? []).find(jwt => decodeJwtPayload(jwt)?.role === 'anon') ?? null;
      publishable ??= source.match(PUBLISHABLE_KEY)?.[0] ?? null;
      if (origin !== null && anonJwt !== null) { break; }
    }
    const ref = origin?.replace('https://', '').split('.')[0];
    const anonKey = anonJwt !== null && decodeJwtPayload(anonJwt)?.ref === ref ? anonJwt : publishable;
    if (origin !== null && anonKey !== null) {
      return { origin, anonKey };
    }
    throw new Error(
      `INFRA: the public Supabase URL and anon key were not found in the ${chunkPaths.length} JS chunks of ${this.config.baseUrl}/ `
      + '(connect() needs a live cookie session: the client config ships only in the signed-in app layout).',
    );
  }
}
