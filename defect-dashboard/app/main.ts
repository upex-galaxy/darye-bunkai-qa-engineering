import {
  ageDays,
  compareGroups,
  countBy,
  crossTab,
  filterTypes,
  groupByStory,
  idleDays,
  isMissing,
  isStale,
  missingFields,
  owned,
  pareto,
  pct,
  requiredFields,
  summarize,
  touching,
  valuesOf,
  weeklyFlow,
  type Counted,
  type Dimension,
  type MissingField,
  type StoryGroup,
} from '../lib/metrics'
import type { Config, Defect, SprintRef } from '../lib/types'
import type { Snapshot } from '../lib/snapshot'
import { makeT, type Lang } from './i18n'

interface AppData {
  fetchedAt: string
  share: boolean
  host: string | null
  cfg: Config
  defects: Defect[]
  snapshots: Snapshot[]
}

type Tab = 'summary' | 'complete' | 'where' | 'age' | 'compare' | 'trend'
type TileId = 'total' | 'open' | 'closed' | 'discarded' | 'retest' | 'carried' | 'stale'
type Drill =
  | { kind: 'dim', dim: Dimension, value: string }
  | { kind: 'missing', field: MissingField }
  | { kind: 'tile', tile: TileId }
  | { kind: 'cmp', dim: Dimension, value: string }
  | { kind: 'cross', rowDim: Dimension, rowValue: string, colDim: Dimension, colValue: string }

const DIM_KEYS: Record<Dimension, string> = {
  rootCause: 'dimRootCause',
  component: 'dimComponent',
  severity: 'dimSeverity',
  priority: 'dimPriority',
  type: 'dimType',
  status: 'dimStatus',
}

const data: AppData = JSON.parse(document.getElementById('data')!.textContent!)
const now = new Date(data.fetchedAt)
const app = document.getElementById('app')!

const sprintMap = new Map<number, SprintRef>()
for (const d of data.defects) for (const s of d.sprints) sprintMap.set(s.id, s)
const startTime = (s: SprintRef) => (s.startDate ? Date.parse(s.startDate) : Number.POSITIVE_INFINITY)
const sprints = [...sprintMap.values()].sort((a, b) => startTime(a) - startTime(b))
function sprintLabel(s: SprintRef): string {
  const custom = data.cfg.sprintLabels?.[String(s.id)]
  if (custom) return custom
  const number = s.name.match(/\((\d+)\)/)
  return number ? `Sprint ${number[1]}` : s.name.replace(/^Bunkai\s*/, '')
}

function sprintDates(s: SprintRef): string {
  const fmt = (iso: string | null | undefined) =>
    iso ? new Date(iso).toLocaleDateString(state.lang, { day: 'numeric', month: 'short', timeZone: 'UTC' }) : ''
  const from = fmt(s.startDate)
  const to = fmt(s.endDate)
  const range = from && to ? `${from} – ${to}` : from
  return s.state === 'active' ? `${range} · ${t('sprintActive')}` : range
}

const pilot = data.cfg.pilotSprintIds.filter(id => sprintMap.has(id))
const defaultScope = pilot.length > 0 ? pilot : sprints.slice(-1).map(s => s.id)
const pilotIndex = sprints.findIndex(s => s.id === defaultScope[0])
const defaultA = pilotIndex > 0 ? [sprints[pilotIndex - 1]!.id] : []

const allTypes = [...new Set(data.defects.map(d => d.type))].sort()
const defaultTypes = allTypes.filter(x => x !== 'Improvement')

const persons = data.share
  ? []
  : [...new Set(data.defects.flatMap(d => [d.assignee, d.qaAssignee]).filter((x): x is string => !!x))].sort()

const state = {
  lang: 'es' as Lang,
  tab: 'summary' as Tab,
  scope: new Set<number>(defaultScope),
  types: new Set<string>(defaultTypes.length > 0 ? defaultTypes : allTypes),
  person: '',
  onlyIncomplete: true,
  cmpA: new Set<number>(defaultA),
  cmpB: new Set<number>(defaultScope),
  dim: 'rootCause' as Dimension,
  toast: '',
  drill: null as Drill | null,
  scrollToDetail: false,
}

let t = makeT(state.lang)
let visibleGroups: StoryGroup[] = []

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[c]!)

function link(key: string): string {
  if (!data.host) return `<span class="key">${esc(key)}</span>`
  return `<a class="key" href="${esc(data.host)}/browse/${esc(key)}" target="_blank" rel="noopener">${esc(key)}</a>`
}

const fieldLabel = (f: MissingField) =>
  t({
    rootCause: 'fieldRootCause',
    component: 'fieldComponent',
    severity: 'fieldSeverity',
    parent: 'fieldParent',
    story: 'fieldStory',
    assignee: 'fieldAssignee',
  }[f])

