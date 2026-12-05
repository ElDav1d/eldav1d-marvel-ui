import '@testing-library/jest-dom';

import { beforeEach, expect } from 'vitest';
import * as axeMatchers from 'vitest-axe/matchers';

expect.extend(axeMatchers);

beforeEach(() => {
  document.head.innerHTML = '<title>Test</title>';
});
