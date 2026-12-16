import type { APIResponse } from '@playwright/test';
import type { CreateTokenPayload, CreateTokenResponse, ListTokensResponse } from '@schemas/auth.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { step } from '@utils/decorators';

export type { CreateTokenPayload, CreateTokenResponse, ListTokensResponse, TokenSummary } from '@schemas/auth.types';

export class TokensApi extends ApiBase {
  private readonly endpoints = {
    tokens: '/tokens',
    token: (id: string) => `/tokens/${id}`,
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async listTokens(): Promise<[APIResponse, ListTokensResponse]> {
    const [response, body] = await this.apiGET<ListTokensResponse>(this.endpoints.tokens);
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async mintToken(payload: CreateTokenPayload): Promise<[APIResponse, CreateTokenResponse]> {
    const [response, body] = await this.apiPOST<CreateTokenResponse, CreateTokenPayload>(this.endpoints.tokens, payload);
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async revokeToken(tokenId: string): Promise<APIResponse> {
    const [response] = await this.apiDELETE(this.endpoints.token(tokenId));
    expect(response.status()).toBe(204);
    return response;
  }
}
