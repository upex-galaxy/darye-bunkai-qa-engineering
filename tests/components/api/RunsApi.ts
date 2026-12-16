import type { APIResponse } from '@playwright/test';
import type {
  CreateRunPayload,
  CreateRunResponse,
  FinishRunPayload,
  FinishRunResponse,
  MarkRunStepPayload,
  MarkRunStepResponse,
  RunResponse,
} from '@schemas/runs.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { step } from '@utils/decorators';

export type { CreateRunPayload, Run } from '@schemas/runs.types';

export class RunsApi extends ApiBase {
  private readonly endpoints = {
    runs: '/runs',
    run: (id: string) => `/runs/${id}`,
    markStep: (runId: string, stepId: string) => `/runs/${runId}/steps/${stepId}/mark`,
    finish: (id: string) => `/runs/${id}/finish`,
  };

  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async createRun(payload: CreateRunPayload): Promise<[APIResponse, CreateRunResponse]> {
    const [response, body] = await this.apiPOST<CreateRunResponse, CreateRunPayload>(this.endpoints.runs, payload);
    expect(response.status()).toBe(201);
    return [response, body];
  }

  @step
  async getRun(runId: string): Promise<[APIResponse, RunResponse]> {
    const [response, body] = await this.apiGET<RunResponse>(this.endpoints.run(runId));
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async markStep(
    args: { runId: string, stepId: string, payload: MarkRunStepPayload },
  ): Promise<[APIResponse, MarkRunStepResponse]> {
    const [response, body] = await this.apiPOST<MarkRunStepResponse, MarkRunStepPayload>(
      this.endpoints.markStep(args.runId, args.stepId),
      args.payload,
    );
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @step
  async finishRun(runId: string, payload: FinishRunPayload): Promise<[APIResponse, FinishRunResponse]> {
    const [response, body] = await this.apiPOST<FinishRunResponse, FinishRunPayload>(this.endpoints.finish(runId), payload);
    expect(response.status()).toBe(200);
    return [response, body];
  }
}
