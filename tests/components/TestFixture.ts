import type { ApiState, RoleTokenState } from '@data/types';
import type { APIRequestContext, Page } from '@playwright/test';
import type { Environment, Role } from '@variables';

import { existsSync, readFileSync } from 'node:fs';

import { ApiFixture } from '@ApiFixture';
import { test as base, expect } from '@playwright/test';
import { TestContext } from '@TestContext';
import { UiFixture } from '@UiFixture';
import { config, env } from '@variables';
import { label } from 'allure-js-commons';

export type ApiAuthVia = 'pat' | 'cookie';

export function readRoleToken(role: Role): RoleTokenState | null {
  const path = config.auth.roleTokenPath(role);
  if (!existsSync(path)) { return null; }
  try {
    return JSON.parse(readFileSync(path, 'utf-8')) as RoleTokenState;
  }
  catch {
    return null;
  }
}

function readDefaultToken(): string | null {
  const owner = readRoleToken('owner');
  if (owner?.token) { return owner.token; }
  if (!existsSync(config.auth.apiStatePath)) { return null; }
  try {
    const apiState = JSON.parse(readFileSync(config.auth.apiStatePath, 'utf-8')) as ApiState;
    return apiState.token || null;
  }
  catch {
    return null;
  }
}

function requireRoleFile(role: Role, path: string): string {
  if (!existsSync(path)) {
    throw new Error(
      `No saved session for role "${role}" on worker ${config.worker} (${path}). `
      + 'Run the roles-setup project first (it runs as a dependency of e2e and integration).',
    );
  }
  return path;
}

class TestFixture extends TestContext {
  api: ApiFixture;

  ui: UiFixture;

  constructor(page: Page, request: APIRequestContext, environment?: Environment) {
    super({ page, request, environment });

    const options = { page, request, environment: this.env };
    this.api = new ApiFixture(options);
    this.ui = new UiFixture(options);

    const token = readDefaultToken();
    if (token) {
      this.api.setAuthToken(token);
    }
  }

  setAuthToken(token: string): void {
    this.api.setAuthToken(token);
  }

  clearAuthToken(): void {
    this.api.clearAuthToken();
  }

  get page(): Page {
    if (!this._page) {
      throw new Error('Page is not available.');
    }
    return this._page;
  }
}

export const test = base.extend<{
  test: TestFixture
  api: ApiFixture
  ui: UiFixture
  asRole: (role: Role, options?: { via?: ApiAuthVia }) => Promise<ApiFixture>
  uiAs: (role: Role) => Promise<UiFixture>
  _allureLayer: void
}>({
  _allureLayer: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires a destructured first argument even when no fixture is used
    async ({}, use, testInfo) => {
      const file = testInfo.file.replace(/\\/g, '/');
      const layer = file.includes('/integration/')
        ? 'integration'
        : file.includes('/e2e/') ? 'e2e' : undefined;
      if (layer) {
        await label('layer', layer);
      }
      await use();
    },
    { auto: true },
  ],

  test: async ({ page, request }, use) => {
    const fixture = new TestFixture(page, request);
    await use(fixture);
  },

  ui: async ({ page, request }, use) => {
    const uiFixture = new UiFixture({ page, request });
    await use(uiFixture);
  },

  api: async ({ request }, use) => {
    const apiFixture = new ApiFixture({ request });
    const token = readDefaultToken();
    if (token) {
      apiFixture.setAuthToken(token);
    }
    await use(apiFixture);
  },

  asRole: async ({ playwright, request }, use) => {
    const contexts: APIRequestContext[] = [];
    await use(async (role, options = {}) => {
      if (options.via === 'cookie') {
        const storageState = requireRoleFile(role, config.auth.roleStatePath(role));
        const cookieRequest = await playwright.request.newContext({ storageState });
        contexts.push(cookieRequest);
        return new ApiFixture({ request: cookieRequest });
      }
      requireRoleFile(role, config.auth.roleTokenPath(role));
      const state = readRoleToken(role);
      if (!state?.token) {
        throw new Error(`Saved token for role "${role}" is unreadable (${config.auth.roleTokenPath(role)}). Re-run roles-setup.`);
      }
      const apiFixture = new ApiFixture({ request });
      apiFixture.setAuthToken(state.token);
      return apiFixture;
    });
    for (const context of contexts) {
      await context.dispose();
    }
  },

  uiAs: async ({ browser }, use) => {
    const pages: Page[] = [];
    await use(async (role) => {
      const storageState = requireRoleFile(role, config.auth.roleStatePath(role));
      const context = await browser.newContext({ storageState, baseURL: config.baseUrl });
      const page = await context.newPage();
      pages.push(page);
      return new UiFixture({ page, request: page.request });
    });
    for (const page of pages) {
      await page.context().close();
    }
  },
});

export { ApiFixture, config, env, expect, TestFixture, UiFixture };
export type { Environment, Role };
