import type { ApiFixture } from '@ApiFixture';
import type { SandboxWorkspace, SeededProject } from '@data/types';
import type { AsRole, InvitableRole } from '@steps/SeedSteps';

import { SeedSteps } from '@steps/SeedSteps';

export const TITLES = {
  login: 'Login happy path',
  checkout: 'Checkout declined card',
  cart: 'Cart totals with coupon',
  invoice: 'Invoice export',
  passwordReset: 'Password reset by email',
  guestCheckout: 'Guest checkout',
  wishlist: 'Wishlist share',
  profilePhoto: 'Profile photo upload',
  orderHistory: 'Order history paging',
} as const;

export interface TestSeed {
  title: string
  tags?: string[]
}

export interface SeededTest {
  id: string
  title: string
}

export interface BulkWorld {
  sandbox: SandboxWorkspace
  seeded: SeededProject
  tests: Record<string, SeededTest>
  total: number
}

export function tagRange(prefix: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => `${prefix}${String(index + 1).padStart(2, '0')}`);
}

export function repeatChar(char: string, count: number): string {
  return char.repeat(count);
}

export const EMOJI = '\u{1F600}';

export async function seedTests(owner: ApiFixture, seeded: SeededProject, specs: TestSeed[]): Promise<Record<string, SeededTest>> {
  const created: Record<string, SeededTest> = {};
  for (const spec of specs) {
    const [, { test }] = await owner.tests.createTest({
      title: spec.title,
      atc_ids: [seeded.atcId],
      workspace_id: seeded.workspaceId,
    });
    if (spec.tags && spec.tags.length > 0) {
      await owner.tests.setTestTags(test.id, { tags: spec.tags });
    }
    created[spec.title] = { id: test.id, title: spec.title };
  }
  return created;
}

export async function buildBulkWorld(asRole: AsRole, roles: InvitableRole[], specs: TestSeed[]): Promise<BulkWorld> {
  const seed = new SeedSteps(asRole);
  const owner = await asRole('owner');
  const sandbox = await seed.sandboxWorkspace(roles);
  const seeded = await seed.seededProject(sandbox.workspaceId);
  const tests = await seedTests(owner, seeded, specs);
  return { sandbox, seeded, tests, total: specs.length + 1 };
}

export async function seedVolumeTests(owner: ApiFixture, seeded: SeededProject, input: { count: number, tag: string }): Promise<string[]> {
  const ids: string[] = [];
  const batchSize = 8;
  for (let start = 0; start < input.count; start += batchSize) {
    const size = Math.min(batchSize, input.count - start);
    const batch = await Promise.all(
      Array.from({ length: size }, async (_, offset) => {
        const [, { test }] = await owner.tests.createTest({
          title: `Volume test ${String(start + offset + 1).padStart(3, '0')}`,
          atc_ids: [seeded.atcId],
          workspace_id: seeded.workspaceId,
        });
        return test.id;
      }),
    );
    ids.push(...batch);
  }
  const ceiling = 200;
  for (let start = 0; start < ids.length; start += ceiling) {
    await owner.tests.bulkEditTags({
      workspace_id: seeded.workspaceId,
      test_ids: ids.slice(start, start + ceiling),
      mode: 'add',
      tags: [input.tag],
      dry_run: false,
    });
  }
  return ids;
}

export const SELECTION_EXAMPLES = ['owner', 'admin', 'member'] as const;

export const INVALID_ENTRY_EXAMPLES = [
  { label: 'nothing', entry: '', message: null },
  { label: 'only commas and spaces', entry: ' , ,, ', message: 'Enter at least one tag.' },
  { label: '21 distinct tags', entry: tagRange('t', 21).join(', '), message: 'Enter at most 20 tags at a time.' },
  { label: 'a tag of 51 characters', entry: repeatChar('a', 51), message: 'A tag can be at most 50 characters.' },
] as const;

export const LIMIT_ENTRY_EXAMPLES = [
  { label: '19 tags plus a 50-character tag', entry: [...tagRange('t', 19), repeatChar('b', 50)].join(', '), sent: 20 },
  { label: '20 tags plus a repeated one', entry: [...tagRange('t', 20), 't01'].join(', '), sent: 20 },
] as const;

