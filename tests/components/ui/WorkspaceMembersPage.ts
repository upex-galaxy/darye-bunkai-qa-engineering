import type { Locator } from '@playwright/test';
import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { step } from '@utils/decorators';

export class WorkspaceMembersPage extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  memberRow(userId: string): Locator {
    return this.page.getByTestId(`member-row-${userId}`);
  }

  @step
  async goto(workspaceId: string): Promise<void> {
    await this.page.goto(this.buildUrl(`/workspaces/${workspaceId}/members`));
    await expect(this.page.getByTestId('members-heading')).toBeVisible();
  }
}
