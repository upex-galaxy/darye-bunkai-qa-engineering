import { describe, expect, test } from 'bun:test'
import { cleanOption, normalizeIssue, originSprint, pickStory, statusClassOf } from '../lib/normalize'
import {
  closedOn,
  compareGroups,
  countBy,
  crossTab,
  filterTypes,
  groupByStory,
  isStale,
  median,
  missingFields,
  mondayOf,
  owned,
  pareto,
  summarize,
  touching,
  weeklyFlow,
} from '../lib/metrics'
import type { Config, Defect } from '../lib/types'

const cfg: Config = {
  projectKey: 'BK',
  issueTypes: ['Bug', 'Defect', 'Improvement'],
  pilotSprintIds: [2],
  qaBucketEpic: 'BK-183',
  staleDays: 14,
  fields: { rootCause: 'cf_rc', sprint: 'cf_sp', qaAssignee: 'cf_qa', severity: 'cf_sev' },
  statusClasses: { open: ['Open', 'Ready For QA'], closed: ['Closed'], discarded: ['Duplicated', 'REJECTED'] },
  retestStatuses: ['Ready For QA'],
  storyLinkTypes: ['Defect', 'Problem/Incident', 'Relates'],
  storyIssueTypes: ['Story', 'Tech Story'],
  highPriorities: ['High', 'Highest'],
}

const now = new Date('2026-11-27T12:00:00Z')

let counter = 0
function defect(over: Partial<Defect> = {}): Defect {
  counter++
  return {
    key: `BK-${counter}`,
    summary: 'x',
    type: 'Defect',
    status: 'Open',
    statusClass: 'open',
    retest: false,
    priority: 'Medium',
    severity: 'Menor',
    rootCause: null,
    components: ['Bunkai Auth'],
    parentKey: 'BK-183',
    story: { key: 'BK-10', summary: 'Login story' },
    linkCount: 1,
    assignee: 'Ana',
    qaAssignee: 'Luis',
    sprints: [{ id: 2, name: 'S2', state: 'active', startDate: '2026-10-01T00:00:00Z' }],
    originSprintId: 2,
    carriedOver: false,
    created: '2026-11-20',
    updated: '2026-11-25',
    resolved: null,
    ...over,
  }
}

describe('normalize', () => {
  test('cleanOption trims and nulls empties', () => {
    expect(cleanOption('Configuration Error ')).toBe('Configuration Error')
    expect(cleanOption('  ')).toBeNull()
    expect(cleanOption(undefined)).toBeNull()
  })

  test('status class from config, then from the Jira category', () => {
    expect(statusClassOf('Ready For QA', 'indeterminate', cfg)).toBe('open')
    expect(statusClassOf('Duplicated', 'done', cfg)).toBe('discarded')
    expect(statusClassOf('Shipped', 'done', cfg)).toBe('closed')
    expect(statusClassOf('Mystery', undefined, cfg)).toBe('open')
  })

  test('origin sprint is the earliest by start date', () => {
    const origin = originSprint([
      { id: 9, name: 'late', state: 'active', startDate: '2026-11-01T00:00:00Z' },
      { id: 4, name: 'early', state: 'closed', startDate: '2026-08-01T00:00:00Z' },
    ])
    expect(origin).toBe(4)
    expect(originSprint([])).toBeNull()
  })

  test('story link prefers the configured link type order', () => {
    const links = [
      { type: { name: 'Relates' }, outwardIssue: { key: 'BK-1', fields: { summary: 'a', issuetype: { name: 'Story' } } } },
      { type: { name: 'Defect' }, inwardIssue: { key: 'BK-2', fields: { summary: 'b', issuetype: { name: 'Story' } } } },
      { type: { name: 'Defect' }, outwardIssue: { key: 'BK-3', fields: { summary: 'c', issuetype: { name: 'Test' } } } },
    ]
    expect(pickStory(links, cfg)?.key).toBe('BK-2')
    expect(pickStory([], cfg)).toBeNull()
  })

  test('normalizeIssue maps a raw Jira issue', () => {
    const raw = {
      key: 'BK-7',
      fields: {
        summary: 'Broken thing',
        issuetype: { name: 'Bug' },
        status: { name: 'Closed', statusCategory: { key: 'done' } },
        priority: { name: 'High' },
        components: [{ name: 'Bunkai Runs' }],
        parent: { key: 'BK-183' },
        issuelinks: [],
        assignee: { displayName: 'Ana' },
        created: '2026-11-01T10:00:00.000+0000',
        updated: '2026-11-02T10:00:00.000+0000',
        resolutiondate: '2026-11-02T10:00:00.000+0000',
        cf_rc: { value: 'Code Error ' },
        cf_sp: [{ id: 5, name: 'S5', state: 'closed', startDate: '2026-10-01T00:00:00Z' }],
      },
    }
    const d = normalizeIssue(raw, cfg)
    expect(d.rootCause).toBe('Code Error')
    expect(d.statusClass).toBe('closed')
    expect(d.originSprintId).toBe(5)
    expect(d.carriedOver).toBe(false)
    expect(d.created).toBe('2026-11-01')
    expect(d.story).toBeNull()
  })
})

