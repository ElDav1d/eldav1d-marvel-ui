import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/react-vite';

const libDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../lib');

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../lib/**/*.stories.@(js|jsx|mjs|ts|tsx)'],

  addons: [
    '@storybook/addon-onboarding',
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@chromatic-com/storybook',
    '@storybook/addon-interactions',
    '@storybook/addon-a11y',
  ],

  framework: {
    name: '@storybook/react-vite',
    options: {},
  },

  docs: {},

  typescript: {
    reactDocgen: 'react-docgen-typescript',
  },

  // Two fixes for `storybook build`:
  // - Drop the library build plugins (type emission to ./dist), which fail
  //   because Storybook writes to another output dir.
  // - Resolve the bare `lib/...` imports used by some stories (tsconfig baseUrl).
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    resolve: {
      ...viteConfig.resolve,
      alias: { ...(viteConfig.resolve?.alias as Record<string, string>), lib: libDir },
    },
    plugins: (viteConfig.plugins ?? []).flat().filter((plugin) => {
      const name = plugin && 'name' in plugin ? plugin.name : '';
      return name !== 'typescript' && name !== 'vite:dts';
    }),
  }),
};
export default config;