const LENGTH_MESSAGE = 'A tag can be at most 50 characters.';

export const LENGTH_EXAMPLES = [
  { label: '49 ASCII', tag: repeatChar('a', 49), available: true, message: null },
  { label: '50 ASCII', tag: repeatChar('a', 50), available: true, message: null },
  { label: '51 ASCII', tag: repeatChar('a', 51), available: false, message: LENGTH_MESSAGE },
  { label: '50 emoji', tag: repeatChar(EMOJI, 50), available: true, message: null },
  { label: '51 emoji', tag: repeatChar(EMOJI, 51), available: false, message: LENGTH_MESSAGE },
] as const;

export const PARSE_EXAMPLES = [
  { label: 'case variants of a custom tag', entry: 'Login, login', wording: 'Add tags “Login”, “login”', sent: ['Login', 'login'] },
  { label: 'a reserved tag in two casings', entry: 'smoke, SMOKE', wording: 'Add tag “smoke”', sent: ['smoke'] },
  { label: 'inner spaces kept', entry: 'api  v2', wording: 'Add tag “api  v2”', sent: ['api  v2'] },
  { label: 'only the comma separates', entry: 'smoke sanity, a;b', wording: 'Add tags “smoke sanity”, “a;b”', sent: ['smoke sanity', 'a;b'] },
  { label: 'a reserved tag with spaces and a trailing comma', entry: ' Smoke ,', wording: 'Add tag “smoke”', sent: ['smoke'] },
] as const;

export const CEILING_MESSAGE = 'You can bulk-edit at most 200 Tests at a time. Deselect 1 to continue.';

export const CEILING_EXAMPLES = [
  { count: 201, available: false, message: CEILING_MESSAGE },
  { count: 200, available: true, message: null },
  { count: 199, available: true, message: null },
  { count: 1, available: true, message: null },
  { count: 0, available: false, message: null },
] as const;

export const PAIRWISE_SEEDS: TestSeed[] = [
  { title: TITLES.login },
  { title: TITLES.wishlist },
  { title: TITLES.profilePhoto, tags: ['Login'] },
  { title: TITLES.cart, tags: ['smoke'] },
  { title: TITLES.orderHistory, tags: tagRange('p', 19) },
  { title: TITLES.invoice, tags: tagRange('i', 20) },
  { title: TITLES.guestCheckout, tags: ['api'] },
];

export const PAIRWISE_ROWS = [
  { title: TITLES.login, hidden: false, mode: 'add', tag: 'smoke', changed: 1, unchanged: 0, refused: 0 },
  { title: TITLES.wishlist, hidden: true, mode: 'remove', tag: 'Login', changed: 0, unchanged: 1, refused: 0 },
  { title: TITLES.profilePhoto, hidden: false, mode: 'add', tag: 'Login', changed: 0, unchanged: 1, refused: 0 },
  { title: TITLES.cart, hidden: true, mode: 'remove', tag: 'smoke', changed: 1, unchanged: 0, refused: 0 },
  { title: TITLES.orderHistory, hidden: true, mode: 'add', tag: 'newtag', changed: 1, unchanged: 0, refused: 0 },
  { title: TITLES.orderHistory, hidden: false, mode: 'remove', tag: 'regression', changed: 0, unchanged: 1, refused: 0 },
  { title: TITLES.invoice, hidden: true, mode: 'add', tag: 'sanity', changed: 0, unchanged: 0, refused: 1 },
  { title: TITLES.invoice, hidden: false, mode: 'remove', tag: 'Login', changed: 0, unchanged: 1, refused: 0 },
] as const;

export async function snapshotTests(owner: ApiFixture, tests: Record<string, SeededTest>): Promise<{ tags: string[], version: number }[]> {
  const states: { tags: string[], version: number }[] = [];
  for (const listed of Object.values(tests)) {
    states.push(await owner.tests.getTestState(listed.id));
  }
  return states;
}