describe('metrics', () => {
  test('median', () => {
    expect(median([])).toBeNull()
    expect(median([3, 1, 2])).toBe(2)
    expect(median([1, 2, 3, 4])).toBe(2.5)
  })

  test('root cause is required only for closed defects', () => {
    const open = defect({ rootCause: null })
    const closed = defect({ statusClass: 'closed', status: 'Closed', rootCause: null })
    const discarded = defect({ statusClass: 'discarded', status: 'Duplicated', rootCause: null })
    expect(missingFields(open, cfg)).not.toContain('rootCause')
    expect(missingFields(closed, cfg)).toContain('rootCause')
    expect(missingFields(discarded, cfg)).not.toContain('rootCause')
  })

  test('missing fields cover component, severity, parent, story and assignee', () => {
    const bare = defect({ components: [], severity: null, parentKey: 'BK-7', story: null, assignee: null })
    expect(missingFields(bare, cfg).sort()).toEqual(['assignee', 'component', 'parent', 'severity', 'story'])
  })

  test('stale means open and idle past the threshold', () => {
    expect(isStale(defect({ updated: '2026-11-01' }), cfg, now)).toBe(true)
    expect(isStale(defect({ updated: '2026-11-25' }), cfg, now)).toBe(false)
    expect(isStale(defect({ updated: '2026-10-01', statusClass: 'closed', status: 'Closed' }), cfg, now)).toBe(false)
  })

  test('touching counts carried defects, owned counts them once at their origin', () => {
    const own = defect()
    const carried = defect({
      sprints: [
        { id: 1, name: 'S1', state: 'closed', startDate: '2026-09-01T00:00:00Z' },
        { id: 2, name: 'S2', state: 'active', startDate: '2026-10-01T00:00:00Z' },
      ],
      originSprintId: 1,
      carriedOver: true,
    })
    const rows = [own, carried]
    expect(touching(rows, [2]).length).toBe(2)
    expect(owned(rows, [2]).length).toBe(1)
    expect(owned(rows, [1]).length).toBe(1)
    expect(summarize(touching(rows, [2]), cfg, now, [2]).carriedIn).toBe(1)
  })

  test('summarize counts classes, retest queue and distributions', () => {
    const rows = [
      defect({ priority: 'High' }),
      defect({ status: 'Ready For QA', retest: true, rootCause: 'Code Error' }),
      defect({ statusClass: 'closed', status: 'Closed', rootCause: 'Code Error', components: ['Bunkai Runs'] }),
      defect({ statusClass: 'discarded', status: 'Duplicated' }),
    ]
    const sum = summarize(rows, cfg, now)
    expect(sum.total).toBe(4)
    expect(sum.open).toBe(2)
    expect(sum.closed).toBe(1)
    expect(sum.discarded).toBe(1)
    expect(sum.retestQueue).toBe(1)
    expect(sum.highPriorityOpen).toBe(1)
    expect(sum.byRootCause.find(c => c.name === 'Code Error')?.count).toBe(2)
    expect(sum.byRootCause.find(c => c.name === '(none)')?.count).toBe(2)
    expect(countBy(rows, 'component')[0]).toEqual({ name: 'Bunkai Auth', count: 3 })
  })

  test('groupByStory puts defects without a story first and ranks by incomplete count', () => {
    const rows = [
      defect({ story: null }),
      defect({ story: { key: 'BK-20', summary: 'B' } }),
      defect({ story: { key: 'BK-10', summary: 'A' }, components: [] }),
      defect({ story: { key: 'BK-10', summary: 'A' }, components: [] }),
    ]
    const groups = groupByStory(rows, cfg)
    expect(groups[0]!.storyKey).toBeNull()
    expect(groups[1]!.storyKey).toBe('BK-10')
    expect(groups[1]!.incompleteCount).toBe(2)
    expect(groups[2]!.incompleteCount).toBe(0)
  })

  test('compareGroups attributes defects to their origin sprint and reports the delta', () => {
    const a = [
      defect({ originSprintId: 1, rootCause: 'Code Error' }),
      defect({ originSprintId: 1, rootCause: 'Code Error' }),
      defect({ originSprintId: 1, rootCause: 'Requirement Error' }),
      defect({ originSprintId: 1, rootCause: 'Code Error' }),
    ]
    const b = [
      defect({ originSprintId: 2, rootCause: 'Code Error' }),
      defect({ originSprintId: 2, rootCause: 'Requirement Error' }),
    ]
    const cmp = compareGroups([...a, ...b], [1], [2], 'rootCause', cfg, now)
    expect(cmp.a.total).toBe(4)
    expect(cmp.b.total).toBe(2)
    const code = cmp.rows.find(r => r.value === 'Code Error')!
    expect(code.pctA).toBe(75)
    expect(code.pctB).toBe(50)
    expect(code.deltaPct).toBe(-25)
  })

  test('compareGroups with an empty group does not divide by zero', () => {
    const cmp = compareGroups([defect({ originSprintId: 1 })], [1], [99], 'type', cfg, now)
    expect(cmp.b.total).toBe(0)
    expect(cmp.b.openPct).toBeNull()
    expect(cmp.b.perSprint).toBe(0)
  })
})

