import { render } from '@testing-library/react';
import { composeStories } from '@storybook/react';
import type { Meta, StoryFn } from '@storybook/react';
import { configureAxe } from 'vitest-axe';
import * as matchers from 'vitest-axe/matchers';
import { expect, describe, it } from 'vitest';

expect.extend(matchers);

// jsdom has no layout engine and no real styles, so axe cannot compute
// colors there. `color-contrast` is disabled globally for that reason;
// the Storybook a11y panel is where contrast gets checked.
const axe = configureAxe({ rules: { 'color-contrast': { enabled: false } } });

// Known violations, excluded per story and per rule.
// key: `<story title> / <story name>`, value: axe rule ids to skip.
const knownViolations: Record<string, string[]> = {};

type StoryModule = { default: Meta } & Record<string, unknown>;

const modules = import.meta.glob<StoryModule>('../**/__stories__/*.stories.{ts,tsx}', {
  eager: true,
});

describe('stories have no axe violations', () => {
  for (const [path, module] of Object.entries(modules)) {
    const stories = composeStories(module as never) as Record<
      string,
      StoryFn & { storyName?: string }
    >;
    const title = module.default.title ?? path;

    for (const [exportName, Story] of Object.entries(stories)) {
      const key = `${title} / ${exportName}`;

      it(key, async () => {
        const { container } = render(<Story />);
        const skipped = knownViolations[key] ?? [];
        const results = await axe(container, {
          rules: Object.fromEntries(skipped.map((rule) => [rule, { enabled: false }])),
        });
        expect(results).toHaveNoViolations();
      });
    }
  }
});