const valueLabel = (name: string) => (name === '(none)' ? t('none') : name)
const num = (n: number | null, suffix = '') => (n === null ? '—' : `${n}${suffix}`)

function typedAll(): Defect[] {
  return filterTypes(data.defects, state.types)
}

function scopeRows(): Defect[] {
  let rows = touching(typedAll(), [...state.scope])
  if (state.person) rows = rows.filter(d => d.assignee === state.person || d.qaAssignee === state.person)
  return rows
}

function drillAttrs(dr: Drill): string {
  const parts = [`data-action="drill"`, `data-kind="${dr.kind}"`]
  if (dr.kind === 'dim' || dr.kind === 'cmp') parts.push(`data-dim="${dr.dim}"`, `data-value="${esc(dr.value)}"`)
  if (dr.kind === 'cross') {
    parts.push(`data-row-dim="${dr.rowDim}"`, `data-row-value="${esc(dr.rowValue)}"`, `data-col-dim="${dr.colDim}"`, `data-col-value="${esc(dr.colValue)}"`)
  }
  if (dr.kind === 'missing') parts.push(`data-field="${dr.field}"`)
  if (dr.kind === 'tile') parts.push(`data-tile="${dr.tile}"`)
  return parts.join(' ')
}

function bar(label: string, count: number, whole: number, numText?: string, tone = '', drill?: Drill): string {
  const p = whole ? Math.round((1000 * count) / whole) / 10 : 0
  const inner = `<span class="bar-label">${esc(label)}</span><span class="bar-track"><span class="bar-fill ${tone}" style="width:${p}%"></span></span><span class="bar-num">${esc(numText ?? `${count} · ${p}%`)}</span>`
  return drill
    ? `<button class="bar bar-btn" title="${esc(t('seeDetail'))}" ${drillAttrs(drill)}>${inner}</button>`
    : `<div class="bar">${inner}</div>`
}

function bars(items: Counted[], whole: number, dim?: Dimension): string {
  return items
    .map(i => bar(valueLabel(i.name), i.count, whole, undefined, '', dim ? { kind: 'dim', dim, value: i.name } : undefined))
    .join('')
}

function tile(label: string, value: number | string, id: TileId, tone = ''): string {
  return `<button class="tile ${tone}" title="${esc(t('seeDetail'))}" ${drillAttrs({ kind: 'tile', tile: id })}><span class="tile-value">${esc(value)}</span><span class="tile-label">${esc(label)}</span></button>`
}

function sprintPicker(action: string, selected: Set<number>): string {
  return sprints
    .map(s => `<label class="chip-check" title="${esc(s.name)}"><input type="checkbox" data-action="${action}" data-id="${s.id}" ${selected.has(s.id) ? 'checked' : ''}><span>${esc(sprintLabel(s))}<small>${esc(sprintDates(s))}</small></span></label>`)
    .join('')
}

function summaryView(rows: Defect[]): string {
  const sum = summarize(rows, data.cfg, now, [...state.scope])
  const known = rows.filter(d => d.rootCause !== null).length
  const topRoot = sum.byRootCause.find(c => c.name !== '(none)')
  const topComp = sum.byComponent.find(c => c.name !== '(none)')
  const weakest = [...sum.completeness].filter(c => c.applicable > 0).sort((a, b) => a.filled / a.applicable - b.filled / b.applicable)[0]
  const insights: string[] = []
  if (topRoot) insights.push(t('insightRoot', { name: topRoot.name, count: topRoot.count, known, pct: pct(topRoot.count, known) ?? 0 }))
  else insights.push(t('insightRootNone'))
  if (topComp) insights.push(t('insightComp', { name: topComp.name, count: topComp.count, total: rows.length, pct: pct(topComp.count, rows.length) ?? 0 }))
  if (weakest) insights.push(t('insightWeak', { field: fieldLabel(weakest.field), filled: weakest.filled, applicable: weakest.applicable, pct: pct(weakest.filled, weakest.applicable) ?? 0 }))
  if (sum.retestQueue > 0) insights.push(t('insightRetest', { count: sum.retestQueue }))
  const completenessBars = sum.completeness
    .map((c) => {
      const p = pct(c.filled, c.applicable) ?? 100
      const lacking = c.applicable - c.filled
      const numText = `${c.filled}/${c.applicable} · ${p}%${lacking > 0 ? ` · ${t('missingCount', { count: lacking })}` : ''}`
      return bar(fieldLabel(c.field), c.filled, c.applicable, numText, p < 70 ? 'warn' : '', { kind: 'missing', field: c.field })
    })
    .join('')
  return `
    <div class="tiles">
      ${tile(t('total'), sum.total, 'total')}
      ${tile(t('open'), sum.open, 'open')}
      ${tile(t('closed'), sum.closed, 'closed')}
      ${tile(t('discarded'), sum.discarded, 'discarded')}
      ${tile(t('retest'), sum.retestQueue, 'retest', sum.retestQueue > 0 ? 'attn' : '')}
      ${tile(t('carriedIn'), sum.carriedIn, 'carried')}
      ${tile(t('stale'), sum.staleOpen, 'stale', sum.staleOpen > 0 ? 'attn' : '')}
    </div>
    <p class="muted">${esc(t('clickHint'))}</p>
    <p class="muted">${esc(t('ownedHere', { owned: sum.ownedHere, carried: sum.carriedIn }))}</p>
    <section class="card"><h2>${esc(t('insights'))}</h2><ul class="insights">${insights.map(i => `<li>${esc(i)}</li>`).join('')}</ul></section>
    <section class="card"><h2>${esc(t('completeness'))}</h2><p class="muted">${esc(t('completenessHint'))}</p>${completenessBars}</section>
    <div class="grid2">
      <section class="card"><h2>${esc(t('byRootCause'))}</h2>${bars(sum.byRootCause, rows.length, 'rootCause')}</section>
      <section class="card"><h2>${esc(t('byComponent'))}</h2>${bars(sum.byComponent.slice(0, 8), rows.length, 'component')}${sum.byComponent.length > 8 ? `<p class="muted">${esc(t('topOnly', { shown: 8, total: sum.byComponent.length }))}</p>` : ''}</section>
    </div>
    <div class="grid3">
      <section class="card"><h2>${esc(t('distStatus'))}</h2>${bars(countBy(rows, 'status'), rows.length, 'status')}</section>
      <section class="card"><h2>${esc(t('distPriority'))}</h2>${bars(sum.byPriority, rows.length, 'priority')}</section>
      <section class="card"><h2>${esc(t('distType'))}</h2>${bars(sum.byType, rows.length, 'type')}</section>
    </div>`
}

