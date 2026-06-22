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
