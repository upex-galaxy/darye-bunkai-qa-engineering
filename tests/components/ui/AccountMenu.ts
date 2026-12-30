import type { Locator, Request } from '@playwright/test';
import type { SignOutResponse } from '@schemas/auth.types';
import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { atc, step } from '@utils/decorators';

export interface SignOutCapture {
  requestBody: unknown
  status: number
  responseBody: unknown
}

export interface EverywhereOutcome {
  answer: SignOutResponse
  message: string
}

export class AccountMenu extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  get signOutItem(): Locator {
    return this.page.getByTestId('account-sign-out');
  }

  get signOutEverywhereItem(): Locator {
    return this.page.getByTestId('account-sign-out-everywhere');
  }

  private readonly signOutRequest = (request: Request): boolean =>
    request.method() === 'POST' && new URL(request.url()).pathname === '/api/v1/auth/sign-out';

  private readonly loginDocument = (request: Request): boolean =>
    request.isNavigationRequest() && request.resourceType() === 'document' && new URL(request.url()).pathname === '/login';

  private readonly everywhereModal = (): Locator => this.page.getByTestId('sign-out-everywhere-modal');

  private readonly loginEmail = (): Locator => this.page.getByTestId('login-email');

  private outcomeToast(): Locator {
    return this.page.locator('[data-sonner-toast]');
  }

  private async markWindow(): Promise<void> {
    await this.page.evaluate(() => {
      (window as unknown as Record<string, unknown>).bk2706Marker = true;
    });
  }

  private async markerGone(): Promise<boolean> {
    return this.page.evaluate(() => (window as unknown as Record<string, unknown>).bk2706Marker === undefined);
  }

  private async flash(): Promise<string | null> {
    return this.page.evaluate(() => sessionStorage.getItem('bunkai.sign-out-flash'));
  }

  @step
  async open(): Promise<void> {
    await this.page.getByTestId('account-menu-trigger').click();
    await expect(this.page.getByTestId('account-menu')).toBeVisible();
  }

  @atc('BK-3320')
  async signOutThisBrowserOnly(): Promise<SignOutCapture> {
    await this.markWindow();
    const sent = this.page.waitForRequest(this.signOutRequest);
    const answered = this.page.waitForResponse(response => this.signOutRequest(response.request()));
    const loaded = this.page.waitForRequest(this.loginDocument);
    await this.open();
    await this.signOutItem.click();

    const request = await sent;
    await expect(this.everywhereModal()).toHaveCount(0);
    expect(request.postDataJSON()).toEqual({});
    const response = await answered;
    const responseBody: unknown = await response.json().catch(() => null);
    await loaded;
    await this.page.waitForURL(url => url.pathname === '/login');
    await expect(this.loginEmail()).toBeVisible();
    expect(await this.markerGone()).toBe(true);
    expect(await this.flash()).toBeNull();
    await expect(this.outcomeToast()).toHaveCount(0);
    return { requestBody: request.postDataJSON(), status: response.status(), responseBody };
  }

  @atc('BK-3322')
  async signOutEverywhereConfirmed(expected: EverywhereOutcome): Promise<SignOutCapture> {
    await this.markWindow();
    await this.open();
    await this.signOutEverywhereItem.click();
    await expect(this.everywhereModal()).toBeVisible();
    const sent = this.page.waitForRequest(this.signOutRequest);
    const answered = this.page.waitForResponse(response => this.signOutRequest(response.request()));
    const loaded = this.page.waitForRequest(this.loginDocument);
    await this.page.getByTestId('sign-out-everywhere-confirm').click();

    const request = await sent;
    expect(request.postDataJSON()).toEqual({ revoke_pats: true });
    const response = await answered;
    const responseBody: unknown = await response.json();
    expect(response.status()).toBe(200);
    expect(responseBody).toEqual(expected.answer);
    await loaded;
    await this.page.waitForURL(url => url.pathname === '/login');
    expect(await this.markerGone()).toBe(true);
    await expect(this.outcomeToast().filter({ hasText: expected.message })).toBeVisible();

    await this.page.reload();
    await expect(this.loginEmail()).toBeVisible();
    await expect(this.outcomeToast()).toHaveCount(0);
    expect(await this.flash()).toBeNull();
    return { requestBody: request.postDataJSON(), status: response.status(), responseBody };
  }
}
