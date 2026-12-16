import type { APIResponse } from '@playwright/test';
import type { ApiErrorResponse, CreateTokenPayload, CreateTokenResponse, ListTokensResponse, TokenSummary } from '@schemas/auth.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export type { CreateTokenPayload, CreateTokenResponse, ListTokensResponse, TokenSummary } from '@schemas/auth.types';

export interface MintedPat {
  id: string
  token: string
}

export class TokensApi extends ApiBase {
  private readonly endpoints = {
    tokens: '/tokens',
    token: (id: string) => `/tokens/${id}`,
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  static isActive(token: TokenSummary, now = Date.now()): boolean {
    return token.revoked_at === null && (token.expires_at === null || Date.parse(token.expires_at) >= now);
  }

  @step
  async listTokens(): Promise<[APIResponse, ListTokensResponse]> {
    const [response, body] = await this.apiGET<ListTokensResponse>(this.endpoints.tokens);
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async activeTokens(): Promise<TokenSummary[]> {
    const [, body] = await this.listTokens();
    return body.tokens.filter(token => TokensApi.isActive(token));
  }

  @step
  async tokenById(tokenId: string): Promise<TokenSummary | undefined> {
    const [, body] = await this.listTokens();
    return body.tokens.find(token => token.id === tokenId);
  }

  @step
  async listStatus(bearer?: string): Promise<number> {
    const headers: Record<string, string> = bearer === undefined ? {} : { Authorization: `Bearer ${bearer}` };
    const [response] = await this.apiGET<ListTokensResponse | ApiErrorResponse>(this.endpoints.tokens, { headers });
    return response.status();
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

  @atc('BK-2607')
  async authenticateWithOtherUserPats(pats: MintedPat[]): Promise<[APIResponse, ListTokensResponse][]> {
    const results: [APIResponse, ListTokensResponse][] = [];
    for (const pat of pats) {
      const [response, body] = await this.apiGET<ListTokensResponse>(this.endpoints.tokens, {
        headers: { Authorization: `Bearer ${pat.token}` },
      });
      expect(response.status(), 'GET /tokens with the other user PAT').toBe(200);
      const row = body.tokens.find(token => token.id === pat.id);
      expect(row, 'the other user PAT is still listed').toBeDefined();
      expect(row?.revoked_at).toBeNull();
      results.push([response, body]);
    }
    return results;
  }
}
