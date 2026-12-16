import type { Locator } from '@playwright/test';
import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { atc, step } from '@utils/decorators';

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

  @atc('BK-2644')
  async raiseMemberToAdminFromRoleControl(
    args: { userId: string, email: string, workspaceName: string },
  ): Promise<void> {
    const roleControl = this.page.getByTestId(`member-role-${args.userId}`);
    await expect(roleControl).toHaveValue('member');
    await roleControl.selectOption('admin');

    const dialog = this.page.getByTestId('change-member-role-modal');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(args.email);
    await expect(dialog).toContainText('Member');
    await expect(dialog).toContainText('Admin');

    const confirm = this.page.getByTestId('change-member-role-confirm');
    await expect(confirm).toHaveText('Change to Admin');
    await confirm.click();

    await expect(this.page.getByText(`${args.email} is now Admin in ${args.workspaceName}.`)).toBeVisible();
    await expect(dialog).toBeHidden();
    await expect(roleControl).toHaveValue('admin');
  }
}
