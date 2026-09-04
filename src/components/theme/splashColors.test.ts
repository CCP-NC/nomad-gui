import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'

import {darkTheme, lightTheme} from './themeOptions'

/**
 * `index.html` paints before the JS bundle loads, so its colors are hard-coded
 * rather than imported. These tests assert those copies stay in sync with their
 * sources: the MUI themes for backgrounds, the logo assets for brand colors.
 */
const indexHtml = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8')

function readAsset(mode: 'light' | 'dark'): string {
  return readFileSync(
    resolve(process.cwd(), `src/assets/nomad_logo_full_${mode}.svg`),
    'utf-8',
  )
}

/** The `#splash` rule block for one theme, which holds all its colors. */
function splashRule(mode: 'light' | 'dark'): string {
  const match = indexHtml.match(
    new RegExp(`data-splash-theme='${mode}'\\]\\s*#splash\\s*\\{([^}]*)\\}`),
  )
  if (!match) {
    throw new Error(`No #splash rule found for the '${mode}' theme`)
  }
  return match[1]
}

function splashDeclaration(mode: 'light' | 'dark', property: string): string {
  const match = splashRule(mode).match(
    new RegExp(`(?:^|;|\\s)${property}:\\s*([^;]+);`),
  )
  if (!match) {
    throw new Error(`No ${property} found for the '${mode}' theme`)
  }
  return match[1].trim().toLowerCase()
}

/**
 * The brand colors as the logo assets declare them. The dot is read from the
 * lone `<circle>` rather than whatever is drawn on top, because the dark asset
 * carries a redundant duplicate of it (`path1721`, an editor leftover).
 */
function assetColors(mode: 'light' | 'dark') {
  const asset = readAsset(mode)
  const dot = asset.match(/<circle[\s\S]*?fill:(#[0-9a-f]+)/i)?.[1]
  const mark = asset.match(
    /<path[\s\S]*?d="m 167\.6,398\.5[\s\S]*?fill:(#[0-9a-f]+)/i,
  )?.[1]
  if (!dot || !mark) {
    throw new Error(`Could not read the brand colors from the ${mode} logo`)
  }
  return {dot: dot.toLowerCase(), mark: mark.toLowerCase()}
}

describe('splash screen background colors', () => {
  it('match the light theme background.default', () => {
    expect(splashDeclaration('light', 'background-color')).toBe(
      String(lightTheme.palette.background.default).toLowerCase(),
    )
  })

  it('match the dark theme background.default', () => {
    expect(splashDeclaration('dark', 'background-color')).toBe(
      String(darkTheme.palette.background.default).toLowerCase(),
    )
  })
})

describe('splash screen logo colors', () => {
  it.each(['light', 'dark'] as const)(
    'match the %s logo asset',
    (mode: 'light' | 'dark') => {
      expect({
        dot: splashDeclaration(mode, '--splash-dot'),
        mark: splashDeclaration(mode, '--splash-mark'),
      }).toEqual(assetColors(mode))
    },
  )
})
