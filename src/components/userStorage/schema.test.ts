import {Preferences, defaultPreferences, validatePreferences} from './schema'

describe('validatePreferences', () => {
  it('returns defaults for null / undefined / non-object', () => {
    expect(validatePreferences(null)).toEqual(defaultPreferences)
    expect(validatePreferences(undefined)).toEqual(defaultPreferences)
    expect(validatePreferences('string')).toEqual(defaultPreferences)
    expect(validatePreferences(42)).toEqual(defaultPreferences)
    expect(validatePreferences([])).toEqual(defaultPreferences)
  })

  it('accepts a well-formed object', () => {
    const input: Preferences = {theme: 'dark', foo: 'bar'}
    expect(validatePreferences(input)).toEqual(input)
  })
})
