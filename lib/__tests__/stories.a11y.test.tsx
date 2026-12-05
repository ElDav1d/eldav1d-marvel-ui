import { render } from '@testing-library/react';
import { composeStories, type Meta, type StoryFn } from '@storybook/react';
import { configureAxe, type AxeMatchers } from 'vitest-axe';
import { expect, describe, it } from 'vitest';

// The matcher itself is registered in setupTest.ts. vitest-axe only types it
// for the legacy `Vi` namespace, so it is declared here for vitest's types.
declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  interface Assertion<T = any> extends AxeMatchers {}
}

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
