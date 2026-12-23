import type { TestSeed } from '@data/types';

export const ADD_CASE = {
  tag: 'smoke',
  seeds: [
    { title: 'Untagged Test' },
    { title: 'Test already tagged smoke', tags: ['smoke'] },
    { title: 'Test tagged login', tags: ['login'] },
  ] satisfies TestSeed[],
} as const;

export const REMOVE_CASE = {
  tag: 'regression',
  seeds: [
    { title: 'Test tagged regression and api', tags: ['regression', 'api'] },
    { title: 'Test tagged api', tags: ['api'] },
  ] satisfies TestSeed[],
} as const;
