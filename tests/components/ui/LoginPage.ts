import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { atc, step } from '@utils/decorators';

export interface LoginCredentials {
  email: string
  password: string
}

export class LoginPage extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  private async fillAndSubmitLoginForm(credentials: LoginCredentials): Promise<void> {
    await this.page.getByTestId('login-email').fill(credentials.email);
    await this.page.getByTestId('login-continue').click();
    await this.page.getByTestId('login-password').fill(credentials.password);
    await this.page.getByTestId('login-signin').click();
  }

  @step
  async goto(): Promise<void> {
    await this.page.goto(this.buildUrl('/login'));
  }

  @atc('BK-TBD-SIGNIN-UI-SUCCESS')
  async loginSuccessfully(credentials: LoginCredentials): Promise<void> {
    await this.fillAndSubmitLoginForm(credentials);

    await this.page.waitForURL(url => !url.pathname.startsWith('/login'), { timeout: 15000 });
    await expect(this.page.getByTestId('account-menu-trigger')).toBeVisible();
  }

  @atc('BK-TBD-SIGNIN-UI-INVALID')
  async loginWithInvalidCredentials(credentials: LoginCredentials): Promise<void> {
    await this.fillAndSubmitLoginForm(credentials);

    await expect(this.page.getByTestId('login-error')).toBeVisible();
    await expect(this.page).toHaveURL(/\/login/);
  }
}
