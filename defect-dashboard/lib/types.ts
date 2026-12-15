export interface Config {
  projectKey: string
  issueTypes: string[]
  pilotSprintIds: number[]
  qaBucketEpic: string
  staleDays: number
  fields: { rootCause: string, sprint: string, qaAssignee: string, severity: string }
  statusClasses: { open: string[], closed: string[], discarded: string[] }
  retestStatuses: string[]
  storyLinkTypes: string[]
  storyIssueTypes: string[]
  highPriorities: string[]
  sprintLabels?: Record<string, string>
}

export type StatusClass = 'open' | 'closed' | 'discarded'

export interface SprintRef {
  id: number
  name: string
  state: string
  startDate: string | null
  endDate?: string | null
}

export interface StoryRef {
  key: string
  summary: string
}

export interface Defect {
  key: string
  summary: string
  type: string
  status: string
  statusClass: StatusClass
  retest: boolean
  priority: string
  severity: string | null
  rootCause: string | null
  components: string[]
  parentKey: string | null
  story: StoryRef | null
  linkCount: number
  assignee: string | null
  qaAssignee: string | null
  sprints: SprintRef[]
  originSprintId: number | null
  carriedOver: boolean
  created: string
  updated: string
  resolved: string | null
}

export interface RawFile {
  fetchedAt: string
  issues: any[]
}
