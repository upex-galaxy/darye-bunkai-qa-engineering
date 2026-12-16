import { DataFactory } from '@data/DataFactory';

export type StoryKey = 'us104' | 'us118' | 'us127' | 'us090' | 'savedCards';
export type ModuleKey = 'checkout' | 'search';

export interface StoryDefinition {
  externalId: string | null
  title: string
  module: ModuleKey
  criteria: string[]
  archived: boolean
}

export const MODULE_NAMES: Record<ModuleKey, string> = {
  checkout: 'Checkout',
  search: 'Search',
};

export const STORIES: Record<StoryKey, StoryDefinition> = {
  us104: {
    externalId: 'US-104',
    title: 'Password reset',
    module: 'checkout',
    criteria: ['Reset link expires after first use'],
    archived: false,
  },
  us118: {
    externalId: 'US-118',
    title: 'Cart totals',
    module: 'checkout',
    criteria: ['Cart total sums every line item', 'Cart total applies the coupon discount'],
    archived: false,
  },
  us127: {
    externalId: 'US-127',
    title: 'Weekly digests',
    module: 'search',
    criteria: ['Digest is sent every Monday'],
    archived: false,
  },
  us090: {
    externalId: 'US-090',
    title: 'Guest checkout',
    module: 'checkout',
    criteria: [],
    archived: true,
  },
  savedCards: {
    externalId: null,
    title: 'Saved cards',
    module: 'search',
    criteria: ['Card number is stored masked'],
    archived: false,
  },
};

export const FOREIGN_STORY = { externalId: 'US-300', title: 'Refunds' } as const;

export const OTHER_WORKSPACE = {
  projectName: 'Ravi Lab',
  moduleName: 'Roadmap',
  story: { externalId: 'US-900', title: 'Secret roadmap' },
} as const;

export const NO_STORY_SELECTED = {
  heading: 'Select a user story',
  body: 'Pick a user story above to see its evidence chain.',
} as const;

export const MISSING_STORY_ID = '5b0f6f0e-6f7f-4b1e-9d0a-3f1a2c4d5e6f';

export function storyLabel(key: StoryKey): string {
  const story = STORIES[key];
  return story.externalId ? `${story.externalId} ${story.title}` : story.title;
}

export function seededTestTitle(key: StoryKey): string {
  return `${DataFactory.runPrefix} ${STORIES[key].title} test`;
}

export function chainCountsText(key: StoryKey): string {
  const criteria = STORIES[key].criteria.length;
  return `${criteria} ACs · ${criteria} ATCs · 1 tests · 1 runs · 0 defects`;
}

export interface SeededStory {
  id: string
  key: StoryKey
  label: string
  criterionIds: string[]
}

export interface StorefrontSeed {
  workspaceId: string
  projectId: string
  projectSlug: string
  moduleIds: Record<ModuleKey, string>
  stories: Record<StoryKey, SeededStory>
}

export interface OtherProjectSeed {
  projectId: string
  storyId: string
}

export interface OtherWorkspaceSeed {
  workspaceId: string
  projectId: string
  storyId: string
}
