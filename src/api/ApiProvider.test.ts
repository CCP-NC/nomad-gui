import axios from 'axios'
import {describe, expect, it, vi} from 'vitest'

import {methodWithBody} from './ApiProvider'

vi.mock('axios', () => ({
  default: {post: vi.fn()},
  isAxiosError: vi.fn(() => false),
}))

describe('methodWithBody loading state', () => {
  it('does not update global loading for noLoading requests', async () => {
    vi.mocked(axios.post).mockResolvedValue({data: {ok: true}} as never)
    const setLoading = vi.fn()

    await methodWithBody('post', '/archive/query', {}, setLoading, null, {
      noLoading: true,
    })

    expect(setLoading).not.toHaveBeenCalled()
  })

  it('retains global loading updates for normal post requests', async () => {
    vi.mocked(axios.post).mockResolvedValue({data: {ok: true}} as never)
    const setLoading = vi.fn()

    await methodWithBody('post', '/archive/query', {}, setLoading, null)

    expect(setLoading).toHaveBeenNthCalledWith(1, true)
    expect(setLoading).toHaveBeenNthCalledWith(2, false)
  })
})
