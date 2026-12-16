import type { TestContextOptions } from '@TestContext';

import { ActivityApi } from '@api/ActivityApi';
import { ApiBase } from '@api/ApiBase';
import { AssetsApi } from '@api/AssetsApi';
import { AuthApi } from '@api/AuthApi';
import { BugsApi } from '@api/BugsApi';
import { MembersApi } from '@api/MembersApi';
import { ProjectsApi } from '@api/ProjectsApi';
import { RunsApi } from '@api/RunsApi';
import { SupabaseApi } from '@api/SupabaseApi';
import { TestsApi } from '@api/TestsApi';
import { TokensApi } from '@api/TokensApi';
import { WorkspacesApi } from '@api/WorkspacesApi';

export class ApiFixture extends ApiBase {
  readonly auth: AuthApi;

  readonly tokens: TokensApi;

  readonly workspaces: WorkspacesApi;

  readonly members: MembersApi;

  readonly projects: ProjectsApi;

  readonly assets: AssetsApi;

  readonly tests: TestsApi;

  readonly runs: RunsApi;

  readonly activity: ActivityApi;

  readonly supabase: SupabaseApi;

  readonly bugs: BugsApi;

  constructor(options: TestContextOptions) {
    super(options);

    this.auth = new AuthApi(options);
    this.tokens = new TokensApi(options);
    this.workspaces = new WorkspacesApi(options);
    this.members = new MembersApi(options);
    this.projects = new ProjectsApi(options);
    this.assets = new AssetsApi(options);
    this.tests = new TestsApi(options);
    this.runs = new RunsApi(options);
    this.activity = new ActivityApi(options);
    this.supabase = new SupabaseApi(options);
    this.bugs = new BugsApi(options);
  }

  private get components(): ApiBase[] {
    return [this.auth, this.tokens, this.workspaces, this.members, this.projects, this.assets, this.tests, this.runs, this.activity, this.supabase, this.bugs];
  }

  override setAuthToken(token: string) {
    super.setAuthToken(token);
    for (const component of this.components) {
      component.setAuthToken(token);
    }
  }

  override clearAuthToken() {
    super.clearAuthToken();
    for (const component of this.components) {
      component.clearAuthToken();
    }
  }
}