function completeView(rows: Defect[]): string {
  const groups = groupByStory(rows, data.cfg)
  const incomplete = groups.reduce((n, g) => n + g.incompleteCount, 0)
  visibleGroups = groups.filter(g => !state.onlyIncomplete || g.incompleteCount > 0)
  const body = visibleGroups.length === 0
    ? `<p class="muted">${esc(t('allComplete'))}</p>`
    : visibleGroups.map((g, idx) => {
        const shown = g.defects.filter(x => !state.onlyIncomplete || x.missing.length > 0)
        const title = g.storyKey
          ? `${link(g.storyKey)} <span class="gtitle">${esc(g.storySummary)}</span>`
          : `<span class="gtitle orphan">${esc(t('noStory'))}</span>`
        const rowsHtml = shown.map(({ defect, missing }) => `
          <div class="drow">
            <div class="dmain">${link(defect.key)} <span class="badge st-${defect.statusClass}">${esc(defect.status)}</span> <span class="dtitle">${esc(defect.summary)}</span></div>
            <div class="dmeta">
              ${missing.length ? `<span class="muted">${esc(t('missing'))}:</span> ${missing.map(m => `<span class="chip warn">${esc(fieldLabel(m))}</span>`).join('')}` : ''}
              ${!data.share && defect.assignee ? `<span class="who">${esc(defect.assignee)}</span>` : ''}
            </div>
          </div>`).join('')
        return `<section class="card">
          <div class="ghead"><div>${title}<div class="muted">${esc(t('storyCounts', { total: g.defects.length, incomplete: g.incompleteCount }))}</div></div>
          ${g.incompleteCount > 0 ? `<button class="btn" data-action="copy" data-id="${idx}">${esc(t('copyMessage'))}</button>` : ''}</div>
          ${rowsHtml}</section>`
      }).join('')
  return `
    <div class="toolbar">
      <label class="check"><input type="checkbox" data-action="incomplete" ${state.onlyIncomplete ? 'checked' : ''}> ${esc(t('onlyIncomplete'))}</label>
      <span class="muted">${esc(t('incompleteSummary', { count: incomplete, total: rows.length }))}</span>
    </div>${body}`
}

function messageFor(g: StoryGroup): string {
  const pending = g.defects.filter(x => x.missing.length > 0)
  const owners = [...new Set(pending.map(x => x.defect.assignee).filter((x): x is string => !!x))]
  const who = !data.share && owners.length === 1 ? ` ${owners[0]}` : ''
  const head = g.storyKey
    ? t('msgIntro', { who, story: `${g.storyKey} (${g.storySummary})` })
    : t('msgIntroOrphan', { who })
  const items = pending.map(x => t('msgItem', { key: x.defect.key, fields: x.missing.map(fieldLabel).join(', ') }))
  return [head, ...items, t('msgOutro')].join('\n')
}

