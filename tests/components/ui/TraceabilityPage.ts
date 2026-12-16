import type { TestContextOptions } from '@TestContext';

import { UiBase } from '@ui/UiBase';
import { step } from '@utils/decorators';

export class TraceabilityPage extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async goto(projectSlug: string): Promise<void> {
    await this.page.goto(this.buildUrl(`/projects/${projectSlug}/traceability`));
  }
}
