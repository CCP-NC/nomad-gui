import {ThemeProvider} from '@mui/material/styles'
import {fireEvent, render, screen} from '@testing-library/react'

import {LocalStorageProvider} from '../localStorage/LocalStorageProvider'
import {PreferencesStorage} from '../userStorage/StorageBackend'
import {Preferences} from '../userStorage/schema'
import {getByPath, setByPath, unsetByPath} from '../userStorage/utils'
import {ThemeSelector} from './ThemeSelector'
import {lightTheme} from './themeOptions'

class MemoryStorage implements PreferencesStorage {
  data: Preferences = {}

  load(): Preferences {
    return {...this.data}
  }

  get<T = unknown>(path: string): T | undefined {
    return getByPath<T>(this.data, path)
  }

  set(path: string, value: unknown): void {
    this.data = setByPath(this.data, path, value)
  }

  unset(path: string): void {
    this.data = unsetByPath(this.data, path)
  }

  save(): void {}
}

function renderSelector(storage: PreferencesStorage) {
  return render(
    // The component styles itself with the custom `status` colors, so it needs
    // one of the app themes.
    <ThemeProvider theme={lightTheme}>
      <LocalStorageProvider storage={storage}>
        <ThemeSelector />
      </LocalStorageProvider>
    </ThemeProvider>,
  )
}

describe('ThemeSelector', () => {
  it('selects auto when no mode is stored', () => {
    renderSelector(new MemoryStorage())

    expect(screen.getByRole('button', {name: 'Auto'})).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', {name: 'Dark'})).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('shows the stored mode as selected', () => {
    const storage = new MemoryStorage()
    storage.set('appearance.theme', 'light')
    renderSelector(storage)

    expect(screen.getByRole('button', {name: 'Light'})).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('stores an explicit mode', () => {
    const storage = new MemoryStorage()
    renderSelector(storage)

    fireEvent.click(screen.getByRole('button', {name: 'Dark'}))

    expect(storage.get('appearance.theme')).toBe('dark')
    expect(screen.getByRole('button', {name: 'Dark'})).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('clears the stored mode when going back to auto', () => {
    const storage = new MemoryStorage()
    storage.set('appearance.theme', 'dark')
    renderSelector(storage)

    fireEvent.click(screen.getByRole('button', {name: 'Auto'}))

    expect(storage.get('appearance.theme')).toBeUndefined()
    expect(screen.getByRole('button', {name: 'Auto'})).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
