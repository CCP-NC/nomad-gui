import {fixupPluginRules} from '@eslint/compat'
import {FlatCompat} from '@eslint/eslintrc'
import js from '@eslint/js'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import {defineConfig} from 'eslint/config'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all,
})

export default defineConfig([
  {
    extends: compat.extends(
      'eslint:recommended',
      'plugin:react/recommended',
      'plugin:@typescript-eslint/recommended',
      'plugin:mdx/recommended',
      'prettier',
      'plugin:storybook/recommended',
    ),

    plugins: {
      react,
      'react-hooks': fixupPluginRules(reactHooks),
      'react-refresh': reactRefresh,
    },

    settings: {
      'mdx/code-blocks': false,
      'mdx/language-mapper': {},

      react: {
        version: 'detect',
      },

      'typescript.format.insertSpaceAfterOpeningAndBeforeClosingNonemptyBraces': false,
    },

    rules: {
      semi: ['error', 'never'],

      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          ignoreRestSiblings: true,
        },
      ],

      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',
      'react/prop-types': 0,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': 'warn',
      'no-console': 1,

      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@mui/*/*/*'],
              message: 'Avoid deep imports from MUI.',
            },
            {
              group: ['@mui/icons-material', '@mui/icons-material/*'],
              message:
                'Import icons from src/components/misc/icons.tsx instead.',
            },
          ],
        },
      ],
    },
  },
])
