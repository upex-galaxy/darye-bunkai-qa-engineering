import type { SettledResult } from '@steps/LatestResultSteps';

export const ATC_TITLE = {
  expiredPromo: 'Apply an expired promo code',
  stackablePromo: 'Apply a stackable promo code',
  overCartLimit: 'Apply a promo code over the cart limit',
  malformedPromo: 'Reject a malformed promo code',
  removePromo: 'Remove a promo code',
  discountLine: 'Show the discount line',
  loyaltyCode: 'Apply a loyalty code',
  giftCode: 'Apply a gift code',
  payWithSavedCard: 'Pay with a saved card',
  promoFromLink: 'Apply a promo code from a link',
  promoFromQr: 'Apply a promo code from a QR code',
  longCart: 'Apply a promo code to a long cart',
  nestedParentProbe: 'Nested parent probe',
  rejectExpiredEuros: 'Reject an expired code in euros',
  archivedProbe: 'Archived probe in euros',
  archivedOnlyProbe: 'Archived-only probe',
} as const;

export const PROJECT_NAME = {
  matrix: 'Latest Results Matrix',
  chips: 'Latest Results Chips',
} as const;

export interface SeverityPair {
  story: string
  first: SettledResult
  second: SettledResult
  shown: 'Fail' | 'Blocked' | 'Running' | 'Unrun' | 'Skipped' | 'Pass'
}

export const SEVERITY_PAIRS: SeverityPair[] = [
  { story: 'Pair 1', first: 'passed', second: 'skipped', shown: 'Skipped' },
  { story: 'Pair 2', first: 'skipped', second: 'unrun', shown: 'Unrun' },
  { story: 'Pair 3', first: 'unrun', second: 'running', shown: 'Running' },
  { story: 'Pair 4', first: 'running', second: 'blocked', shown: 'Blocked' },
  { story: 'Pair 5', first: 'blocked', second: 'failed', shown: 'Fail' },
  { story: 'Pair 6', first: 'passed', second: 'failed', shown: 'Fail' },
];

export const CHIP_ROWS = [
  { chip: 'fail', listed: 1, titles: [ATC_TITLE.expiredPromo] },
  { chip: 'blocked', listed: 1, titles: [ATC_TITLE.payWithSavedCard] },
  { chip: 'unrun', listed: 1, titles: [ATC_TITLE.malformedPromo] },
] as const;

export const NEWEST_RUN_ROWS = [
  { atc: ATC_TITLE.loyaltyCode, first: 'passed', second: 'failed', shown: 'Fail' },
  { atc: ATC_TITLE.giftCode, first: 'failed', second: 'passed', shown: 'Pass' },
] as const;

export const BACKDATED_ROWS = [
  { atc: ATC_TITLE.promoFromLink, duration: 60, shown: 'Pass' },
  { atc: ATC_TITLE.promoFromQr, duration: 7200, shown: 'Fail' },
] as const;

export const LONG_CHAIN_POSITIONS = 501;
