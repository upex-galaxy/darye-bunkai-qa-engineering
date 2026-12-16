import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { step } from '@utils/decorators';

export class ProjectTestsPage extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async goto(projectSlug: string): Promise<void> {
    await this.page.goto(this.buildUrl(`/projects/${projectSlug}/tests`));
    await expect(this.page.getByTestId('tests-list')).toBeVisible();
  }
}
