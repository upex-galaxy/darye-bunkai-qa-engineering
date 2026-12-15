# Defect dashboard

A self-contained HTML dashboard of the open and closed defects of a Jira project (Bug, Defect and Improvement issues), built for QA follow-up. It lives in its own folder and touches nothing else in the repo.

## Run it

```bash
bunx varlock run --filter ATLASSIAN_EMAIL,ATLASSIAN_API_TOKEN -- bun defect-dashboard/fetch.ts
bun defect-dashboard/build.ts
bun test defect-dashboard
```

- `fetch.ts` reads Jira (read-only), saves `data/raw/issues.json` and adds today's snapshot to `data/snapshots/`. Credentials come from `.env` by variable name and are never printed. The Jira host comes from `.agents/project.yaml` through `bun run --silent jira:url` (or `--host https://<site>.atlassian.net`).
- `build.ts` writes two single-file pages to `dist/`:
  - `tablero.html`: the QA Lead view, with a filter by person. Includes people names. Keep it for yourself.
  - `tablero-share.html`: the same dashboard without any people name. This is the one to attach or share.
- Open either file by double click. No server and no internet needed.

## What it shows

| Tab | Answers |
|---|---|
| Summary | Totals, retest queue, carried-over defects, idle defects, a quick read, data completeness |
| To complete | Defects grouped by Story (orphans first) with what each one is missing, and a button that copies a ready message |
| Where and why | Pareto of modules and of root causes, and a module by root cause heat map. Says how many defects have a root cause, so the conclusions are read with the right confidence |
| Age | Open defects from oldest to newest, with idle days |
| Compare | Any group of sprints against any other, broken down by module, root cause, severity, priority, type or status |
| Trend | Defects created, closed and pending per week, rebuilt from the Jira dates, so it has history from day one |

The type filter applies to every tab. Improvements are off by default because they are enhancements, not defects; turn them on to count them.

Every card, bar and value is clickable: it opens a detail table with the defects behind it (status, priority, module, root cause, age, what is missing, and the person in the Lead view). In Compare, clicking a value lists its defects for group A and group B.

Sprint chips show `Sprint <number>` with its dates. The number is the one in the Jira sprint name, for example `Bunkai (72) Sprint 4` shows as `Sprint 72`, and hovering a chip shows the full Jira name. To rename one, add its Jira sprint id to `sprintLabels` in `config.json`.

## Rules (all in `config.json`)

- A defect belongs to the first sprint it appeared in. A defect that also shows up in later sprints is marked as carried over, and the comparison counts it once, at its origin.
- Open and Ready For QA count as open. Closed counts as closed. Duplicated and REJECTED count as discarded.
- Required data: component, severity, the QA Defect Management epic as parent, a link to a Story and an assignee. Root cause is required only on closed defects.
- An orphan is a defect with no link to a Story.
- The comparison uses percentages over each group, not raw counts, because sprints differ in size. There are no test-case counts per sprint, so it cannot show defects per 100 cases.
- Ages are measured up to the moment of the last fetch.

## Layout

```
fetch.ts            Jira read, raw data and daily snapshot
build.ts            bundles app/ and writes dist/
config.json         project key, field ids, status classes, completeness rules
lib/normalize.ts    Jira issue to a clean row
lib/metrics.ts      pure counts and comparisons (shared by tests and the page)
lib/snapshot.ts     the daily snapshot (counts and keys, no people names)
lib/embed.ts        safe JSON embedding in the HTML
app/                the page: main.ts, i18n.ts (es and en), styles.css
tests/              bun tests
data/raw/           Jira data with names (ignored by git)
data/snapshots/     one small file per day, safe to commit
dist/               generated pages (ignored by git)
```

## Snapshots

Run `fetch.ts` once a day. Each run overwrites that day's snapshot in `data/snapshots/`. A snapshot holds only counts and issue keys, and keeps how fields such as root cause looked on that day. The Trend tab does not need them, because Jira keeps the creation and resolution dates.
