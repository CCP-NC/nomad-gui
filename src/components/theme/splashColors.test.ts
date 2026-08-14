import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'

import {darkTheme, lightTheme} from './themeOptions'

/**
 * The boot splash screen in `index.html` paints before the JS bundle loads, so
 * its background colors are hard-coded there rather than read from the theme.
 * These tests assert those hard-coded values stay in sync with the MUI themes'
 * `background.default`, so the two never silently drift apart.
 */
const indexHtml = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8')
const splashBootstrapScript = indexHtml.match(
  /<script>\s*([\s\S]*?)\s*<\/script>/,
)?.[1]

function splashBackgroundColor(mode: 'light' | 'dark'): string {
  const match = indexHtml.match(
    new RegExp(
      `data-splash-theme='${mode}'\\]\\s*#splash\\s*\\{[^}]*?background-color:\\s*([^;]+);`,
    ),
  )
  if (!match) {
    throw new Error(`No splash background-color found for the '${mode}' theme`)
  }
  return match[1].trim().toLowerCase()
}

function splashLogoUrls(baseUrl: string) {
  if (!splashBootstrapScript) {
    throw new Error('No splash bootstrap script found in index.html')
  }

  document.documentElement.removeAttribute('data-splash-theme')
  document.documentElement.removeAttribute('style')
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({matches: true}),
  })
  window.eval(splashBootstrapScript.replace('%BASE_URL%', baseUrl))

  return {
    light: document.documentElement.style.getPropertyValue(
      '--splash-logo-light',
    ),
    dark: document.documentElement.style.getPropertyValue('--splash-logo-dark'),
  }
}

describe('splash screen background colors', () => {
  it('match the light theme background.default', () => {
    expect(splashBackgroundColor('light')).toBe(
      String(lightTheme.palette.background.default).toLowerCase(),
    )
  })

  it('match the dark theme background.default', () => {
    expect(splashBackgroundColor('dark')).toBe(
      String(darkTheme.palette.background.default).toLowerCase(),
    )
  })
})

describe('splash screen logo URLs', () => {
  it.each([
    {
      baseUrl: '/',
      expectedPrefix: '',
    },
    {
      // Replacing `/prefix-to-replace` with `/` in the deployed build can
      // temporarily leave Vite's trailing slash doubled.
      baseUrl: '//',
      expectedPrefix: '',
    },
    {
      baseUrl: '/develop/',
      expectedPrefix: '/develop',
    },
    {
      baseUrl: '/test/',
      expectedPrefix: '/test',
    },
  ])('uses the configured $baseUrl base', ({baseUrl, expectedPrefix}) => {
    expect(splashLogoUrls(baseUrl)).toEqual({
      light: `url("${expectedPrefix}/nomad_logo_square_light.svg")`,
      dark: `url("${expectedPrefix}/nomad_logo_square_dark.svg")`,
    })
  })
})
