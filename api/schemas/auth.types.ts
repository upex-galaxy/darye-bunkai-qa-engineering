import type { components, paths } from '@openapi';

type SigninOp = paths['/api/v1/auth/signin']['post'];
type SignOutOp = paths['/api/v1/auth/sign-out']['post'];
type MeOp = paths['/api/v1/me']['get'];
type TokensListOp = paths['/api/v1/tokens']['get'];
type TokensCreateOp = paths['/api/v1/tokens']['post'];

export type ApiErrorResponse = components['schemas']['ErrorEnvelope'];
export type PatScope = components['schemas']['CreateTokenBody']['scopes'][number];

export type SigninPayload = NonNullable<SigninOp['requestBody']>['content']['application/json'];
export type SigninResponse = SigninOp['responses'][200]['content']['application/json'];
export type LoginPayload = Pick<SigninPayload, 'email' | 'password'>;

export type SignOutPayload = NonNullable<SignOutOp['requestBody']>['content']['application/json'];
export type SignOutResponse = SignOutOp['responses'][200]['content']['application/json'];

export type MeResponse = MeOp['responses'][200]['content']['application/json'];

export type TokenSummary = components['schemas']['TokenSummary'];
export type ListTokensResponse = TokensListOp['responses'][200]['content']['application/json'];
export type CreateTokenPayload = NonNullable<TokensCreateOp['requestBody']>['content']['application/json'];
export type CreateTokenResponse = TokensCreateOp['responses'][201]['content']['application/json'];
