import type { TestCredentials } from '@data/types';

import { DataFactory } from '@DataFactory';

export function withWrongPassword(credentials: TestCredentials): TestCredentials {
  const { password } = DataFactory.createCredentials();
  return { email: credentials.email, password: password === credentials.password ? `${password}x` : password };
}
