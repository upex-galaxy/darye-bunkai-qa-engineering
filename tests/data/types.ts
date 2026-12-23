// Test-only types; API contract types live in api/schemas/{domain}.types.ts.

import type { Role } from '@variables';

export interface TestUser {
  email: string
  password: string
  name: string
  firstName?: string
  lastName?: string
}

export interface TestCredentials {
  email: string
  password: string
}

export interface ApiState {
  token: string
  tokenType: string
  expiresIn: number
  refreshToken: string | null
  source: 'ui-login' | 'api-login'
  createdAt: string
}

export interface RoleTokenState {
  role: Role
  email: string
  userId: string
  token: string
  patId: string | null
  patExpiresAt: string | null
  createdAt: string
}

export interface SandboxMember {
  role: Role
  userId: string
}

export interface SandboxWorkspace {
  workspaceId: string
  workspaceSlug: string
  members: SandboxMember[]
}

export interface TestSeed {
  title: string
  tags?: string[]
}

export interface SeededProject {
  workspaceId: string
  projectId: string
  projectSlug: string
  moduleId: string
  environmentId: string
  userStoryId: string
  acceptanceCriterionId: string
  atcId: string
  testId: string
  runId: string
}
