import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { summarize, touching } from './metrics'
import type { Config, Defect } from './types'

export interface SnapshotDefect {
  k: string
  st: string
  sc: string
  p: string
  rc: string | null
  cm: string[]
  sp: number[]
}

export interface Snapshot {
  date: string
  fetchedAt: string
  total: number
  sprints: Array<{
    id: number
    name: string
    total: number
    open: number
    closed: number
    discarded: number
    retestQueue: number
    withRootCause: number
    withComponent: number
  }>
  defects: SnapshotDefect[]
}

export function localDate(iso: string): string {
  const d = new Date(iso)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export function buildSnapshot(defects: Defect[], cfg: Config, fetchedAt: string): Snapshot {
  const names = new Map<number, string>()
  for (const d of defects) for (const s of d.sprints) names.set(s.id, s.name)
  const now = new Date(fetchedAt)
  const sprints = [...names.entries()].map(([id, name]) => {
    const rows = touching(defects, [id])
    const sum = summarize(rows, cfg, now)
    return {
      id,
      name,
      total: sum.total,
      open: sum.open,
      closed: sum.closed,
      discarded: sum.discarded,
      retestQueue: sum.retestQueue,
      withRootCause: rows.filter(d => d.rootCause !== null).length,
      withComponent: rows.filter(d => d.components.length > 0).length,
    }
  }).sort((a, b) => a.id - b.id)
  return {
    date: localDate(fetchedAt),
    fetchedAt,
    total: defects.length,
    sprints,
    defects: defects.map(d => ({
      k: d.key,
      st: d.status,
      sc: d.statusClass,
      p: d.priority,
      rc: d.rootCause,
      cm: d.components,
      sp: d.sprints.map(s => s.id),
    })),
  }
}

export async function writeSnapshot(root: string, defects: Defect[], cfg: Config, fetchedAt: string): Promise<string> {
  const snap = buildSnapshot(defects, cfg, fetchedAt)
  const dir = join(root, 'data', 'snapshots')
  await mkdir(dir, { recursive: true })
  const file = join(dir, `${snap.date}.json`)
  await Bun.write(file, JSON.stringify(snap))
  return `defect-dashboard/data/snapshots/${snap.date}.json`
}

export async function readSnapshots(root: string): Promise<Snapshot[]> {
  const { readdir } = await import('node:fs/promises')
  const dir = join(root, 'data', 'snapshots')
  let names: string[] = []
  try {
    names = (await readdir(dir)).filter(n => n.endsWith('.json')).sort()
  }
  catch {
    return []
  }
  return Promise.all(names.map(n => Bun.file(join(dir, n)).json() as Promise<Snapshot>))
}
