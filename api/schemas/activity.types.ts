import type { components, paths } from '@openapi';

type ActivityOp = paths['/api/v1/activity']['get'];

export type ActivityItem = components['schemas']['ActivityItem'];
export type ActivityQuery = NonNullable<ActivityOp['parameters']['query']>;
export type ActivityPage = ActivityOp['responses'][200]['content']['application/json'];
