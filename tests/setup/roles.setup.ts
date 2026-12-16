import type { RoleTokenState } from '@data/types';
import type { APIRequestContext } from '@playwright/test';
import type { MeResponse, SigninResponse } from '@schemas/auth.types';
import type { Role } from '@variables';

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, readRoleToken, test as setup } from '@TestFixture';
import { config, env, ROLES } from '@variables';

const meUrl = `${config.apiUrl}${config.auth.meEndpoint}`;
const signinUrl = `${config.apiUrl}${config.auth.loginEndpoint}`;

function profileToken(role: Role): string | null {
  const path = config.auth.profileTokensEnvPath;
  if (!existsSync(path)) { return null; }
  const name = `API_TOKEN_${config.worker}_${role}_${env.current}`.toUpperCase();
  const line = readFileSync(path, 'utf-8').split('\n').find(l => l.startsWith(`export ${name}=`));
  if (line === undefined) { return null; }
  return line.slice(`export ${name}=`.length).replace(/^'|'$/g, '') || null;
}

async function probeBearer(request: APIRequestContext, token: string): Promise<MeResponse | null> {
  const response = await request.get(meUrl, { headers: { Authorization: `Bearer ${token}` } });
  return response.status() === 200 ? (await response.json()) as MeResponse : null;
}

setup.describe.configure({ mode: 'serial' });

for (const role of ROLES) {
  setup(`Roles Setup: ${config.worker} ${role} session`, async ({ playwright, request }) => {
    mkdirSync(config.auth.roleStateDir, { recursive: true });
    const statePath = config.auth.roleStatePath(role);
    const tokenPath = config.auth.roleTokenPath(role);

    const saved = readRoleToken(role);
    let tokenOk = saved?.token ? (await probeBearer(request, saved.token)) !== null : false;

    if (!tokenOk) {
      const fromProfile = profileToken(role);
      const me = fromProfile ? await probeBearer(request, fromProfile) : null;
      if (fromProfile && me) {
        const state: RoleTokenState = {
          role,
          email: me.user.email ?? '',
          userId: me.user.id,
          token: fromProfile,
          patId: null,
          patExpiresAt: null,
          createdAt: new Date().toISOString(),
        };
        writeFileSync(tokenPath, JSON.stringify(state, null, 2));
        tokenOk = true;
      }
    }

    let cookieOk = false;
    if (existsSync(statePath)) {
      const cookieRequest = await playwright.request.newContext({ storageState: statePath });
      cookieOk = (await cookieRequest.get(meUrl)).status() === 200;
      await cookieRequest.dispose();
    }

    if (tokenOk && cookieOk) {
      console.log(`[Roles Setup] ${config.worker} ${role}: reused saved PAT and session (0 sign-ins)`);
      return;
    }

    const credentials = config.userFor(role);
    const signinRequest = await playwright.request.newContext();
    try {
      const response = await signinRequest.post(signinUrl, {
        data: {
          email: credentials.email,
          password: credentials.password,
          pat_name: config.auth.patName(role),
          pat_expires_in_days: config.auth.patExpiresInDays,
        },
      });
      if (response.status() === 429) {
        throw new Error(
          `INFRA: sign-in rate limited for ${config.worker} ${role} (Retry-After: ${response.headers()['retry-after'] ?? 'unknown'} s). `
          + 'Not a product failure: wait and re-run (ADR-0001).',
        );
      }
      expect(response.status(), `sign-in for ${config.worker} ${role}`).toBe(200);
      const body = (await response.json()) as SigninResponse;

      await signinRequest.storageState({ path: statePath });
      const state: RoleTokenState = {
        role,
        email: credentials.email,
        userId: body.user.id,
        token: body.pat.token,
        patId: body.pat.id,
        patExpiresAt: body.pat.expires_at,
        createdAt: new Date().toISOString(),
      };
      writeFileSync(tokenPath, JSON.stringify(state, null, 2));
      console.log(`[Roles Setup] ${config.worker} ${role}: signed in once, PAT and session saved`);
    }
    finally {
      await signinRequest.dispose();
    }
  });
}
