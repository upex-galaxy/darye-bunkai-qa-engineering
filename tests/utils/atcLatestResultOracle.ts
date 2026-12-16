import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

export type OracleResult = 'pass' | 'fail' | 'blocked' | 'skipped' | 'running' | 'unrun';

export interface FunctionGrants {
  securityDefiner: boolean
  anon: boolean
  authenticated: boolean
  serviceRole: boolean
}

const QUERY_SCRIPT = resolve(process.cwd(), 'tests', 'utils', 'atcOracleQuery.ts');

export function oracleConfigured(): boolean {
  const { DBHUB_HOST, DBHUB_PORT, DBHUB_DATABASE, DBHUB_USER, DBHUB_PASSWORD } = process.env;
  return Boolean(DBHUB_HOST && DBHUB_PORT && DBHUB_DATABASE && DBHUB_USER && DBHUB_PASSWORD);
}

function query<T>(command: string, projectId = ''): T[] {
  try {
    const output = execFileSync('bun', [QUERY_SCRIPT, command, projectId], {
      encoding: 'utf-8',
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 60_000,
    });
    return JSON.parse(output) as T[];
  }
  catch {
    throw new Error(`SQL oracle query failed: ${command}`);
  }
}

export async function readLatestResults(projectId: string): Promise<Map<string, OracleResult>> {
  const rows = query<{ atc_id: string, result: OracleResult }>('latest', projectId);
  return new Map(rows.map(row => [row.atc_id, row.result]));
}

export async function readStoredStatuses(projectId: string): Promise<Map<string, string>> {
  const rows = query<{ atc_id: string, status: string }>('stored', projectId);
  return new Map(rows.map(row => [row.atc_id, row.status]));
}

export async function countStoredStatusesOtherThanUnrun(): Promise<number> {
  const [row] = query<{ total: number }>('stored-count');
  return Number(row?.total ?? -1);
}

export async function readFunctionGrants(): Promise<FunctionGrants> {
  const [row] = query<{ security_definer: boolean, anon: boolean, authenticated: boolean, service_role: boolean }>('grants');
  return {
    securityDefiner: Boolean(row?.security_definer),
    anon: Boolean(row?.anon),
    authenticated: Boolean(row?.authenticated),
    serviceRole: Boolean(row?.service_role),
  };
}
