import {act, render, renderHook} from '@testing-library/react'
import {ReactNode} from 'react'
import {vi} from 'vitest'

import SnackbarProvider from './SnackbarProvider'
import {useSnackbar} from './useSnackbar'

const wrapper = (maxSnackbars?: number) => {
  const Wrapper = ({children}: {children: ReactNode}) => (
    <SnackbarProvider maxSnackbars={maxSnackbars}>{children}</SnackbarProvider>
  )
  return Wrapper
}

describe('SnackbarProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should add snackbar to state when showSnackbar is called', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    act(() => {
      result.current.showSnackbar('Test message')
    })

    expect(result.current.snackbars).toHaveLength(1)
    expect(result.current.snackbars[0].message).toBe('Test message')
  })

  it('should set correct variant on snackbar', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    act(() => {
      result.current.showSnackbar('Error message', {variant: 'error'})
    })

    expect(result.current.snackbars[0].variant).toBe('error')
  })

  it('should show error message when showError is called with Error instance', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    act(() => {
      result.current.showError(new Error('This is an error'))
    })

    expect(result.current.snackbars).toHaveLength(1)
    expect(result.current.snackbars[0].message).toBe('This is an error')
    expect(result.current.snackbars[0].variant).toBe('error')
  })

  it('should show error message when showError is called with string', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})
    act(() => {
      result.current.showError('This is a string error')
    })
    expect(result.current.snackbars).toHaveLength(1)
    expect(result.current.snackbars[0].message).toBe('This is a string error')
    expect(result.current.snackbars[0].variant).toBe('error')
  })
  it('should show generic error message when showError is called with unknown type', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    act(() => {
      result.current.showError(42)
    })

    expect(result.current.snackbars).toHaveLength(1)
    expect(result.current.snackbars[0].message).toBe(
      'An unknown error occurred.',
    )
    expect(result.current.snackbars[0].variant).toBe('error')
  })

  it('should use info as default variant', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    act(() => {
      result.current.showSnackbar('Info message')
    })

    expect(result.current.snackbars[0].variant).toBe('info')
  })

  it('should return unique id when showSnackbar is called', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    let id1: string, id2: string
    act(() => {
      id1 = result.current.showSnackbar('Message 1')
      id2 = result.current.showSnackbar('Message 2')
    })

    expect(id1!).toBeDefined()
    expect(id2!).toBeDefined()
    expect(id1!).not.toBe(id2!)
  })

  it('should limit snackbars to maxSnackbars prop', () => {
    const maxSnackbars = 2
    const {result} = renderHook(() => useSnackbar(), {
      wrapper: wrapper(maxSnackbars),
    })

    act(() => {
      for (let i = 1; i <= 5; i++) {
        result.current.showSnackbar(`Message ${i}`, {duration: 0})
      }
    })

    expect(result.current.snackbars).toHaveLength(maxSnackbars)
    expect(result.current.snackbars[0].message).toBe('Message 4')
    expect(result.current.snackbars[1].message).toBe('Message 5')
  })

  it('should use default maxSnackbars of 5', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    act(() => {
      for (let i = 1; i <= 7; i++) {
        result.current.showSnackbar(`Message ${i}`, {duration: 0})
      }
    })

    expect(result.current.snackbars).toHaveLength(5)
    expect(result.current.snackbars[0].message).toBe('Message 3')
    expect(result.current.snackbars[4].message).toBe('Message 7')
  })

  it('should remove snackbar when dismissSnackbar is called', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    let id: string
    act(() => {
      id = result.current.showSnackbar('Dismissable message', {duration: 0})
    })

    expect(result.current.snackbars).toHaveLength(1)

    act(() => {
      result.current.dismissSnackbar(id)
    })

    expect(result.current.snackbars).toHaveLength(0)
  })

  it('should auto-dismiss snackbar after specified duration', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    act(() => {
      result.current.showSnackbar('Auto dismiss message', {duration: 3000})
    })

    expect(result.current.snackbars).toHaveLength(1)

    act(() => {
      vi.advanceTimersByTime(3000)
    })

    expect(result.current.snackbars).toHaveLength(0)
  })

  it('should not auto-dismiss snackbar when duration is 0', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    act(() => {
      result.current.showSnackbar('Persistent message', {duration: 0})
    })

    expect(result.current.snackbars).toHaveLength(1)

    act(() => {
      vi.advanceTimersByTime(10000)
    })

    expect(result.current.snackbars).toHaveLength(1)
  })

  it('should use default duration of 5000ms', () => {
    const {result} = renderHook(() => useSnackbar(), {wrapper: wrapper()})

    act(() => {
      result.current.showSnackbar('Default duration message')
    })

    expect(result.current.snackbars).toHaveLength(1)

    act(() => {
      vi.advanceTimersByTime(4999)
    })

    expect(result.current.snackbars).toHaveLength(1)

    act(() => {
      vi.advanceTimersByTime(1)
    })

    expect(result.current.snackbars).toHaveLength(0)
  })

  it('should throw error when useSnackbar is used outside SnackbarProvider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    const ComponentOutsideProvider = () => {
      useSnackbar()
      return null
    }

    expect(() => render(<ComponentOutsideProvider />)).toThrow(
      'useSnackbar must be used within SnackbarProvider',
    )

    consoleError.mockRestore()
  })
})