function paretoBars(items: Counted[], dim: Dimension, limit: number): string {
  const real = items.filter(i => i.name !== '(none)')
  const none = items.find(i => i.name === '(none)')
  const list = pareto(real)
  const whole = real.reduce((n, i) => n + i.count, 0)
  const shown = list
    .slice(0, limit)
    .map(i => bar(valueLabel(i.name), i.count, whole, `${i.count} · ${i.pct}% · ${t('cum')} ${i.cumPct}%`, '', { kind: 'dim', dim, value: i.name }))
    .join('')
  const rest = list.length > limit ? `<p class="muted">${esc(t('shownOf', { shown: limit, total: list.length }))}</p>` : ''
  const noneBar = none
    ? bar(valueLabel('(none)'), none.count, Math.max(whole, none.count), `${none.count}`, 'warn', { kind: 'dim', dim, value: '(none)' })
    : ''
  return `${shown}${rest}${noneBar}`
}

function heatmap(rows: Defect[]): string {
  const ct = crossTab(rows, 'component', 'rootCause', 12)
  if (ct.rows.length === 0) return `<p class="muted">${esc(t('noRows'))}</p>`
  const head = ct.cols.map(c => `<th class="r">${esc(valueLabel(c))}</th>`).join('')
  const body = ct.rows.map((r) => {
    const cells = r.cells.map((n, i) => {
      if (n === 0) return `<td class="hm zero">·</td>`
      const col = ct.cols[i]!
      const drill: Drill = { kind: 'cross', rowDim: 'component', rowValue: r.name, colDim: 'rootCause', colValue: col }
      return `<td class="hm"><button class="hm-btn ${col === '(none)' ? 'none' : ''}" style="--i:${(n / ct.max).toFixed(2)}" title="${esc(t('seeDetail'))}" ${drillAttrs(drill)}>${n}</button></td>`
    }).join('')
    return `<tr><th scope="row"><button class="linkbtn" ${drillAttrs({ kind: 'dim', dim: 'component', value: r.name })}>${esc(valueLabel(r.name))}</button></th>${cells}<td class="r">${r.total}</td></tr>`
  }).join('')
  return `<div class="scroll"><table class="heat"><thead><tr><th>${esc(t('dimComponent'))}</th>${head}<th class="r">${esc(t('total'))}</th></tr></thead><tbody>${body}</tbody></table></div><p class="muted">${esc(t('heatHint'))}</p>`
}

function whereView(rows: Defect[]): string {
  const known = rows.filter(d => d.rootCause !== null).length
  const coverage = pct(known, rows.length) ?? 0
  const note = coverage < 70
    ? `<p class="callout">${esc(t('coverageLow', { known, total: rows.length, pct: coverage }))} ${esc(t('coverageWarn'))}</p>`
    : `<p class="muted">${esc(t('coverageOk', { known, total: rows.length, pct: coverage }))}</p>`
  const modules = countBy(rows, 'component')
  const causes = countBy(rows, 'rootCause')
  const insights: string[] = []
  const pm = pareto(modules.filter(c => c.name !== '(none)'))
  if (pm.length > 0) {
    const shown = Math.min(5, Math.max(1, pm.findIndex(i => i.cumPct >= 70) + 1))
    insights.push(t('insightConc', { k: shown, names: pm.slice(0, shown).map(i => i.name).join(', '), pct: pm[shown - 1]!.cumPct }))
  }
  const ct = crossTab(rows, 'component', 'rootCause', 12)
  const top = ct.rows.find(r => r.name !== '(none)')
  if (top) {
    const withData = top.cells.map((n, i) => ({ n, col: ct.cols[i]! })).filter(c => c.col !== '(none)')
    const sum = withData.reduce((a, c) => a + c.n, 0)
    const best = [...withData].sort((a, b) => b.n - a.n)[0]
    if (best && sum > 0) insights.push(t('insightCell', { module: top.name, cause: best.col, count: best.n, known: sum }))
  }
  return `${note}
    ${insights.length ? `<section class="card"><h2>${esc(t('insights'))}</h2><ul class="insights">${insights.map(i => `<li>${esc(i)}</li>`).join('')}</ul></section>` : ''}
    <div class="grid2">
      <section class="card"><h2>${esc(t('paretoModules'))}</h2>${paretoBars(modules, 'component', 10)}</section>
      <section class="card"><h2>${esc(t('paretoRoot'))}</h2>${paretoBars(causes, 'rootCause', 20)}</section>
    </div>
    <section class="card"><h2>${esc(t('heatTitle'))}</h2>${heatmap(rows)}</section>
    <p class="muted">${esc(t('clickHint'))}</p>`
}

