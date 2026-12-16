import type { APIResponse } from '@playwright/test';
import type {
  ApiErrorResponse,
  LoginPayload,
  MeResponse,
  SigninPayload,
  SigninResponse,
  SignOutPayload,
  SignOutResponse,
} from '@schemas/auth.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export type { ApiErrorResponse, LoginPayload, MeResponse, SigninPayload, SigninResponse, SignOutPayload, SignOutResponse } from '@schemas/auth.types';

export type SignOutBody = SignOutPayload | '';

export type SentSignOutBody = SignOutPayload | Buffer;

export type SignOutResult<TBody> = [APIResponse, TBody, SentSignOutBody];

export const SIGN_OUT_MESSAGES = {
  patCannotSignOut: 'Sign-out ends a browser session. A personal access token cannot sign itself out.',
  invalidToken: 'Invalid token.',
  invalidAuthorizationHeader: 'Missing or invalid Authorization header.',
  authenticationRequired: 'Authentication required.',
} as const;

export class AuthApi extends ApiBase {
  private readonly endpoints = {
    signin: this.config.auth.loginEndpoint,
    signOut: '/auth/sign-out',
    me: this.config.auth.meEndpoint,
    tokens: '/tokens',
    workspaces: '/workspaces',
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async getMe(): Promise<[APIResponse, MeResponse]> {
    return this.apiGET<MeResponse>(this.endpoints.me);
  }

  @step
  async openSession(credentials: LoginPayload, patName: string): Promise<[APIResponse, SigninResponse]> {
    const [response, body] = await this.apiPOST<SigninResponse, SigninPayload>(this.endpoints.signin, {
      ...credentials,
      pat_name: patName,
      pat_expires_in_days: 1,
    });
    if (response.status() === 429) {
      throw new Error(
        `INFRA rate_limited on sign-in (Retry-After=${response.headers()['retry-after'] ?? 'unknown'}s). `
        + 'Not a product failure: wait for Retry-After and re-run (ADR-0001).',
      );
    }
    expect(response.status(), 'sign-in for a fresh session').toBe(200);
    expect(body.session.refresh_token, 'the sign-in returns a refresh token').toBeTruthy();
    return [response, body];
  }

  @atc('BK-TBD-SIGNIN-API-SUCCESS')
  async signInSuccessfully(
    credentials: LoginPayload,
  ): Promise<[APIResponse, SigninResponse, SigninPayload]> {
    const payload: SigninPayload = { ...credentials, pat_expires_in_days: this.config.auth.patExpiresInDays };
    const [response, body, sentPayload] = await this.apiPOST<SigninResponse, SigninPayload>(
      this.endpoints.signin,
      payload,
    );

    expect(response.status()).toBe(200);
    expect(body.user.email).toBe(credentials.email);
    expect(body.pat.token).toMatch(/^bk_pat_/);
    expect(body.session.access_token).toBeTruthy();

    this.setAuthToken(body.pat.token);

    const [meResponse, meBody] = await this.getMe();
    expect(meResponse.status()).toBe(200);
    expect(meBody.user.id).toBe(body.user.id);
    expect(meBody.auth.source).toBe('bearer');

    return [response, body, sentPayload];
  }

  @atc('BK-TBD-SIGNIN-API-INVALID')
  async signInWithInvalidCredentials(
    credentials: LoginPayload,
  ): Promise<[APIResponse, ApiErrorResponse, LoginPayload]> {
    const [response, body, sentPayload] = await this.apiPOST<ApiErrorResponse, LoginPayload>(
      this.endpoints.signin,
      credentials,
    );

    expect(response.status()).toBe(401);
    expect(body.error.code).toBe('unauthorized');
    expect(JSON.stringify(body)).not.toContain('bk_pat_');

    return [response, body, sentPayload];
  }

  @atc('BK-2595')
  async signOutKeepingPats(body: SignOutBody = ''): Promise<SignOutResult<SignOutResponse>> {
    const result = await this.postSignOut<SignOutResponse>(body);
    expect(result[0].status()).toBe(200);
    expect(result[1]).toEqual({ revoked_pats: 0 });
    return result;
  }

  @atc('BK-2600')
  async refuseEndedSessionOnLaterCalls(): Promise<[APIResponse, ApiErrorResponse][]> {
    const results: [APIResponse, ApiErrorResponse][] = [];
    for (const endpoint of [this.endpoints.me, this.endpoints.tokens, this.endpoints.workspaces]) {
      const [response, body] = await this.apiGET<ApiErrorResponse>(endpoint);
      expect(response.status(), `GET ${endpoint} with the ended session`).toBe(401);
      expect(body.error.code).toBe('unauthorized');
      results.push([response, body]);
    }
    return results;
  }

  @atc('BK-2602')
  async signOutRevokingEveryActivePat(expectedRevoked: number): Promise<SignOutResult<SignOutResponse>> {
    return this.signOutRevokingPats(expectedRevoked);
  }

  @atc('BK-2609')
  async refuseRevokedPatsOnPatRoutes(tokens: string[]): Promise<[APIResponse, ApiErrorResponse][]> {
    const results: [APIResponse, ApiErrorResponse][] = [];
    for (const token of tokens) {
      for (const endpoint of [this.endpoints.me, this.endpoints.tokens, this.endpoints.workspaces]) {
        const [response, body] = await this.apiGET<ApiErrorResponse>(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });
        expect(response.status(), `GET ${endpoint} with a revoked PAT`).toBe(401);
        expect(body.error.code).toBe('unauthorized');
        expect(body.error.message).toBe(SIGN_OUT_MESSAGES.invalidToken);
        results.push([response, body]);
      }
    }
    return results;
  }

