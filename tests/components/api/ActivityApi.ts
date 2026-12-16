import type { APIResponse } from '@playwright/test';
import type { ActivityPage, ActivityQuery } from '@schemas/activity.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { step } from '@utils/decorators';

export type { ActivityItem, ActivityPage, ActivityQuery } from '@schemas/activity.types';

export class ActivityApi extends ApiBase {
  private readonly endpoints = {
    activity: '/activity',
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async listActivity(query: ActivityQuery): Promise<[APIResponse, ActivityPage]> {
    const params = Object.fromEntries(
      Object.entries(query).filter(([, value]) => value !== undefined).map(([key, value]) => [key, String(value)]),
    );
    const [response, body] = await this.apiGET<ActivityPage>(this.endpoints.activity, { params });
    expect(response.status()).toBe(200);
    return [response, body];
  }
}
