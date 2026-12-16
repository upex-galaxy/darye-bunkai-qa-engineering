import type { APIResponse } from '@playwright/test';
import type { ApiErrorResponse, LoginPayload, MeResponse, SigninPayload, SigninResponse } from '@schemas/auth.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export type { ApiErrorResponse, LoginPayload, MeResponse, SigninPayload, SigninResponse } from '@schemas/auth.types';

export class AuthApi extends ApiBase {
  private readonly endpoints = {
    signin: this.config.auth.loginEndpoint,
    me: this.config.auth.meEndpoint,
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async getMe(): Promise<[APIResponse, MeResponse]> {
    return this.apiGET<MeResponse>(this.endpoints.me);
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
}
