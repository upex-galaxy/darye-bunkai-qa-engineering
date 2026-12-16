import type { components, paths } from '@openapi';

type RunsCreateOp = paths['/api/v1/runs']['post'];
type RunGetOp = paths['/api/v1/runs/{id}']['get'];
type RunStepMarkOp = paths['/api/v1/runs/{id}/steps/{stepId}/mark']['post'];
type RunFinishOp = paths['/api/v1/runs/{id}/finish']['post'];

export type Run = components['schemas']['Run'];
export type CreateRunPayload = NonNullable<RunsCreateOp['requestBody']>['content']['application/json'];
export type CreateRunResponse = RunsCreateOp['responses'][201]['content']['application/json'];
export type RunResponse = RunGetOp['responses'][200]['content']['application/json'];
export type MarkRunStepPayload = NonNullable<RunStepMarkOp['requestBody']>['content']['application/json'];
export type MarkRunStepResponse = RunStepMarkOp['responses'][200]['content']['application/json'];
export type FinishRunPayload = NonNullable<RunFinishOp['requestBody']>['content']['application/json'];
export type FinishRunResponse = RunFinishOp['responses'][200]['content']['application/json'];
