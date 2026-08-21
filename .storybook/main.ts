import type {StorybookConfig} from '@storybook/react-vite'
import remarkGfm from 'remark-gfm'

const vitePluginsToRemove = ['@mdx-js/rollup']
const config: StorybookConfig = {
  stories: [
    '../docs/**/*.mdx',
    '../src/**/*.doc.mdx',
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],

  staticDirs: ['../public'],

  addons: [
    '@storybook/addon-links',
    'storybook-dark-mode',
    {
      name: '@storybook/addon-docs',
      options: {
        mdxPluginOptions: {mdxCompileOptions: {remarkPlugins: [remarkGfm]}},
      },
    },
  ],

  framework: {
    name: '@storybook/react-vite',
    options: {},
  },

  core: {
    disableTelemetry: true,
    builder: '@storybook/builder-vite',
  },

  viteFinal: (config) => {
    // Some of our own plugins have to be removed, because storybook will
    // put their own versions of them on top.
    config.plugins = config.plugins?.filter((plugin) => {
      if (typeof plugin === 'object') {
        if (vitePluginsToRemove.indexOf((plugin as any).name || '') >= 0) {
          return false
        }
      }
      return true
    })
    return config
  },

  typescript: {
    // The TypeScript docgen Vite plugin currently assumes the pre-TypeScript
    // 7 default module shape (`typescript.default.sys`). Use Storybook's
    // Babel-based parser until that plugin supports TypeScript 7.
    reactDocgen: 'react-docgen',
  },

  docs: {},
}
export default config