function ageView(rows: Defect[]): string {
  const open = rows.filter(d => d.statusClass === 'open').sort((a, b) => (ageDays(b, now) ?? 0) - (ageDays(a, now) ?? 0))
  if (open.length === 0) return `<p class="muted">${esc(t('noOpen'))}</p>`
  const sum = summarize(rows, data.cfg, now)
  const limit = 40
  const body = open.slice(0, limit).map(d => `
    <tr class="${isStale(d, data.cfg, now) ? 'stale-row' : ''}">
      <td>${link(d.key)}</td><td>${esc(d.summary)}</td>
      <td class="r">${ageDays(d, now)}</td><td class="r">${idleDays(d, now)}</td>
      <td>${esc(d.priority)}</td><td>${esc(d.components.join(', ') || t('none'))}</td>
    </tr>`).join('')
  return `
    <p class="muted">${esc(t('medianAge', { days: num(sum.medianOpenAge) }))} ${esc(t('showingTop', { shown: Math.min(limit, open.length), total: open.length }))}</p>
    <section class="card"><h2>${esc(t('openAge'))}</h2>
    <div class="scroll"><table><thead><tr><th>${esc(t('colKey'))}</th><th>${esc(t('colTitle'))}</th><th class="r">${esc(t('colAge'))}</th><th class="r">${esc(t('colIdle'))}</th><th>${esc(t('colPriority'))}</th><th>${esc(t('colComponent'))}</th></tr></thead><tbody>${body}</tbody></table></div></section>`
}

function delta(a: number | null, b: number | null, suffix = ''): string {
  if (a === null || b === null) return '—'
  const d = Math.round((b - a) * 10) / 10
  return `${d > 0 ? '+' : ''}${d}${suffix}`
}

function compareView(): string {
  const idsA = [...state.cmpA]
  const idsB = [...state.cmpB]
  const pickers = `
    <div class="grid2">
      <section class="card"><h2>${esc(t('groupA'))}</h2><div class="chips">${sprintPicker('cmpA', state.cmpA)}</div></section>
      <section class="card"><h2>${esc(t('groupB'))}</h2><div class="chips">${sprintPicker('cmpB', state.cmpB)}</div></section>
    </div>
    <div class="toolbar"><label>${esc(t('breakdownBy'))}
      <select data-action="dim">${(['rootCause', 'component', 'severity', 'priority', 'type', 'status'] as Dimension[]).map(d =>
        `<option value="${d}" ${state.dim === d ? 'selected' : ''}>${esc(t(DIM_KEYS[d]))}</option>`).join('')}</select></label></div>`
  if (idsA.length === 0 || idsB.length === 0) return `${pickers}<p class="muted">${esc(t('pickBoth'))}</p>`
  const cmp = compareGroups(typedAll(), idsA, idsB, state.dim, data.cfg, now)
  const warn = cmp.a.total < 10 || cmp.b.total < 10
    ? `<p class="callout">${esc(t('fewData', { a: cmp.a.total, b: cmp.b.total }))}</p>`
    : ''
  const metricRows: Array<[string, number | null, number | null, string]> = [
    [t('mTotal'), cmp.a.total, cmp.b.total, ''],
    [t('mPerSprint'), cmp.a.perSprint, cmp.b.perSprint, ''],
    [t('mOpenPct'), cmp.a.openPct, cmp.b.openPct, ' pp'],
    [t('mRootPct'), cmp.a.closedWithRootCausePct, cmp.b.closedWithRootCausePct, ' pp'],
    [t('mAge'), cmp.a.medianOpenAge, cmp.b.medianOpenAge, ''],
    [t('mCarried'), cmp.a.carriedOnPct, cmp.b.carriedOnPct, ' pp'],
    [t('mHigh'), cmp.a.highPct, cmp.b.highPct, ' pp'],
  ]
  const isPct = (label: string) => label.startsWith('%')
  const metricsHtml = metricRows.map(([label, a, b, suffix]) =>
    `<tr><td>${esc(label)}</td><td class="r">${num(a, isPct(label) ? '%' : '')}</td><td class="r">${num(b, isPct(label) ? '%' : '')}</td><td class="r">${esc(delta(a, b, suffix))}</td></tr>`).join('')
  const rowsHtml = cmp.rows.slice(0, 25).map(r => `
    <tr>
      <td><button class="linkbtn" title="${esc(t('seeDetail'))}" ${drillAttrs({ kind: 'cmp', dim: state.dim, value: r.value })}>${esc(valueLabel(r.value))}</button></td>
      <td>${bar('', r.countA, cmp.a.total, `${r.countA} · ${r.pctA}%`)}</td>
      <td>${bar('', r.countB, cmp.b.total, `${r.countB} · ${r.pctB}%`, 'alt')}</td>
      <td class="r">${r.deltaPct > 0 ? '+' : ''}${r.deltaPct} pp</td>
    </tr>`).join('')
  return `${pickers}${warn}<p class="muted">${esc(t('compareHint'))}</p>
    <section class="card"><div class="scroll"><table><thead><tr><th>${esc(t('metric'))}</th><th class="r">A</th><th class="r">B</th><th class="r">${esc(t('delta'))}</th></tr></thead><tbody>${metricsHtml}</tbody></table></div></section>
    <section class="card"><div class="scroll"><table class="wide"><thead><tr><th>${esc(t('value'))}</th><th>A</th><th>B</th><th class="r">${esc(t('delta'))}</th></tr></thead><tbody>${rowsHtml}</tbody></table></div></section>`
}

