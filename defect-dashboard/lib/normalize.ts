import type { Config, Defect, SprintRef, StatusClass, StoryRef } from './types'

export const JIRA_FIELDS = [
  'summary',
  'issuetype',
  'status',
  'components',
  'priority',
  'parent',
  'issuelinks',
  'created',
  'updated',
  'resolutiondate',
  'assignee',
]

export function requestedFields(cfg: Config): string[] {
  return [...JIRA_FIELDS, cfg.fields.rootCause, cfg.fields.sprint, cfg.fields.qaAssignee, cfg.fields.severity]
}

export function statusClassOf(name: string, category: string | undefined, cfg: Config): StatusClass {
  if (cfg.statusClasses.open.includes(name)) return 'open'
  if (cfg.statusClasses.closed.includes(name)) return 'closed'
  if (cfg.statusClasses.discarded.includes(name)) return 'discarded'
  return category === 'done' ? 'closed' : 'open'
}

export function cleanOption(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function sprintsOf(raw: any): SprintRef[] {
  if (!Array.isArray(raw)) return []
  return raw.map((s: any) => ({
    id: Number(s.id),
    name: String(s.name),
    state: String(s.state ?? ''),
    startDate: s.startDate ?? null,
    endDate: s.endDate ?? null,
  }))
}

export function originSprint(sprints: SprintRef[]): number | null {
  if (sprints.length === 0) return null
  const sorted = [...sprints].sort((a, b) => {
    const ta = a.startDate ? Date.parse(a.startDate) : Number.POSITIVE_INFINITY
    const tb = b.startDate ? Date.parse(b.startDate) : Number.POSITIVE_INFINITY
    return ta === tb ? a.id - b.id : ta - tb
  })
  return sorted[0]!.id
}

export function pickStory(links: any[], cfg: Config): StoryRef | null {
  const candidates = links
    .map((l: any) => ({ type: String(l.type?.name ?? ''), other: l.outwardIssue ?? l.inwardIssue }))
    .filter(c => c.other && cfg.storyIssueTypes.includes(String(c.other.fields?.issuetype?.name ?? '')))
  if (candidates.length === 0) return null
  const rank = (type: string) => {
    const i = cfg.storyLinkTypes.indexOf(type)
    return i === -1 ? cfg.storyLinkTypes.length : i
  }
  candidates.sort((a, b) => rank(a.type) - rank(b.type))
  const best = candidates[0]!.other
  return { key: String(best.key), summary: String(best.fields?.summary ?? '') }
}

export function normalizeIssue(issue: any, cfg: Config): Defect {
  const f = issue.fields ?? {}
  const status = String(f.status?.name ?? '')
  const sprints = sprintsOf(f[cfg.fields.sprint])
  const originSprintId = originSprint(sprints)
  return {
    key: String(issue.key),
    summary: String(f.summary ?? ''),
    type: String(f.issuetype?.name ?? ''),
    status,
    statusClass: statusClassOf(status, f.status?.statusCategory?.key, cfg),
    retest: cfg.retestStatuses.includes(status),
    priority: String(f.priority?.name ?? 'None'),
    severity: cleanOption(f[cfg.fields.severity]?.value),
    rootCause: cleanOption(f[cfg.fields.rootCause]?.value),
    components: (f.components ?? []).map((c: any) => String(c.name)),
    parentKey: f.parent?.key ? String(f.parent.key) : null,
    story: pickStory(f.issuelinks ?? [], cfg),
    linkCount: (f.issuelinks ?? []).length,
    assignee: f.assignee?.displayName ?? null,
    qaAssignee: f[cfg.fields.qaAssignee]?.displayName ?? null,
    sprints,
    originSprintId,
    carriedOver: sprints.length > 1,
    created: String(f.created ?? '').slice(0, 10),
    updated: String(f.updated ?? '').slice(0, 10),
    resolved: f.resolutiondate ? String(f.resolutiondate).slice(0, 10) : null,
  }
}

export function normalizeAll(issues: any[], cfg: Config): Defect[] {
  return issues.map(i => normalizeIssue(i, cfg))
}
