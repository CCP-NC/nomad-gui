import {describe, expect, it} from 'vitest'

import {formatActionShortcut, formatShortcut, isMac} from './index'

describe('formatShortcut', () => {
  describe('Mac formatting', () => {
    it('formats single modifier shortcuts on Mac', () => {
      expect(formatShortcut('mod+s', {isMac: true})).toBe('⌘S')
      expect(formatShortcut('ctrl+k', {isMac: true})).toBe('⌃K')
      expect(formatShortcut('alt+f', {isMac: true})).toBe('⌥F')
      expect(formatShortcut('shift+tab', {isMac: true})).toBe('⇧Tab')
    })

    it('formats multi-modifier shortcuts on Mac without plus', () => {
      expect(formatShortcut('mod+shift+z', {isMac: true})).toBe('⌘⇧Z')
      expect(formatShortcut('ctrl+alt+delete', {isMac: true})).toBe('⌃⌥Delete')
    })

    it('formats array of shortcuts picking the primary on Mac', () => {
      expect(formatShortcut(['mod+shift+z', 'mod+y'], {isMac: true})).toBe(
        '⌘⇧Z',
      )
    })

    it('formats special keys on Mac', () => {
      expect(formatShortcut('enter', {isMac: true})).toBe('↵')
      expect(formatShortcut('escape', {isMac: true})).toBe('Esc')
      expect(formatShortcut('backspace', {isMac: true})).toBe('⌫')
    })
  })

  describe('Windows / Linux formatting', () => {
    it('formats single modifier shortcuts on Windows/Linux', () => {
      expect(formatShortcut('mod+s', {isMac: false})).toBe('Ctrl+S')
      expect(formatShortcut('ctrl+k', {isMac: false})).toBe('Ctrl+K')
      expect(formatShortcut('alt+f', {isMac: false})).toBe('Alt+F')
      expect(formatShortcut('shift+tab', {isMac: false})).toBe('Shift+Tab')
    })

    it('formats multi-modifier shortcuts on Windows/Linux with plus', () => {
      expect(formatShortcut('mod+shift+z', {isMac: false})).toBe('Ctrl+Shift+Z')
      expect(formatShortcut('ctrl+alt+del', {isMac: false})).toBe(
        'Ctrl+Alt+Del',
      )
    })

    it('formats array of shortcuts picking the primary on Windows/Linux', () => {
      expect(formatShortcut(['mod+shift+z', 'mod+y'], {isMac: false})).toBe(
        'Ctrl+Shift+Z',
      )
    })

    it('formats special keys on Windows/Linux', () => {
      expect(formatShortcut('enter', {isMac: false})).toBe('Enter')
      expect(formatShortcut('escape', {isMac: false})).toBe('Esc')
      expect(formatShortcut('backspace', {isMac: false})).toBe('Backspace')
    })
  })

  describe('formatActionShortcut', () => {
    it('formats existing core actions properly', () => {
      expect(formatActionShortcut('archive.save', {isMac: true})).toBe('⌘S')
      expect(formatActionShortcut('archive.save', {isMac: false})).toBe(
        'Ctrl+S',
      )
      expect(formatActionShortcut('archive.undo', {isMac: true})).toBe('⌘Z')
      expect(formatActionShortcut('archive.undo', {isMac: false})).toBe(
        'Ctrl+Z',
      )
      expect(formatActionShortcut('archive.redo', {isMac: true})).toBe('⌘⇧Z')
      expect(formatActionShortcut('archive.redo', {isMac: false})).toBe(
        'Ctrl+Shift+Z',
      )
    })

    it('returns empty string for non-existent actions', () => {
      expect(formatActionShortcut('non.existent')).toBe('')
    })
  })

  describe('isMac', () => {
    it('returns a boolean based on environment', () => {
      expect(typeof isMac()).toBe('boolean')
    })
  })
})