function fmtDay(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(state.lang, { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

function trendView(rows: Defect[]): string {
  const weeks = weeklyFlow(rows, now)
  if (weeks.length === 0) return `<p class="muted">${esc(t('noRows'))}</p>`
  const w = 720
  const h = 260
  const padL = 34
  const padR = 10
  const padT = 12
  const padB = 34
  const maxY = Math.max(1, ...weeks.flatMap(x => [x.created, x.closed, x.backlog]))
  const band = (w - padL - padR) / weeks.length
  const barW = Math.max(2, band * 0.36)
  const y = (v: number) => padT + (h - padT - padB) * (1 - v / maxY)
  const base = y(0)
  const step = Math.max(1, Math.ceil(weeks.length / 8))
  const rects = weeks.map((x, i) => {
    const x0 = padL + i * band + band * 0.1
    return `<rect class="rc" x="${x0.toFixed(1)}" y="${y(x.created).toFixed(1)}" width="${barW.toFixed(1)}" height="${(base - y(x.created)).toFixed(1)}"><title>${esc(fmtDay(x.start))}: ${x.created}</title></rect>`
      + `<rect class="rx" x="${(x0 + barW + 1).toFixed(1)}" y="${y(x.closed).toFixed(1)}" width="${barW.toFixed(1)}" height="${(base - y(x.closed)).toFixed(1)}"><title>${esc(fmtDay(x.start))}: ${x.closed}</title></rect>`
  }).join('')
  const line = weeks.map((x, i) => `${(padL + i * band + band * 0.5).toFixed(1)},${y(x.backlog).toFixed(1)}`).join(' ')
  const labels = weeks.map((x, i) => (i % step === 0
    ? `<text class="tick" x="${(padL + i * band + band * 0.5).toFixed(1)}" y="${h - 14}" text-anchor="middle">${esc(fmtDay(x.start))}</text>`
    : '')).join('')
  const svg = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t('trendTitle'))}">
    <line class="axis" x1="${padL}" y1="${base}" x2="${w - padR}" y2="${base}"/>
    <text class="tick" x="${padL - 6}" y="${y(maxY) + 4}" text-anchor="end">${maxY}</text>
    <text class="tick" x="${padL - 6}" y="${base + 4}" text-anchor="end">0</text>
    ${rects}<polyline class="ln backlog" points="${line}"/>${labels}</svg>
    <div class="legend"><span class="sw created"></span>${esc(t('trendCreated'))} <span class="sw closed"></span>${esc(t('trendClosed'))} <span class="sw open"></span>${esc(t('trendBacklog'))}</div>`
  const lines: string[] = []
  const last = weeks[weeks.length - 1]!
  if (weeks.length >= 5) {
    const before = weeks[weeks.length - 5]!
    lines.push(t('trendNow', { now: last.backlog, before: before.backlog }))
    const recent = weeks.slice(-4)
    lines.push(t('trendFlow', { created: recent.reduce((n, x) => n + x.created, 0), closed: recent.reduce((n, x) => n + x.closed, 0) }))
  }
  const table = `<details class="card"><summary>${esc(t('trendTable'))}</summary><div class="scroll"><table><thead><tr><th>${esc(t('colWeek'))}</th><th class="r">${esc(t('trendCreated'))}</th><th class="r">${esc(t('trendClosed'))}</th><th class="r">${esc(t('pending'))}</th></tr></thead><tbody>${
    [...weeks].reverse().map(x => `<tr><td>${esc(fmtDay(x.start))}</td><td class="r">${x.created}</td><td class="r">${x.closed}</td><td class="r">${x.backlog}</td></tr>`).join('')}</tbody></table></div></details>`
  return `${lines.length ? `<section class="card"><ul class="insights">${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul></section>` : ''}
    <section class="card"><h2>${esc(t('trendTitle'))}</h2>${svg}<p class="muted">${esc(t('trendNote'))}</p></section>${table}`
}

const TILE_KEYS: Record<TileId, string> = {
  total: 'total',
  open: 'open',
  closed: 'closed',
  discarded: 'discarded',
  retest: 'retest',
  carried: 'carriedIn',
  stale: 'stale',
}

function tilePredicate(id: TileId): (d: Defect) => boolean {
  switch (id) {
    case 'total': return () => true
    case 'open': return d => d.statusClass === 'open'
    case 'closed': return d => d.statusClass === 'closed'
    case 'discarded': return d => d.statusClass === 'discarded'
    case 'retest': return d => d.retest
    case 'carried': return d => d.originSprintId === null || !state.scope.has(d.originSprintId)
    case 'stale': return d => isStale(d, data.cfg, now)
  }
}

function drillGroups(dr: Drill): Array<{ heading: string | null, rows: Defect[] }> {
  if (dr.kind === 'cmp') {
    const pick = (ids: Set<number>) => owned(typedAll(), [...ids]).filter(d => valuesOf(d, dr.dim).includes(dr.value))
    return [
      { heading: t('groupA'), rows: pick(state.cmpA) },
      { heading: t('groupB'), rows: pick(state.cmpB) },
    ]
  }
  const rows = scopeRows()
  if (dr.kind === 'cross') {
    return [{ heading: null, rows: rows.filter(d => valuesOf(d, dr.rowDim).includes(dr.rowValue) && valuesOf(d, dr.colDim).includes(dr.colValue)) }]
  }
  if (dr.kind === 'dim') return [{ heading: null, rows: rows.filter(d => valuesOf(d, dr.dim).includes(dr.value)) }]
  if (dr.kind === 'missing') {
    return [{ heading: null, rows: rows.filter(d => requiredFields(d).includes(dr.field) && isMissing(d, dr.field, data.cfg)) }]
  }
  return [{ heading: null, rows: rows.filter(tilePredicate(dr.tile)) }]
}

function drillTitle(dr: Drill): string {
  if (dr.kind === 'dim' || dr.kind === 'cmp') return `${t(DIM_KEYS[dr.dim])}: ${valueLabel(dr.value)}`
  if (dr.kind === 'cross') {
    return `${t(DIM_KEYS[dr.rowDim])}: ${valueLabel(dr.rowValue)} · ${t(DIM_KEYS[dr.colDim])}: ${valueLabel(dr.colValue)}`
  }
  if (dr.kind === 'missing') return t('missingTitle', { field: fieldLabel(dr.field) })
  return t(TILE_KEYS[dr.tile])
}

function defectTable(rows: Defect[]): string {
  if (rows.length === 0) return `<p class="muted">${esc(t('noRows'))}</p>`
  const limit = 100
  const sorted = [...rows].sort((a, b) =>
    (a.statusClass === b.statusClass ? 0 : a.statusClass === 'open' ? -1 : 1) || a.created.localeCompare(b.created))
  const body = sorted.slice(0, limit).map((d) => {
    const missing = missingFields(d, data.cfg)
    return `<tr>
      <td>${link(d.key)}</td>
      <td>${esc(d.summary)}</td>
      <td><span class="badge st-${d.statusClass}">${esc(d.status)}</span></td>
      <td>${esc(d.priority)}</td>
      <td>${esc(d.components.join(', ') || t('none'))}</td>
      <td>${esc(d.rootCause ?? t('none'))}</td>
      <td class="r">${ageDays(d, now) ?? ''}</td>
      <td>${missing.map(m => `<span class="chip warn">${esc(fieldLabel(m))}</span>`).join(' ')}</td>
      ${data.share ? '' : `<td>${esc(d.assignee ?? '')}</td>`}
    </tr>`
  }).join('')
  const more = rows.length > limit ? `<p class="muted">${esc(t('showingTop', { shown: limit, total: rows.length }))}</p>` : ''
  return `<div class="scroll"><table><thead><tr>
    <th>${esc(t('colKey'))}</th><th>${esc(t('colTitle'))}</th><th>${esc(t('colStatus'))}</th><th>${esc(t('colPriority'))}</th>
    <th>${esc(t('colComponent'))}</th><th>${esc(t('colRoot'))}</th><th class="r">${esc(t('colAge'))}</th><th>${esc(t('missing'))}</th>
    ${data.share ? '' : `<th>${esc(t('person'))}</th>`}
  </tr></thead><tbody>${body}</tbody></table></div>${more}`
}

function detailView(): string {
  const dr = state.drill
  if (!dr) return ''
  const sections = drillGroups(dr).map(g =>
    `${g.heading ? `<h3>${esc(g.heading)} · ${g.rows.length}</h3>` : `<p class="muted">${esc(t('defectCount', { count: g.rows.length }))}</p>`}${defectTable(g.rows)}`).join('')
  return `<section class="card detail" id="detail">
    <div class="ghead"><h2>${esc(t('detail'))}: ${esc(drillTitle(dr))}</h2><button class="btn ghost" data-action="closeDrill">${esc(t('close'))}</button></div>
    ${sections}</section>`
}

function readDrill(el: HTMLElement): Drill | null {
  const d = el.dataset
  if (d.kind === 'dim' || d.kind === 'cmp') return { kind: d.kind, dim: d.dim as Dimension, value: d.value ?? '' }
  if (d.kind === 'cross') {
    return { kind: 'cross', rowDim: d.rowDim as Dimension, rowValue: d.rowValue ?? '', colDim: d.colDim as Dimension, colValue: d.colValue ?? '' }
  }
  if (d.kind === 'missing') return { kind: 'missing', field: d.field as MissingField }
  if (d.kind === 'tile') return { kind: 'tile', tile: d.tile as TileId }
  return null
}

function render(): void {
  t = makeT(state.lang)
  document.documentElement.lang = state.lang
  document.title = t('title')
  const rows = scopeRows()
  const fetched = data.fetchedAt.slice(0, 10)
  const tabs: Array<[Tab, string]> = [
    ['summary', 'tabSummary'],
    ['complete', 'tabComplete'],
    ['where', 'tabWhere'],
    ['age', 'tabAge'],
    ['compare', 'tabCompare'],
    ['trend', 'tabTrend'],
  ]
  const showScope = state.tab !== 'compare'
  const personSelect = data.share
    ? ''
    : `<label class="field">${esc(t('person'))}<select data-action="person"><option value="">${esc(t('everyone'))}</option>${persons.map(p => `<option value="${esc(p)}" ${state.person === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>`
  let content = ''
  if (showScope && state.scope.size === 0) content = `<p class="muted">${esc(t('pickBoth'))}</p>`
  else if (state.tab === 'summary') content = summaryView(rows)
  else if (state.tab === 'complete') content = completeView(rows)
  else if (state.tab === 'where') content = whereView(rows)
  else if (state.tab === 'age') content = ageView(rows)
  else if (state.tab === 'compare') content = compareView()
  else content = trendView(rows)
  const typeChips = allTypes
    .map(x => `<label class="chip-check"><input type="checkbox" data-action="type" data-id="${esc(x)}" ${state.types.has(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`)
    .join('')
  const sprintField = showScope
    ? `<div class="field"><span>${esc(t('sprints'))}</span><div class="chips">${sprintPicker('scope', state.scope)}<button class="btn ghost small" data-action="allScopes">${esc(t('allSprints'))}</button></div></div>${personSelect}`
    : ''
  app.innerHTML = `
    <header class="top">
      <div><h1>${esc(t('title'))}</h1><p class="muted">${esc(t('dataFrom', { date: fetched }))} · ${esc(data.share ? t('shareNote') : t('leadNote'))}</p></div>
      <button class="btn ghost" data-action="lang">${esc(t('language'))}</button>
    </header>
    <nav class="tabs" role="tablist">${tabs.map(([id, key]) => `<button role="tab" class="tab ${state.tab === id ? 'on' : ''}" aria-selected="${state.tab === id}" data-action="tab" data-id="${id}">${esc(t(key))}</button>`).join('')}</nav>
    <div class="scope">${sprintField}<div class="field"><span>${esc(t('typeLabel'))}</span><div class="chips" title="${esc(t('typeHint'))}">${typeChips}</div></div></div>
    <p class="muted">${esc(t('typeHint'))}</p>
    <main>${content}${detailView()}</main>
    <footer class="muted">${esc(t('footerFetch'))}</footer>
    ${state.toast ? `<div class="toast" role="status">${esc(state.toast)}</div>` : ''}`
  if (state.scrollToDetail) {
    state.scrollToDetail = false
    document.getElementById('detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  }
  catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    }
    catch {
      return false
    }
  }
}

function toggle(set: Set<number>, id: number): void {
  if (set.has(id)) set.delete(id)
  else set.add(id)
}

app.addEventListener('click', async (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('button[data-action]')
  if (!el) return
  const action = el.dataset.action
  if (action === 'tab') {
    state.tab = el.dataset.id as Tab
    state.drill = null
  }
  else if (action === 'drill') {
    state.drill = readDrill(el)
    state.scrollToDetail = state.drill !== null
  }
  else if (action === 'closeDrill') state.drill = null
  else if (action === 'allScopes') {
    state.scope = new Set(sprints.map(s => s.id))
    state.drill = null
  }
  else if (action === 'lang') state.lang = state.lang === 'es' ? 'en' : 'es'
  else if (action === 'copy') {
    const group = visibleGroups[Number(el.dataset.id)]
    if (!group) return
    state.toast = (await copyText(messageFor(group))) ? t('copied') : t('copyFailed')
    setTimeout(() => {
      state.toast = ''
      render()
    }, 1600)
  }
  render()
})

app.addEventListener('change', (e) => {
  const el = e.target as HTMLInputElement | HTMLSelectElement
  const action = el.dataset.action
  if (action === 'scope') toggle(state.scope, Number(el.dataset.id))
  else if (action === 'cmpA') toggle(state.cmpA, Number(el.dataset.id))
  else if (action === 'cmpB') toggle(state.cmpB, Number(el.dataset.id))
  else if (action === 'type') {
    const type = el.dataset.id ?? ''
    if (state.types.has(type)) state.types.delete(type)
    else state.types.add(type)
  }
  else if (action === 'person') state.person = el.value
  else if (action === 'dim') state.dim = el.value as Dimension
  else if (action === 'incomplete') state.onlyIncomplete = (el as HTMLInputElement).checked
  else return
  if (action !== 'incomplete') state.drill = null
  render()
})

render()
