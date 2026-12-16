import type { paths } from '@openapi';

type UserStoriesCreateOp = paths['/api/v1/modules/{id}/user-stories']['post'];
type UserStoryGetOp = paths['/api/v1/user-stories/{id}']['get'];
type CriteriaCreateOp = paths['/api/v1/user-stories/{id}/acceptance-criteria']['post'];
type CriteriaListOp = paths['/api/v1/user-stories/{id}/acceptance-criteria']['get'];
type AtcsCreateOp = paths['/api/v1/atcs']['post'];
type AtcGetOp = paths['/api/v1/atcs/{id}']['get'];
type AtcsSearchOp = paths['/api/v1/atcs/search']['get'];

export type CreateUserStoryPayload = NonNullable<UserStoriesCreateOp['requestBody']>['content']['application/json'];
export type CreateUserStoryResponse = UserStoriesCreateOp['responses'][201]['content']['application/json'];
export type UserStory = CreateUserStoryResponse['user_story'];
export type UserStoryResponse = UserStoryGetOp['responses'][200]['content']['application/json'];

export type CreateCriterionPayload = NonNullable<CriteriaCreateOp['requestBody']>['content']['application/json'];
export type CreateCriterionResponse = CriteriaCreateOp['responses'][201]['content']['application/json'];
export type AcceptanceCriterion = CreateCriterionResponse['acceptance_criterion'];
export type ListCriteriaResponse = CriteriaListOp['responses'][200]['content']['application/json'];

export type CreateAtcPayload = NonNullable<AtcsCreateOp['requestBody']>['content']['application/json'];
export type CreateAtcResponse = AtcsCreateOp['responses'][201]['content']['application/json'];
export type Atc = CreateAtcResponse['atc'];
export type AtcResponse = AtcGetOp['responses'][200]['content']['application/json'];
export type SearchAtcsQuery = NonNullable<AtcsSearchOp['parameters']['query']>;
export type SearchAtcsResponse = AtcsSearchOp['responses'][200]['content']['application/json'];
