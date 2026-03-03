import type {StorybookConfig} from '@storybook/react-vite'
import remarkGfm from 'remark-gfm'

const vitePluginsToRemove = ['@mdx-js/rollup']
const excludedLibraries = ['material-react-table']
const config: StorybookConfig = {
  stories: [
    '../docs/**/*.mdx',
    '../src/**/*.doc.mdx',
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],

  staticDirs: ['../public'],

  addons: [
    '@storybook/addon-links',
    '@storybook/addon-themes',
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
    if (config.resolve) {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@tanstack/react-router': import.meta
          .resolve('../__mocks__/@tanstack/react-router'),
      }
    }
    return config
  },

  typescript: {
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      shouldRemoveUndefinedFromOptional: true,
      propFilter: (prop) => {
        const exclude_prop =
          prop.declarations?.some((declaration) =>
            excludedLibraries.some((excludedLib) =>
              declaration.fileName.includes(excludedLib),
            ),
          ) ?? false
        return !exclude_prop
      },
    },
  },

  docs: {},
}
export default config
