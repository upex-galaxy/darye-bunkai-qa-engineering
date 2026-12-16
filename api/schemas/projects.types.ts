import type { components, paths } from '@openapi';

type ModulesCreateOp = paths['/api/v1/projects/{id}/modules']['post'];
type ModulesListOp = paths['/api/v1/projects/{id}/modules']['get'];
type EnvironmentsCreateOp = paths['/api/v1/projects/{id}/environments']['post'];
type EnvironmentsListOp = paths['/api/v1/projects/{id}/environments']['get'];
type TraceabilityOp = paths['/api/v1/projects/{id}/traceability']['get'];
type CoverageOp = paths['/api/v1/projects/{id}/coverage']['get'];

export type Module = components['schemas']['Module'];
export type CreateModulePayload = NonNullable<ModulesCreateOp['requestBody']>['content']['application/json'];
export type CreateModuleResponse = ModulesCreateOp['responses'][201]['content']['application/json'];
export type ListModulesResponse = ModulesListOp['responses'][200]['content']['application/json'];

export type ProjectEnvironment = components['schemas']['ProjectEnvironment'];
export type CreateEnvironmentPayload = NonNullable<EnvironmentsCreateOp['requestBody']>['content']['application/json'];
export type CreateEnvironmentResponse = EnvironmentsCreateOp['responses'][201]['content']['application/json'];
export type ListEnvironmentsResponse = EnvironmentsListOp['responses'][200]['content']['application/json'];

export type TraceabilityResponse = TraceabilityOp['responses'][200]['content']['application/json'];
export type CoverageResponse = CoverageOp['responses'][200]['content']['application/json'];
