import type { Locator } from '@playwright/test';
import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { step } from '@utils/decorators';

export class AccountMenu extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  get signOutItem(): Locator {
    return this.page.getByTestId('account-sign-out');
  }

  @step
  async open(): Promise<void> {
    await this.page.getByTestId('account-menu-trigger').click();
    await expect(this.page.getByTestId('account-menu')).toBeVisible();
  }
}