  @atc('BK-2605')
  async signOutRevokingWithNoActivePat(): Promise<SignOutResult<SignOutResponse>> {
    return this.signOutRevokingPats(0);
  }

  @atc('BK-2610')
  async signOutRevokingExactCount(expectedRevoked: number): Promise<SignOutResult<SignOutResponse>> {
    return this.signOutRevokingPats(expectedRevoked);
  }

  @atc('BK-2608')
  async signOutRevokingEndsEverySession(expectedRevoked: number): Promise<SignOutResult<SignOutResponse>> {
    return this.signOutRevokingPats(expectedRevoked);
  }

  @atc('BK-2604')
  async signOutRevokingSkipsInactivePats(expectedRevoked: number): Promise<SignOutResult<SignOutResponse>> {
    return this.signOutRevokingPats(expectedRevoked);
  }

  @atc('BK-2613')
  async refuseSignOutWithBearerPat(token: string): Promise<SignOutResult<ApiErrorResponse>> {
    return this.expectPatRefusal(token);
  }

  @atc('BK-2615')
  async refuseSignOutWithCookieAndValidPat(token: string): Promise<SignOutResult<ApiErrorResponse>> {
    return this.expectPatRefusal(token);
  }

  @atc('BK-2616')
  async refuseSignOutWithInvalidBearer(bearer: { authorization: string, message: string }): Promise<SignOutResult<ApiErrorResponse>> {
    const result = await this.postSignOut<ApiErrorResponse>({ revoke_pats: true }, { Authorization: bearer.authorization });
    expect(result[0].status()).toBe(401);
    expect(result[1].error.code).toBe('unauthorized');
    expect(result[1].error.message).toBe(bearer.message);
    return result;
  }

  @atc('BK-2617')
  async refuseSignOutWithExpiredPat(token: string): Promise<SignOutResult<ApiErrorResponse>> {
    return this.expectInvalidToken({ revoke_pats: true }, token);
  }

  @atc('BK-2618')
  async refuseSignOutWithSupabaseJwt(jwt: string): Promise<SignOutResult<ApiErrorResponse>> {
    return this.expectInvalidToken('', jwt);
  }

  @atc('BK-2619')
  async refuseSignOutWithoutCredentials(): Promise<SignOutResult<ApiErrorResponse>> {
    const result = await this.postSignOut<ApiErrorResponse>('');
    expect(result[0].status()).toBe(401);
    expect(result[1].error.code).toBe('unauthorized');
    expect(result[1].error.message).toBe(SIGN_OUT_MESSAGES.authenticationRequired);
    return result;
  }

  private async signOutRevokingPats(expectedRevoked: number): Promise<SignOutResult<SignOutResponse>> {
    const result = await this.postSignOut<SignOutResponse>({ revoke_pats: true });
    expect(result[0].status()).toBe(200);
    expect(result[1]).toEqual({ revoked_pats: expectedRevoked });
    return result;
  }

  private async expectPatRefusal(token: string): Promise<SignOutResult<ApiErrorResponse>> {
    const result = await this.postSignOut<ApiErrorResponse>('', { Authorization: `Bearer ${token}` });
    expect(result[0].status()).toBe(403);
    expect(result[1].error.code).toBe('forbidden');
    expect(result[1].error.message).toBe(SIGN_OUT_MESSAGES.patCannotSignOut);
    return result;
  }

  private async expectInvalidToken(body: SignOutBody, bearer: string): Promise<SignOutResult<ApiErrorResponse>> {
    const result = await this.postSignOut<ApiErrorResponse>(body, { Authorization: `Bearer ${bearer}` });
    expect(result[0].status()).toBe(401);
    expect(result[1].error.code).toBe('unauthorized');
    expect(result[1].error.message).toBe(SIGN_OUT_MESSAGES.invalidToken);
    return result;
  }

  private async postSignOut<TBody>(body: SignOutBody, headers: Record<string, string> = {}): Promise<SignOutResult<TBody>> {
    const payload: SentSignOutBody = body === '' ? Buffer.alloc(0) : body;
    return this.apiPOST<TBody, SentSignOutBody>(this.endpoints.signOut, payload, { headers });
  }
}
