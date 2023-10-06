import type {StorybookConfig} from '@storybook/react-vite'

const vitePluginsToRemove = ['@mdx-js/rollup']

const config: StorybookConfig = {
  stories: [
    '../docs/**/*.mdx',
    '../src/**/*.doc.mdx',
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@storybook/addon-onboarding',
    '@storybook/addon-interactions',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  docs: {
    autodocs: 'tag',
  },
  core: {disableTelemetry: true},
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
}
export default config
