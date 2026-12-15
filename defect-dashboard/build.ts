import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { embed } from './lib/embed'
import { normalizeAll } from './lib/normalize'
import { readSnapshots } from './lib/snapshot'
import type { Config, Defect, RawFile } from './lib/types'

const root = dirname(import.meta.path)
const cfg: Config = await Bun.file(join(root, 'config.json')).json()

const rawFile = Bun.file(join(root, 'data', 'raw', 'issues.json'))
if (!(await rawFile.exists())) {
  console.error('No data yet. Run fetch.ts first (see README.md).')
  process.exit(1)
}
const raw: RawFile = await rawFile.json()
const defects = normalizeAll(raw.issues, cfg)
const snapshots = await readSnapshots(root)

function resolveHost(): string | null {
  const out = Bun.spawnSync(['bun', 'run', '--silent', 'jira:url'], { cwd: join(root, '..') })
  const host = out.stdout.toString().trim()
  return out.success && host.startsWith('https://') ? host.replace(/\/$/, '') : null
}
const host = resolveHost()

const bundle = await Bun.build({ entrypoints: [join(root, 'app', 'main.ts')], target: 'browser', minify: true })
if (!bundle.success) {
  for (const log of bundle.logs) console.error(log)
  process.exit(1)
}
const js = (await bundle.outputs[0]!.text()).replace(/<\/script/gi, '<\\/script')
const css = await Bun.file(join(root, 'app', 'styles.css')).text()

function anonymize(rows: Defect[]): Defect[] {
  return rows.map(d => ({
    ...d,
    assignee: d.assignee ? '·' : null,
    qaAssignee: d.qaAssignee ? '·' : null,
  }))
}

function page(share: boolean): string {
  const payload = { fetchedAt: raw.fetchedAt, share, host, cfg, defects: share ? anonymize(defects) : defects, snapshots }
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bunkai Defect Dashboard</title>
<style>${css}</style>
</head>
<body>
<div id="app"></div>
<script id="data" type="application/json">${embed(payload)}</script>
<script>${js}</script>
</body>
</html>
`
}

await mkdir(join(root, 'dist'), { recursive: true })
await Bun.write(join(root, 'dist', 'tablero.html'), page(false))
await Bun.write(join(root, 'dist', 'tablero-share.html'), page(true))

const kb = async (name: string) => Math.round(Bun.file(join(root, 'dist', name)).size / 1024)
console.log(`defect-dashboard/dist/tablero.html (${await kb('tablero.html')} KB), includes people names`)
console.log(`defect-dashboard/dist/tablero-share.html (${await kb('tablero-share.html')} KB), no people names`)
