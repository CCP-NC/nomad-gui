import {renderHook, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import useFileContents from './useFileContents'

const getMock = vi.fn()
const apiMockInstance = {get: getMock}

vi.mock('../../hooks/useApi', () => ({
  __esModule: true,
  default: () => apiMockInstance,
}))

describe('useFileContents', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('should return null initially', () => {
    const {result} = renderHook(() => useFileContents(null))
    expect(result.current.data).toBeNull()
    expect(result.current.loading).toBe(false)
    expect(getMock).not.toHaveBeenCalled()
  })

  it('should fetch and return file contents', async () => {
    const fileContent = 'Hello, World!'
    const filename = 'test.txt'
    getMock.mockResolvedValueOnce(fileContent)

    const {result, unmount} = renderHook(() => useFileContents(filename))

    await waitFor(() => {
      expect(result.current.data).toBe(fileContent)
      expect(result.current.loading).toBe(false)
    })

    expect(getMock).toHaveBeenCalledTimes(1)
    const [calledPath, axiosCfg, opts] = getMock.mock.calls[0]
    expect(calledPath).toBe(filename)
    expect(axiosCfg?.responseType).toBe('text')
    expect(axiosCfg?.signal).toBeDefined()
    expect(opts?.noLoading).toBe(true)

    unmount()
  })

  it('should handle fetch errors', async () => {
    const consoleErr = vi.spyOn(console, 'error').mockImplementation(() => {})
    getMock.mockRejectedValueOnce(new Error('Failed to fetch'))

    const {result, unmount} = renderHook(() => useFileContents('test.txt'))

    await waitFor(() => {
      expect(result.current.data).toBeNull()
      expect(result.current.loading).toBe(false)
    })

    expect(getMock).toHaveBeenCalledTimes(1)
    consoleErr.mockRestore()
    unmount()
  })

  it('should abort fetch when component unmounts', async () => {
    const abortSpy = vi.spyOn(AbortController.prototype, 'abort')

    const {unmount} = renderHook(() => useFileContents('test.txt'))

    await waitFor(() => expect(getMock).toHaveBeenCalledTimes(1))

    unmount()

    expect(abortSpy).toHaveBeenCalledTimes(1)
  })
})
