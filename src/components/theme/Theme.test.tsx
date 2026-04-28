import {Button, Typography, useMediaQuery, useTheme} from '@mui/material'
import {fireEvent, render, renderHook, screen} from '@testing-library/react'
import {useCallback} from 'react'
import {vi} from 'vitest'

import logoSquareDark from '../../assets/nomad_logo_square_dark.svg'
import logoSquareLight from '../../assets/nomad_logo_square_light.svg'
import {LocalStorageProvider} from '../localStorage/LocalStorageProvider'
import {useLocalStorage} from '../localStorage/useLocalStorage'
import {PreferencesStorage} from '../userStorage/StorageBackend'
import {Preferences} from '../userStorage/schema'
import {getByPath, setByPath, unsetByPath} from '../userStorage/utils'
import Theme, {Logo} from './Theme'
import {lightTheme} from './themeOptions'

vi.mock('@mui/material', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@mui/material')>()),
  useMediaQuery: vi.fn().mockReturnValue(true),
}))

vi.mock('../routing/Link', () => ({
  default: ({children}: {children: React.ReactNode}) => <div>{children}</div>,
}))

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

describe('Theme', async () => {
  it('renders something in the theme', () => {
    vi.mocked(useMediaQuery).mockReturnValueOnce(true)
    render(
      <LocalStorageProvider>
        <Theme>
          <Typography variant='h1' color='primary'>
            Content
          </Typography>
        </Theme>
      </LocalStorageProvider>,
    )
    const content = screen.getByText('Content')
    expect(content).toBeInTheDocument()
    expect(content).toHaveStyle(
      `font-family: ${lightTheme.typography.h1.fontFamily}`,
    )
  })
  it('provides light color mode', () => {
    vi.mocked(useMediaQuery).mockReturnValueOnce(true)
    const wrapper = ({children}: {children: React.ReactNode}) => (
      <LocalStorageProvider>
        <Theme>{children}</Theme>
      </LocalStorageProvider>
    )
    const {result} = renderHook(() => useTheme(), {wrapper})
    expect(result.current.palette.mode).toBe('light')
  })
  it('provides dark color mode', () => {
    vi.mocked(useMediaQuery).mockReturnValueOnce(false)
    const wrapper = ({children}: {children: React.ReactNode}) => (
      <LocalStorageProvider>
        <Theme>{children}</Theme>
      </LocalStorageProvider>
    )
    const {result} = renderHook(() => useTheme(), {wrapper})
    expect(result.current.palette.mode).toBe('dark')
  })
  it('defaults to auto (system) when no explicit mode is stored', () => {
    vi.mocked(useMediaQuery).mockReturnValueOnce(false)
    const storage = new MemoryStorage()
    const wrapper = ({children}: {children: React.ReactNode}) => (
      <LocalStorageProvider storage={storage}>
        <Theme>{children}</Theme>
      </LocalStorageProvider>
    )
    const {result} = renderHook(() => useTheme(), {wrapper})
    expect(result.current.palette.mode).toBe('dark')
  })
  it('remembers explicit user mode across remounts', () => {
    vi.mocked(useMediaQuery).mockReturnValueOnce(false)
    const storage = new MemoryStorage()
    storage.set('appearance.theme', 'light')
    const wrapper = ({children}: {children: React.ReactNode}) => (
      <LocalStorageProvider storage={storage}>
        <Theme>{children}</Theme>
      </LocalStorageProvider>
    )
    const {result, unmount} = renderHook(() => useTheme(), {wrapper})
    expect(result.current.palette.mode).toBe('light')
    unmount()
    const {result: remounted} = renderHook(() => useTheme(), {wrapper})
    expect(remounted.current.palette.mode).toBe('light')
  })
  it('toggles color mode', () => {
    vi.mocked(useMediaQuery).mockReturnValueOnce(true)
    const storage = new MemoryStorage()

    function ColorModeToggle() {
      const [storedMode, setStoredMode] =
        useLocalStorage<string>('appearance.theme')
      const current = storedMode ?? 'light'
      const handleToggle = useCallback(() => {
        setStoredMode(current === 'light' ? 'dark' : 'light')
      }, [current, setStoredMode])
      return <Button onClick={handleToggle}>Toggle</Button>
    }

    render(
      <LocalStorageProvider storage={storage}>
        <Theme>
          <ColorModeToggle />
          <Typography variant='h1' color='primary'>
            Content
          </Typography>
          <Logo respectColorMode />
        </Theme>
      </LocalStorageProvider>,
    )
    const button = screen.getByRole('button')
    const content = screen.getByText('Content')
    const logo = screen.getByRole('img')
    expect(button).toBeInTheDocument()
    expect(content).toBeInTheDocument()
    // expect(content).toHaveStyle(`color: ${lightTheme.palette.primary.main}`)
    expect(logo).toHaveAttribute('src', logoSquareLight)
    fireEvent.click(button)
    // expect(content).toHaveStyle(`color: ${darkTheme.palette.primary.main}`)
    expect(logo).toHaveAttribute('src', logoSquareDark)
    fireEvent.click(button)
    // expect(content).toHaveStyle(`color: ${lightTheme.palette.primary.main}`)
    expect(logo).toHaveAttribute('src', logoSquareLight)
  })
})
