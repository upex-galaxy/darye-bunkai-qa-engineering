import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { normalizeAll, requestedFields } from './lib/normalize'
import { writeSnapshot } from './lib/snapshot'
import type { Config, RawFile } from './lib/types'

const root = dirname(import.meta.path)
const repoRoot = join(root, '..')
const cfg: Config = await Bun.file(join(root, 'config.json')).json()

function resolveHost(): string {
  const flag = process.argv.indexOf('--host')
  if (flag !== -1 && process.argv[flag + 1]) return process.argv[flag + 1]!.replace(/\/$/, '')
  const out = Bun.spawnSync(['bun', 'run', '--silent', 'jira:url'], { cwd: repoRoot })
  const host = out.stdout.toString().trim()
  if (!out.success || !host.startsWith('https://')) {
    console.error('Could not resolve the Jira host. Pass --host https://<site>.atlassian.net')
    process.exit(1)
  }
  return host.replace(/\/$/, '')
}

const email = process.env.ATLASSIAN_EMAIL
const token = process.env.ATLASSIAN_API_TOKEN
if (!email || !token) {
  console.error('ATLASSIAN_EMAIL and ATLASSIAN_API_TOKEN are not set. Run through the .env loader:')
  console.error('bunx varlock run --filter ATLASSIAN_EMAIL,ATLASSIAN_API_TOKEN -- bun defect-dashboard/fetch.ts')
  process.exit(1)
}

const host = resolveHost()
const auth = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`
const jql = `project = ${cfg.projectKey} AND issuetype in (${cfg.issueTypes.join(', ')}) ORDER BY created ASC`
const fields = requestedFields(cfg)

const issues: any[] = []
let nextPageToken: string | undefined
do {
  const res = await fetch(`${host}/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { 'Authorization': auth, 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ jql, fields, maxResults: 100, ...(nextPageToken ? { nextPageToken } : {}) }),
  })
  if (!res.ok) {
    console.error(`Jira answered HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`)
    process.exit(1)
  }
  const page: any = await res.json()
  issues.push(...page.issues)
  nextPageToken = page.nextPageToken
} while (nextPageToken)

const raw: RawFile = { fetchedAt: new Date().toISOString(), issues }
await mkdir(join(root, 'data', 'raw'), { recursive: true })
await Bun.write(join(root, 'data', 'raw', 'issues.json'), JSON.stringify(raw))

const defects = normalizeAll(issues, cfg)
const snapshotPath = await writeSnapshot(root, defects, cfg, raw.fetchedAt)

console.log(`Fetched ${issues.length} defects from ${cfg.projectKey}`)
console.log(`Raw data: defect-dashboard/data/raw/issues.json`)
console.log(`Snapshot: ${snapshotPath}`)
