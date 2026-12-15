import type { Config, Defect } from './types'

export type MissingField = 'rootCause' | 'component' | 'severity' | 'parent' | 'story' | 'assignee'
export type Dimension = 'component' | 'rootCause' | 'severity' | 'priority' | 'type' | 'status'

export const NONE = '(none)'

export interface Counted {
  name: string
  count: number
}

export interface Completeness {
  field: MissingField
  applicable: number
  filled: number
}

export interface Summary {
  total: number
  open: number
  closed: number
  discarded: number
  retestQueue: number
  carriedIn: number
  ownedHere: number
  highPriorityOpen: number
  staleOpen: number
  medianOpenAge: number | null
  byType: Counted[]
  byPriority: Counted[]
  byComponent: Counted[]
  byRootCause: Counted[]
  bySeverity: Counted[]
  completeness: Completeness[]
}

export interface StoryGroup {
  storyKey: string | null
  storySummary: string
  defects: Array<{ defect: Defect, missing: MissingField[] }>
  incompleteCount: number
}

export interface GroupMetrics {
  sprintCount: number
  total: number
  perSprint: number
  openPct: number | null
  closedWithRootCausePct: number | null
  medianOpenAge: number | null
  carriedOnPct: number | null
  highPct: number | null
}

export interface DimensionRow {
  value: string
  countA: number
  pctA: number
  countB: number
  pctB: number
  deltaPct: number
}

export interface Comparison {
  a: GroupMetrics
  b: GroupMetrics
  dimension: Dimension
  rows: DimensionRow[]
}

export function touching(rows: Defect[], sprintIds: number[]): Defect[] {
  const ids = new Set(sprintIds)
  return rows.filter(d => d.sprints.some(s => ids.has(s.id)))
}

export function owned(rows: Defect[], sprintIds: number[]): Defect[] {
  const ids = new Set(sprintIds)
  return rows.filter(d => d.originSprintId !== null && ids.has(d.originSprintId))
}

export function requiredFields(d: Defect): MissingField[] {
  const fields: MissingField[] = ['component', 'severity', 'parent', 'story', 'assignee']
  if (d.statusClass === 'closed') fields.unshift('rootCause')
  return fields
}

export function isMissing(d: Defect, field: MissingField, cfg: Config): boolean {
  switch (field) {
    case 'rootCause': return d.rootCause === null
    case 'component': return d.components.length === 0
    case 'severity': return d.severity === null
    case 'parent': return d.parentKey !== cfg.qaBucketEpic
    case 'story': return d.story === null
    case 'assignee': return d.assignee === null
  }
}

export function missingFields(d: Defect, cfg: Config): MissingField[] {
  return requiredFields(d).filter(f => isMissing(d, f, cfg))
}

export function dayDiff(fromIso: string, now: Date): number {
  const from = Date.parse(`${fromIso}T00:00:00Z`)
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return Math.max(0, Math.round((today - from) / 86_400_000))
}

export function ageDays(d: Defect, now: Date): number | null {
  return d.statusClass === 'open' ? dayDiff(d.created, now) : null
}

export function idleDays(d: Defect, now: Date): number {
  return dayDiff(d.updated, now)
}

export function isStale(d: Defect, cfg: Config, now: Date): boolean {
  return d.statusClass === 'open' && idleDays(d, now) >= cfg.staleDays
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1]! + sorted[mid]!) / 2 : sorted[mid]!
}

export function pct(part: number, whole: number): number | null {
  return whole === 0 ? null : Math.round((1000 * part) / whole) / 10
}

export function valuesOf(d: Defect, dim: Dimension): string[] {
  switch (dim) {
    case 'component': return d.components.length === 0 ? [NONE] : d.components
    case 'rootCause': return [d.rootCause ?? NONE]
    case 'severity': return [d.severity ?? NONE]
    case 'priority': return [d.priority]
    case 'type': return [d.type]
    case 'status': return [d.status]
  }
}

