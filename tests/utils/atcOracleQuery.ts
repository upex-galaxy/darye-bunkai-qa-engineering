import { SQL } from 'bun';

const FUNCTION_SIGNATURE = 'public.bunkai_atc_latest_results(uuid,uuid,uuid[])';

const sql = new SQL({
  hostname: process.env.DBHUB_HOST,
  port: Number(process.env.DBHUB_PORT),
  database: process.env.DBHUB_DATABASE,
  username: process.env.DBHUB_USER,
  password: process.env.DBHUB_PASSWORD,
  tls: true,
  prepare: false,
  max: 1,
});

const [command, projectId] = process.argv.slice(2);

async function run(): Promise<unknown> {
  if (command === 'latest') {
    return sql`
      select distinct on (ra.atc_id)
        ra.atc_id::text as atc_id,
        case
          when r.status = 'running' then 'running'
          when ra.status = 'passed' then 'pass'
          when ra.status = 'failed' then 'fail'
          when ra.status = 'blocked' then 'blocked'
          when ra.status = 'skipped' then 'skipped'
          else 'unrun'
        end as result
      from public.atcs a
      join public.run_atcs ra on ra.atc_id = a.id
      join public.runs r on r.id = ra.run_id
      where a.project_id = ${projectId}::uuid and a.archived_at is null
      order by ra.atc_id, r.started_at desc, r.id desc, ra.position desc, ra.id desc`;
  }
  if (command === 'stored') {
    return sql`select id::text as atc_id, status::text as status from public.atcs where project_id = ${projectId}::uuid`;
  }
  if (command === 'stored-count') {
    return sql`select count(*)::int as total from public.atcs where status::text <> 'unrun'`;
  }
  if (command === 'grants') {
    return sql`
      select
        (select prosecdef from pg_proc where oid = ${FUNCTION_SIGNATURE}::regprocedure) as security_definer,
        has_function_privilege('anon', ${FUNCTION_SIGNATURE}, 'EXECUTE') as anon,
        has_function_privilege('authenticated', ${FUNCTION_SIGNATURE}, 'EXECUTE') as authenticated,
        has_function_privilege('service_role', ${FUNCTION_SIGNATURE}, 'EXECUTE') as service_role`;
  }
  throw new Error(`Unknown oracle command "${command}"`);
}

void run()
  .then((rows) => { process.stdout.write(JSON.stringify(rows)); })
  .catch((error: unknown) => {
    process.stderr.write(String(error));
    process.exitCode = 1;
  })
  .finally(async () => { await sql.close(); });