describe('trend and cross views', () => {
  test('filterTypes keeps only the chosen issue types', () => {
    const rows = [defect({ type: 'Bug' }), defect({ type: 'Improvement' }), defect({ type: 'Defect' })]
    expect(filterTypes(rows, new Set(['Bug', 'Defect'])).length).toBe(2)
  })

  test('closedOn is empty for open defects and falls back to the update date', () => {
    expect(closedOn(defect())).toBeNull()
    expect(closedOn(defect({ statusClass: 'closed', status: 'Closed', resolved: '2026-11-10' }))).toBe('2026-11-10')
    expect(closedOn(defect({ statusClass: 'discarded', status: 'REJECTED', resolved: null, updated: '2026-11-12' }))).toBe('2026-11-12')
  })

  test('mondayOf returns the Monday of the week', () => {
    expect(mondayOf('2026-11-27')).toBe('2026-11-23')
    expect(mondayOf('2026-11-23')).toBe('2026-11-23')
    expect(mondayOf('2026-11-29')).toBe('2026-11-23')
  })

  test('weeklyFlow counts created, closed and the backlog at the end of each week', () => {
    const rows = [
      defect({ created: '2026-11-02', statusClass: 'closed', status: 'Closed', resolved: '2026-11-11' }),
      defect({ created: '2026-11-03' }),
      defect({ created: '2026-11-10' }),
    ]
    const weeks = weeklyFlow(rows, new Date('2026-11-17T12:00:00Z'))
    expect(weeks.map(w => w.start)).toEqual(['2026-11-02', '2026-11-09', '2026-11-16'])
    expect(weeks.map(w => w.created)).toEqual([2, 1, 0])
    expect(weeks.map(w => w.closed)).toEqual([0, 1, 0])
    expect(weeks.map(w => w.backlog)).toEqual([2, 2, 2])
    expect(weeklyFlow([], now)).toEqual([])
  })

  test('pareto accumulates over the listed items', () => {
    const items = pareto([{ name: 'a', count: 6 }, { name: 'b', count: 3 }, { name: 'c', count: 1 }])
    expect(items.map(i => i.cumPct)).toEqual([60, 90, 100])
    expect(items[0]!.pct).toBe(60)
  })

  test('crossTab puts no-data last and counts each pair', () => {
    const rows = [
      defect({ components: ['Auth'], rootCause: 'Code Error' }),
      defect({ components: ['Auth'], rootCause: 'Code Error' }),
      defect({ components: ['Auth'], rootCause: null }),
      defect({ components: ['Runs'], rootCause: 'Requirement Error' }),
    ]
    const ct = crossTab(rows, 'component', 'rootCause')
    expect(ct.cols).toEqual(['Code Error', 'Requirement Error', '(none)'])
    expect(ct.rows[0]).toEqual({ name: 'Auth', total: 3, cells: [2, 0, 1] })
    expect(ct.rows[1]).toEqual({ name: 'Runs', total: 1, cells: [0, 1, 0] })
    expect(ct.max).toBe(2)
  })

  test('crossTab lists the rows without data last', () => {
    const rows = [
      defect({ components: [], rootCause: 'Code Error' }),
      defect({ components: [], rootCause: 'Code Error' }),
      defect({ components: ['Auth'], rootCause: 'Code Error' }),
    ]
    expect(crossTab(rows, 'component', 'rootCause').rows.map(r => r.name)).toEqual(['Auth', '(none)'])
  })
})