export function countBy(rows: Defect[], dim: Dimension): Counted[] {
  const tally = new Map<string, number>()
  for (const d of rows) {
    for (const v of valuesOf(d, dim)) tally.set(v, (tally.get(v) ?? 0) + 1)
  }
  return [...tally.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((x, y) => y.count - x.count || x.name.localeCompare(y.name))
}

export function completeness(rows: Defect[], cfg: Config): Completeness[] {
  const all: MissingField[] = ['rootCause', 'component', 'severity', 'parent', 'story', 'assignee']
  return all.map((field) => {
    const applicable = rows.filter(d => requiredFields(d).includes(field))
    return {
      field,
      applicable: applicable.length,
      filled: applicable.filter(d => !isMissing(d, field, cfg)).length,
    }
  })
}

export function summarize(rows: Defect[], cfg: Config, now: Date, scopeIds?: number[]): Summary {
  const open = rows.filter(d => d.statusClass === 'open')
  const ids = new Set(scopeIds ?? [])
  const carriedIn = scopeIds ? rows.filter(d => d.originSprintId === null || !ids.has(d.originSprintId)).length : 0
  return {
    total: rows.length,
    open: open.length,
    closed: rows.filter(d => d.statusClass === 'closed').length,
    discarded: rows.filter(d => d.statusClass === 'discarded').length,
    retestQueue: rows.filter(d => d.retest).length,
    carriedIn,
    ownedHere: scopeIds ? rows.length - carriedIn : rows.length,
    highPriorityOpen: open.filter(d => cfg.highPriorities.includes(d.priority)).length,
    staleOpen: open.filter(d => isStale(d, cfg, now)).length,
    medianOpenAge: median(open.map(d => ageDays(d, now)!)),
    byType: countBy(rows, 'type'),
    byPriority: countBy(rows, 'priority'),
    byComponent: countBy(rows, 'component'),
    byRootCause: countBy(rows, 'rootCause'),
    bySeverity: countBy(rows, 'severity'),
    completeness: completeness(rows, cfg),
  }
}

export function groupByStory(rows: Defect[], cfg: Config): StoryGroup[] {
  const groups = new Map<string, StoryGroup>()
  for (const d of rows) {
    const key = d.story?.key ?? ''
    let g = groups.get(key)
    if (!g) {
      g = { storyKey: d.story?.key ?? null, storySummary: d.story?.summary ?? '', defects: [], incompleteCount: 0 }
      groups.set(key, g)
    }
    const missing = missingFields(d, cfg)
    g.defects.push({ defect: d, missing })
    if (missing.length > 0) g.incompleteCount++
  }
  return [...groups.values()].sort((x, y) => {
    if (x.storyKey === null) return -1
    if (y.storyKey === null) return 1
    return y.incompleteCount - x.incompleteCount || y.defects.length - x.defects.length
  })
}

export function groupMetrics(rows: Defect[], sprintCount: number, cfg: Config, now: Date): GroupMetrics {
  const open = rows.filter(d => d.statusClass === 'open')
  const closed = rows.filter(d => d.statusClass === 'closed')
  return {
    sprintCount,
    total: rows.length,
    perSprint: sprintCount === 0 ? 0 : Math.round((10 * rows.length) / sprintCount) / 10,
    openPct: pct(open.length, rows.length),
    closedWithRootCausePct: pct(closed.filter(d => d.rootCause !== null).length, closed.length),
    medianOpenAge: median(open.map(d => ageDays(d, now)!)),
    carriedOnPct: pct(rows.filter(d => d.carriedOver).length, rows.length),
    highPct: pct(rows.filter(d => cfg.highPriorities.includes(d.priority)).length, rows.length),
  }
}

export function compareGroups(
  all: Defect[],
  idsA: number[],
  idsB: number[],
  dimension: Dimension,
  cfg: Config,
  now: Date,
): Comparison {
  const rowsA = owned(all, idsA)
  const rowsB = owned(all, idsB)
  const countsA = new Map(countBy(rowsA, dimension).map(c => [c.name, c.count]))
  const countsB = new Map(countBy(rowsB, dimension).map(c => [c.name, c.count]))
  const values = new Set([...countsA.keys(), ...countsB.keys()])
  const rows: DimensionRow[] = [...values].map((value) => {
    const countA = countsA.get(value) ?? 0
    const countB = countsB.get(value) ?? 0
    const pctA = pct(countA, rowsA.length) ?? 0
    const pctB = pct(countB, rowsB.length) ?? 0
    return { value, countA, pctA, countB, pctB, deltaPct: Math.round((pctB - pctA) * 10) / 10 }
  })
  rows.sort((x, y) => Math.max(y.pctA, y.pctB) - Math.max(x.pctA, x.pctB) || x.value.localeCompare(y.value))
  return {
    a: groupMetrics(rowsA, idsA.length, cfg, now),
    b: groupMetrics(rowsB, idsB.length, cfg, now),
    dimension,
    rows,
  }
}

export interface FlowWeek {
  start: string
  created: number
  closed: number
  backlog: number
}

export interface ParetoItem {
  name: string
  count: number
  pct: number
  cumPct: number
}

export interface CrossTab {
  cols: string[]
  rows: Array<{ name: string, total: number, cells: number[] }>
  max: number
}

export function filterTypes(rows: Defect[], types: Set<string>): Defect[] {
  return rows.filter(d => types.has(d.type))
}

export function closedOn(d: Defect): string | null {
  return d.statusClass === 'open' ? null : (d.resolved ?? d.updated)
}

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function mondayOf(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`)
  return addDays(iso, -((d.getUTCDay() + 6) % 7))
}

export function weeklyFlow(rows: Defect[], now: Date): FlowWeek[] {
  if (rows.length === 0) return []
  const first = mondayOf(rows.reduce((min, d) => (d.created < min ? d.created : min), rows[0]!.created))
  const last = mondayOf(now.toISOString().slice(0, 10))
  const weeks: FlowWeek[] = []
  for (let start = first; start <= last; start = addDays(start, 7)) {
    const end = addDays(start, 6)
    weeks.push({
      start,
      created: rows.filter(d => d.created >= start && d.created <= end).length,
      closed: rows.filter((d) => {
        const c = closedOn(d)
        return c !== null && c >= start && c <= end
      }).length,
      backlog: rows.filter((d) => {
        const c = closedOn(d)
        return d.created <= end && (c === null || c > end)
      }).length,
    })
  }
  return weeks
}

export function pareto(items: Counted[]): ParetoItem[] {
  const whole = items.reduce((n, i) => n + i.count, 0)
  let running = 0
  return items.map((i) => {
    running += i.count
    return {
      name: i.name,
      count: i.count,
      pct: pct(i.count, whole) ?? 0,
      cumPct: pct(running, whole) ?? 0,
    }
  })
}

export function crossTab(rows: Defect[], rowDim: Dimension, colDim: Dimension, rowLimit = 12): CrossTab {
  const colCounts = countBy(rows, colDim)
  const cols = [
    ...colCounts.filter(c => c.name !== NONE).map(c => c.name),
    ...(colCounts.some(c => c.name === NONE) ? [NONE] : []),
  ]
  const allRows = countBy(rows, rowDim)
  const rowCounts = [...allRows.filter(c => c.name !== NONE), ...allRows.filter(c => c.name === NONE)].slice(0, rowLimit)
  const cell = new Map<string, number>()
  for (const d of rows) {
    for (const r of valuesOf(d, rowDim)) {
      for (const c of valuesOf(d, colDim)) {
        const key = JSON.stringify([r, c])
        cell.set(key, (cell.get(key) ?? 0) + 1)
      }
    }
  }
  const out = rowCounts.map(rc => ({
    name: rc.name,
    total: rc.count,
    cells: cols.map(c => cell.get(JSON.stringify([rc.name, c])) ?? 0),
  }))
  return { cols, rows: out, max: Math.max(1, ...out.flatMap(r => r.cells)) }
}
