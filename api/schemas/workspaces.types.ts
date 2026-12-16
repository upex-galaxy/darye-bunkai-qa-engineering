import type { components, paths } from '@openapi';

type WorkspacesCreateOp = paths['/api/v1/workspaces']['post'];
type WorkspaceGetOp = paths['/api/v1/workspaces/{id}']['get'];
type WorkspaceDeleteOp = paths['/api/v1/workspaces/{id}']['delete'];
type WorkspaceRestoreOp = paths['/api/v1/workspaces/{id}/restore']['post'];
type ProjectsCreateOp = paths['/api/v1/workspaces/{id}/projects']['post'];
type ProjectsListOp = paths['/api/v1/workspaces/{id}/projects']['get'];

export type Workspace = components['schemas']['Workspace'];
export type CreateWorkspacePayload = NonNullable<WorkspacesCreateOp['requestBody']>['content']['application/json'];
export type CreateWorkspaceResponse = WorkspacesCreateOp['responses'][201]['content']['application/json'];
export type WorkspaceResponse = WorkspaceGetOp['responses'][200]['content']['application/json'];
export type DeleteWorkspaceResponse = WorkspaceDeleteOp['responses'][200]['content']['application/json'];
export type RestoreWorkspaceResponse = WorkspaceRestoreOp['responses'][200]['content']['application/json'];

export type Project = components['schemas']['Project'];
export type CreateProjectPayload = NonNullable<ProjectsCreateOp['requestBody']>['content']['application/json'];
export type CreateProjectResponse = ProjectsCreateOp['responses'][201]['content']['application/json'];
export type ListProjectsResponse = ProjectsListOp['responses'][200]['content']['application/json'];
