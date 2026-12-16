import type { TestContextOptions } from '@TestContext';

import { AccountMenu } from '@ui/AccountMenu';
import { AtcLibraryPage } from '@ui/AtcLibraryPage';
import { LoginPage } from '@ui/LoginPage';
import { ProjectTestsPage } from '@ui/ProjectTestsPage';
import { TraceabilityPage } from '@ui/TraceabilityPage';
import { UiBase } from '@ui/UiBase';
import { WorkspaceMembersPage } from '@ui/WorkspaceMembersPage';

export class UiFixture extends UiBase {
  readonly login: LoginPage;

  readonly accountMenu: AccountMenu;

  readonly workspaceMembers: WorkspaceMembersPage;

  readonly atcLibrary: AtcLibraryPage;

  readonly traceability: TraceabilityPage;

  readonly projectTests: ProjectTestsPage;

  constructor(options: TestContextOptions) {
    super(options);

    this.login = new LoginPage(options);
    this.accountMenu = new AccountMenu(options);
    this.workspaceMembers = new WorkspaceMembersPage(options);
    this.atcLibrary = new AtcLibraryPage(options);
    this.traceability = new TraceabilityPage(options);
    this.projectTests = new ProjectTestsPage(options);
  }
}
