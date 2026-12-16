import type { paths } from '@openapi';

type TestsCreateOp = paths['/api/v1/tests']['post'];
type TestsListOp = paths['/api/v1/tests']['get'];
type TestGetOp = paths['/api/v1/tests/{id}']['get'];
type TestTagsOp = paths['/api/v1/tests/{id}/tags']['put'];
type TestsBulkEditOp = paths['/api/v1/tests/bulk-edit']['post'];
type TestsSearchOp = paths['/api/v1/tests/search']['get'];

export type CreateTestPayload = NonNullable<TestsCreateOp['requestBody']>['content']['application/json'];
export type CreateTestResponse = TestsCreateOp['responses'][201]['content']['application/json'];
export type TestCase = CreateTestResponse['test'];
export type ListTestsByTagQuery = NonNullable<TestsListOp['parameters']['query']>;
export type ListTestsByTagResponse = TestsListOp['responses'][200]['content']['application/json'];
export type TestResponse = TestGetOp['responses'][200]['content']['application/json'];
export type SetTestTagsPayload = NonNullable<TestTagsOp['requestBody']>['content']['application/json'];
export type SetTestTagsResponse = TestTagsOp['responses'][200]['content']['application/json'];
export type BulkEditTestsPayload = NonNullable<TestsBulkEditOp['requestBody']>['content']['application/json'];
export type BulkEditTestsResponse = TestsBulkEditOp['responses'][200]['content']['application/json'];
export type SearchTestsQuery = NonNullable<TestsSearchOp['parameters']['query']>;
export type SearchTestsResponse = TestsSearchOp['responses'][200]['content']['application/json'];
