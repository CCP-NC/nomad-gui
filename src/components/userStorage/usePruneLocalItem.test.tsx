import {act, renderHook} from '@testing-library/react'
import {ReactNode} from 'react'

import {UserStorageProvider} from './UserStorageProvider'
import {MockAuthProvider} from './testUtils'
import {usePruneLocalItem} from './usePruneLocalItem'
import {PinnedPage, useUserStoragePinned} from './useUserStoragePinned'
import useRecent from './useUserStorageRecent'

function wrapper({children}: {children: ReactNode}) {
  return (
    <MockAuthProvider>
      <UserStorageProvider>{children}</UserStorageProvider>
    </MockAuthProvider>
  )
}

beforeEach(() => {
  localStorage.clear()
})

describe('usePruneLocalItem', () => {
  it('removes the id from both pinned items and recents', () => {
    const {result} = renderHook(
      () => {
        const pinned = useUserStoragePinned<PinnedPage>('projects.pinned')
        const recent = useRecent<PinnedPage>('projects.recent')
        const prune = usePruneLocalItem('projects.pinned', 'projects.recent')
        return {pinned, recent, prune}
      },
      {wrapper},
    )

    const keep = {id: 'keep', label: 'Keep', path: '/projects/keep'}
    const gone = {id: 'gone', label: 'Gone', path: '/projects/gone'}

    act(() => {
      result.current.pinned[1](keep)
      result.current.pinned[1](gone)
      result.current.recent.add('keep', keep)
      result.current.recent.add('gone', gone)
    })

    act(() => result.current.prune('gone'))

    expect(result.current.pinned[0].map((item) => item.id)).toEqual(['keep'])
    expect(result.current.recent.recent.map((item) => item.id)).toEqual([
      'keep',
    ])
  })

  it('does not throw when the id is not present', () => {
    const {result} = renderHook(
      () => usePruneLocalItem('projects.pinned', 'projects.recent'),
      {wrapper},
    )
    expect(() => act(() => result.current('missing'))).not.toThrow()
  })
})
