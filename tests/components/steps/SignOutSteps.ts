import type { SigninResponse } from '@api/AuthApi';
import type { CreateTokenPayload, MintedPat } from '@api/TokensApi';
import type { APIRequestContext, Browser, BrowserContext, PlaywrightWorkerArgs } from '@playwright/test';
import type { TestContextOptions } from '@TestContext';
import type { SignOutSlot } from '@variables';

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { TokensApi } from '@api/TokensApi';
import { ApiFixture } from '@ApiFixture';
import { patName, patPayload, SIGN_IN_PACING_MS } from '@data/BK-2447';
import { test } from '@playwright/test';
import { TestContext } from '@TestContext';
import { UiFixture } from '@UiFixture';

export type StorageState = Awaited<ReturnType<APIRequestContext['storageState']>>;

export interface SignOutSession {
  api: ApiFixture
  request: APIRequestContext
  userId: string
  signin: SigninResponse | null
}

export interface FreshSession extends SignOutSession {
  signin: SigninResponse
}

export interface BrowserSession extends FreshSession {
  context: BrowserContext
  ui: UiFixture
}

export interface AgedPat extends MintedPat {
  expiresAt: string
  matured: boolean
}

export class SignOutSteps extends TestContext {
  private readonly playwright: PlaywrightWorkerArgs['playwright'];

  private readonly contexts: APIRequestContext[] = [];

  private readonly browserContexts: BrowserContext[] = [];

  constructor(playwright: PlaywrightWorkerArgs['playwright'], options: TestContextOptions = {}) {
    super(options);
    if (test.info().config.workers !== 1) {
      throw new Error('SignOutSteps needs workers: 1: a revoking sign-out ends every session of an account another file may be using.');
    }
    this.playwright = playwright;
  }

  private statePath(name: string): string {
    return `${this.config.auth.roleStateDir}/bk2447-${name}.json`;
  }

  async freshSession(slot: SignOutSlot, label: string): Promise<FreshSession> {
    const request = await this.newContext();
    return this.pacedSignIn(request, { slot, label });
  }

  async browserSession(browser: Browser, args: { slot: SignOutSlot, label: string }): Promise<BrowserSession> {
    const context = await browser.newContext({ baseURL: this.config.baseUrl });
    this.browserContexts.push(context);
    const session = await this.pacedSignIn(context.request, args);
    const page = await context.newPage();
    return { ...session, context, ui: new UiFixture({ page, request: context.request }) };
  }

  async savedSession(slot: SignOutSlot): Promise<SignOutSession> {
    const path = this.statePath(`so${slot}-session`);
    if (existsSync(path)) {
      const request = await this.newContext(path);
      const api = new ApiFixture({ request });
      const [response, me] = await api.auth.getMe();
      if (response.status() === 200) {
        await request.storageState({ path });
        return { api, request, userId: me.user.id, signin: null };
      }
    }
    const session = await this.freshSession(slot, 'saved');
    await this.saveSession(session, slot);
    return session;
  }

  async saveSession(session: SignOutSession, slot: SignOutSlot): Promise<void> {
    await session.request.storageState({ path: this.statePath(`so${slot}-session`) });
  }

  async replay(state: StorageState): Promise<ApiFixture> {
    return new ApiFixture({ request: await this.newContext(state) });
  }

  async bare(): Promise<ApiFixture> {
    return new ApiFixture({ request: await this.newContext() });
  }

  async mintPats(api: ApiFixture, payloads: CreateTokenPayload[]): Promise<MintedPat[]> {
    const pats: MintedPat[] = [];
    for (const payload of payloads) {
      const [, minted] = await api.tokens.mintToken(payload);
      pats.push({ id: minted.id, token: minted.token });
    }
    return pats;
  }

  async keepOnlyActive(api: ApiFixture, keepIds: string[]): Promise<void> {
    for (const token of await api.tokens.activeTokens()) {
      if (!keepIds.includes(token.id)) {
        await api.tokens.revokeToken(token.id);
      }
    }
  }

  async revokeOwn(api: ApiFixture, ownIds: string[]): Promise<void> {
    for (const token of await api.tokens.activeTokens()) {
      if (ownIds.includes(token.id)) {
        await api.tokens.revokeToken(token.id);
      }
    }
  }

  async revokedPat(api: ApiFixture, label: string): Promise<MintedPat & { revokedAt: string }> {
    const [pat] = await this.mintPats(api, [patPayload(label)]);
    await api.tokens.revokeToken(pat.id);
    const row = await api.tokens.tokenById(pat.id);
    return { ...pat, revokedAt: row?.revoked_at ?? '' };
  }

  async agedPat(api: ApiFixture): Promise<AgedPat> {
    const path = this.statePath('aged-pat');
    if (existsSync(path)) {
      const saved = JSON.parse(readFileSync(path, 'utf-8')) as Omit<AgedPat, 'matured'>;
      const row = await api.tokens.tokenById(saved.id);
      if (row !== undefined && row.revoked_at === null) {
        return { ...saved, matured: !TokensApi.isActive(row) };
      }
    }
    const [, minted] = await api.tokens.mintToken(patPayload('aged', { expires_in_days: 1 }));
    const aged = { id: minted.id, token: minted.token, expiresAt: minted.expires_at ?? '' };
    writeFileSync(path, JSON.stringify(aged, null, 2));
    return { ...aged, matured: false };
  }

  async sandboxWorkspaces(api: ApiFixture, count: number): Promise<string[]> {
    const ids: string[] = [];
    for (let index = 0; index < count; index++) {
      const [, created] = await api.workspaces.createWorkspace(this.data.createWorkspace());
      ids.push(created.workspace.id);
    }
    return ids;
  }

  async sharedWorkspace(owner: FreshSession, member: FreshSession): Promise<string> {
    const [, created] = await owner.api.workspaces.createWorkspace(this.data.createWorkspace());
    const [, invite] = await owner.api.members.inviteMember(created.workspace.id, {
      email: member.signin.user.email ?? '',
      role: 'member',
    });
    await member.api.members.acceptInvite(invite.token);
    return created.workspace.id;
  }

  async dispose(): Promise<void> {
    for (const context of this.browserContexts) {
      await context.close();
    }
    this.browserContexts.length = 0;
    for (const context of this.contexts) {
      await context.dispose();
    }
    this.contexts.length = 0;
  }

  private async pacedSignIn(request: APIRequestContext, args: { slot: SignOutSlot, label: string }): Promise<FreshSession> {
    const api = new ApiFixture({ request });
    await this.waitForSignInBudget();
    try {
      const [, signin] = await api.auth.openSession(this.config.signOutUser(args.slot), patName(`so${args.slot}-${args.label}`));
      return { api, request, userId: signin.user.id, signin };
    }
    finally {
      this.recordSignIn();
    }
  }

  private async newContext(storageState?: string | StorageState): Promise<APIRequestContext> {
    const context = await this.playwright.request.newContext(storageState === undefined ? {} : { storageState });
    this.contexts.push(context);
    return context;
  }

  private async waitForSignInBudget(): Promise<void> {
    const ledger = this.statePath('signin-ledger');
    const last = existsSync(ledger) ? Date.parse((JSON.parse(readFileSync(ledger, 'utf-8')) as { last: string }).last) : 0;
    const remaining = last + SIGN_IN_PACING_MS - Date.now();
    if (remaining > 0) {
      await new Promise(resolve => setTimeout(resolve, remaining));
    }
  }

  private recordSignIn(): void {
    writeFileSync(this.statePath('signin-ledger'), JSON.stringify({ last: new Date().toISOString() }));
  }
}
