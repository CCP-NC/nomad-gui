import {act, render, renderHook, screen, waitFor} from '@testing-library/react'
import {ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {LocalStorageProvider} from '../localStorage/LocalStorageProvider'
import {LOCAL_STORAGE_KEY} from '../userStorage/StorageBackend'
import {TourProvider} from './TourProvider'
import {homeTour} from './tours/homeTour'
import type {TourDefinition, TourStepContext} from './types'
import {useTour} from './useTour'

const fakeTour: TourDefinition = {
  id: 'fake',
  version: 1,
  steps: [
    {id: 'a', targetId: 'a', title: 'A', body: 'first'},
    {id: 'b', targetId: 'b', title: 'B', body: 'second'},
    {id: 'c', targetId: 'c', title: 'C', body: 'third'},
  ],
}

function makeWrapper(tours: Record<string, TourDefinition>) {
  return function Wrapper({children}: {children: ReactNode}) {
    return (
      <LocalStorageProvider>
        <TourProvider tours={tours}>{children}</TourProvider>
      </LocalStorageProvider>
    )
  }
}

function makeTargets(...ids: string[]) {
  const removers: (() => void)[] = []
  for (const id of ids) {
    const el = document.createElement('div')
    el.setAttribute('data-tour-id', id)
    document.body.appendChild(el)
    removers.push(() => el.remove())
  }
  return () => removers.forEach((r) => r())
}

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
})

describe('TourProvider', () => {
  it.each([false, true])(
    'includes home notifications only when authenticated (%s)',
    (isAuthenticated) => {
      const notifications = homeTour.steps.find(
        (step) => step.id === 'notifications',
      )
      const context = {auth: {isAuthenticated}} as TourStepContext
      expect(notifications?.enabled?.(context)).toBe(isAuthenticated)
      const themeSteps = homeTour.steps.filter((step) => step.id === 'theme')
      expect(themeSteps).toHaveLength(1)
      expect(themeSteps[0].targetId).toBe('theme')
    },
  )

  it('starts a tour at step 0 and advances through next/prev', async () => {
    const cleanup = makeTargets('a', 'b', 'c')
    const {result} = renderHook(() => useTour(), {
      wrapper: makeWrapper({fake: fakeTour}),
    })
    expect(result.current.status).toBe('idle')
    act(() => result.current.start('fake'))
    await waitFor(() => expect(result.current.currentTarget).not.toBeNull())
    expect(result.current.status).toBe('running')
    expect(result.current.stepIndex).toBe(0)
    expect(result.current.totalSteps).toBe(3)
    act(() => result.current.next())
    await waitFor(() => expect(result.current.currentStep?.id).toBe('b'))
    expect(result.current.stepIndex).toBe(1)
    act(() => result.current.prev())
    await waitFor(() => expect(result.current.currentStep?.id).toBe('a'))
    expect(result.current.stepIndex).toBe(0)
    cleanup()
  })

  it('finish() persists a seen record and transitions to finished', async () => {
    const cleanup = makeTargets('a', 'b', 'c')
    const {result} = renderHook(() => useTour(), {
      wrapper: makeWrapper({fake: fakeTour}),
    })

    act(() => result.current.start('fake'))
    await waitFor(() => expect(result.current.currentTarget).not.toBeNull())

    // Opt into persistence — the welcome card's mount effect mirrors its
    // default-unchecked "Don't show again" state, which would otherwise
    // suppress the seen-record write below.
    act(() => result.current.setHasSeen('fake', true))

    act(() => result.current.next())
    act(() => result.current.next())
    act(() => result.current.next()) // last step + next = finish

    await waitFor(() => expect(result.current.status).toBe('finished'))
    expect(result.current.activeTourId).toBeNull()

    const stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}')
    expect(stored.tours?.fake?.version).toBe(1)
    expect(stored.tours?.fake?.skipped).toBe(false)
    expect(result.current.hasSeen('fake')).toBe(true)

    cleanup()
  })

  it('skip() persists a skipped record and transitions to skipped', async () => {
    const cleanup = makeTargets('a', 'b', 'c')
    const {result} = renderHook(() => useTour(), {
      wrapper: makeWrapper({fake: fakeTour}),
    })

    act(() => result.current.start('fake'))
    await waitFor(() => expect(result.current.currentTarget).not.toBeNull())

    // Opt into persistence — see the finish() test for context.
    act(() => result.current.setHasSeen('fake', true))

    act(() => result.current.skip())

    await waitFor(() => expect(result.current.status).toBe('skipped'))
    const stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}')
    expect(stored.tours?.fake?.skipped).toBe(true)
    expect(result.current.hasSeen('fake')).toBe(true)

    cleanup()
  })

  it('hasSeen returns false when stored version is below the tour version', async () => {
    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify({
        tours: {fake: {version: 0, completedAt: 1, skipped: false}},
      }),
    )

    const {result} = renderHook(() => useTour(), {
      wrapper: makeWrapper({fake: fakeTour}),
    })

    expect(result.current.hasSeen('fake')).toBe(false)
  })

  describe('hasRun', () => {
    it('is false before any run and true after skip(), only for the ended tour', async () => {
      const cleanup = makeTargets('a', 'b', 'c')
      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: fakeTour}),
      })

      expect(result.current.hasRun('fake')).toBe(false)

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())
      expect(result.current.hasRun('fake')).toBe(false)

      act(() => result.current.skip())
      await waitFor(() => expect(result.current.status).toBe('skipped'))

      expect(result.current.hasRun('fake')).toBe(true)
      expect(result.current.hasRun('other')).toBe(false)

      cleanup()
    })

    it('is true after finish()', async () => {
      const cleanup = makeTargets('a', 'b', 'c')
      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: fakeTour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())
      act(() => result.current.next())
      act(() => result.current.next())
      act(() => result.current.next()) // last step + next = finish
      await waitFor(() => expect(result.current.status).toBe('finished'))

      expect(result.current.hasRun('fake')).toBe(true)

      cleanup()
    })

    it('records a skip even when the seen state is not persisted', async () => {
      // A skip with "Don't show this again" unchecked writes no seen
      // record (hasSeen stays false), yet hasRun must still report the
      // tour as ended — pages rely on this to not instantly restart a
      // tour the user just dismissed.
      const cleanup = makeTargets('a', 'b', 'c')
      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: fakeTour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())

      // Mirror the welcome card's default-unchecked checkbox.
      act(() => result.current.setHasSeen('fake', false))
      act(() => result.current.skip())
      await waitFor(() => expect(result.current.status).toBe('skipped'))

      expect(result.current.hasSeen('fake')).toBe(false)
      expect(result.current.hasRun('fake')).toBe(true)

      cleanup()
    })
  })

  it('shows the tour again on a fresh visit when the "Don\'t show again" checkbox is left unchecked', async () => {
    const cleanup = makeTargets('a', 'b', 'c')
    const {result} = renderHook(() => useTour(), {
      wrapper: makeWrapper({fake: fakeTour}),
    })

    act(() => result.current.start('fake'))
    await waitFor(() => expect(result.current.currentTarget).not.toBeNull())

    // Welcome card is on screen at step 0 with the checkbox default-unchecked.
    const checkbox = screen.getByRole('checkbox', {
      name: /don't show this again/i,
    })
    expect(checkbox).not.toBeChecked()

    // Walk through to the end without touching the checkbox.
    act(() => result.current.next())
    await waitFor(() => expect(result.current.currentStep?.id).toBe('b'))
    act(() => result.current.next())
    await waitFor(() => expect(result.current.currentStep?.id).toBe('c'))
    act(() => result.current.next())
    await waitFor(() => expect(result.current.status).toBe('finished'))

    // hasSeen returns false → a fresh visit would auto-start the tour again.
    expect(result.current.hasSeen('fake')).toBe(false)
    const stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}')
    expect(stored.tours?.fake).toBeUndefined()

    // And start() can actually run the tour again from step 0.
    act(() => result.current.start('fake'))
    await waitFor(() => expect(result.current.status).toBe('running'))
    expect(result.current.stepIndex).toBe(0)

    cleanup()
  })

  it('does not show the tour again on a fresh visit when the "Don\'t show again" checkbox was clicked', async () => {
    const cleanup = makeTargets('a', 'b', 'c')
    const {result} = renderHook(() => useTour(), {
      wrapper: makeWrapper({fake: fakeTour}),
    })

    act(() => result.current.start('fake'))
    await waitFor(() => expect(result.current.currentTarget).not.toBeNull())

    const checkbox = screen.getByRole('checkbox', {
      name: /don't show this again/i,
    })
    expect(checkbox).not.toBeChecked()

    // User clicks the checkbox on the welcome card.
    act(() => {
      checkbox.click()
    })
    await waitFor(() => expect(checkbox).toBeChecked())

    // Walk through to the end.
    act(() => result.current.next())
    await waitFor(() => expect(result.current.currentStep?.id).toBe('b'))
    act(() => result.current.next())
    await waitFor(() => expect(result.current.currentStep?.id).toBe('c'))
    act(() => result.current.next())
    await waitFor(() => expect(result.current.status).toBe('finished'))

    // hasSeen returns true → a fresh visit will NOT auto-start the tour.
    expect(result.current.hasSeen('fake')).toBe(true)
    const stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}')
    expect(stored.tours?.fake?.version).toBe(1)

    cleanup()
  })

  it('does not start an unknown tour', () => {
    const {result} = renderHook(() => useTour(), {
      wrapper: makeWrapper({fake: fakeTour}),
    })

    act(() => result.current.start('nope'))
    expect(result.current.status).toBe('idle')
    expect(result.current.activeTourId).toBeNull()
  })

  it('centers a step whose target never appears (target timeout)', async () => {
    // Only "a" and "c" exist; "b" must fall back to a centered card.
    const cleanup = makeTargets('a', 'c')

    const shortTimeoutTour: TourDefinition = {
      id: 'fake',
      version: 1,
      steps: [
        {id: 'a', targetId: 'a', title: 'A', body: 'first'},
        {
          id: 'b',
          targetId: 'b',
          title: 'B',
          body: 'second',
          targetTimeoutMs: 50,
        },
        {id: 'c', targetId: 'c', title: 'C', body: 'third'},
      ],
    }

    const {result} = renderHook(() => useTour(), {
      wrapper: makeWrapper({fake: shortTimeoutTour}),
    })

    act(() => result.current.start('fake'))
    await waitFor(() => expect(result.current.currentStep?.id).toBe('a'))

    act(() => result.current.next())

    await waitFor(() => expect(result.current.currentStep?.id).toBe('b'), {
      timeout: 1000,
    })
    expect(result.current.currentTarget).toBeNull()
    expect(screen.getByText('second')).toBeInTheDocument()

    act(() => result.current.next())
    await waitFor(() => expect(result.current.currentStep?.id).toBe('c'))

    cleanup()
  })

  it('centers a missing-target step immediately when targetTimeoutMs is 0', () => {
    const cleanup = makeTargets('a')

    const zeroTimeoutTour: TourDefinition = {
      id: 'fake',
      version: 1,
      steps: [
        {id: 'a', targetId: 'a', title: 'A', body: 'first'},
        {
          id: 'b',
          targetId: 'b',
          title: 'B',
          body: 'second',
          targetTimeoutMs: 0,
        },
      ],
    }

    const {result} = renderHook(() => useTour(), {
      wrapper: makeWrapper({fake: zeroTimeoutTour}),
    })

    act(() => result.current.start('fake'))
    act(() => result.current.next())

    // Resolved synchronously, without waiting for an animation frame.
    expect(result.current.currentStep?.id).toBe('b')
    expect(result.current.currentTarget).toBeNull()
    expect(screen.getByText('second')).toBeInTheDocument()

    cleanup()
  })

  it('renders the step card content when a tour is running', async () => {
    const cleanup = makeTargets('a', 'b', 'c')

    function Harness() {
      const {start} = useTour()
      return (
        <button type='button' onClick={() => start('fake')}>
          go
        </button>
      )
    }

    render(<Harness />, {wrapper: makeWrapper({fake: fakeTour})})

    act(() => {
      screen.getByRole('button', {name: 'go'}).click()
    })

    await waitFor(() => expect(screen.getByText('A')).toBeInTheDocument())
    expect(screen.getByText('first')).toBeInTheDocument()
    expect(screen.queryByText(/Step \d+ of/)).not.toBeInTheDocument()
    act(() => screen.getByRole('button', {name: /take a tour/i}).click())
    await waitFor(() =>
      expect(screen.getByText('Step 1 of 2')).toBeInTheDocument(),
    )
    act(() => screen.getByRole('button', {name: 'Back'}).click())
    await waitFor(() => expect(screen.getByText('first')).toBeInTheDocument())

    cleanup()
  })

  it('throws when useTour is used outside the provider', () => {
    const renderInOutside = () => renderHook(() => useTour())
    expect(renderInOutside).toThrow(
      /useTour must be used within a TourProvider/,
    )
  })

  describe('callbacks', () => {
    it('fires onStart once when the tour begins, regardless of later navigation', async () => {
      const cleanup = makeTargets('a', 'b', 'c')
      const onStart = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {id: 'a', targetId: 'a', title: 'A', body: 'first'},
          {id: 'b', targetId: 'b', title: 'B', body: 'second'},
          {id: 'c', targetId: 'c', title: 'C', body: 'third'},
        ],
        onStart,
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())
      expect(onStart).toHaveBeenCalledTimes(1)

      act(() => result.current.next())
      await waitFor(() => expect(result.current.currentStep?.id).toBe('b'))
      act(() => result.current.prev())
      await waitFor(() => expect(result.current.currentStep?.id).toBe('a'))

      expect(onStart).toHaveBeenCalledTimes(1)

      cleanup()
    })

    it("fires the first step's onEnter after onStart", async () => {
      const cleanup = makeTargets('a', 'b')
      const onStart = vi.fn()
      const aEnter = vi.fn()
      const bEnter = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {id: 'a', targetId: 'a', title: 'A', body: 'first', onEnter: aEnter},
          {id: 'b', targetId: 'b', title: 'B', body: 'second', onEnter: bEnter},
        ],
        onStart,
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())

      expect(onStart).toHaveBeenCalledTimes(1)
      expect(aEnter).toHaveBeenCalledTimes(1)
      expect(bEnter).not.toHaveBeenCalled()
      expect(onStart.mock.invocationCallOrder[0]).toBeLessThan(
        aEnter.mock.invocationCallOrder[0],
      )

      cleanup()
    })

    it('fires onExit on the previous step and onEnter on the next step when advancing', async () => {
      const cleanup = makeTargets('a', 'b', 'c')
      const aEnter = vi.fn()
      const aExit = vi.fn()
      const bEnter = vi.fn()
      const bExit = vi.fn()
      const cEnter = vi.fn()
      const cExit = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {
            id: 'a',
            targetId: 'a',
            title: 'A',
            body: 'first',
            onEnter: aEnter,
            onExit: aExit,
          },
          {
            id: 'b',
            targetId: 'b',
            title: 'B',
            body: 'second',
            onEnter: bEnter,
            onExit: bExit,
          },
          {
            id: 'c',
            targetId: 'c',
            title: 'C',
            body: 'third',
            onEnter: cEnter,
            onExit: cExit,
          },
        ],
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())
      expect(aEnter).toHaveBeenCalledTimes(1)
      expect(aExit).not.toHaveBeenCalled()

      act(() => result.current.next())
      await waitFor(() => expect(result.current.currentStep?.id).toBe('b'))

      expect(aExit).toHaveBeenCalledTimes(1)
      expect(bEnter).toHaveBeenCalledTimes(1)
      expect(bExit).not.toHaveBeenCalled()
      expect(cEnter).not.toHaveBeenCalled()
      expect(cExit).not.toHaveBeenCalled()
      expect(aExit.mock.invocationCallOrder[0]).toBeLessThan(
        bEnter.mock.invocationCallOrder[0],
      )

      cleanup()
    })

    it('fires onExit on the current step and onEnter on the previous step when moving backwards via prev()', async () => {
      const cleanup = makeTargets('a', 'b')
      const aEnter = vi.fn()
      const aExit = vi.fn()
      const bEnter = vi.fn()
      const bExit = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {
            id: 'a',
            targetId: 'a',
            title: 'A',
            body: 'first',
            onEnter: aEnter,
            onExit: aExit,
          },
          {
            id: 'b',
            targetId: 'b',
            title: 'B',
            body: 'second',
            onEnter: bEnter,
            onExit: bExit,
          },
        ],
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())
      act(() => result.current.next())
      await waitFor(() => expect(result.current.currentStep?.id).toBe('b'))

      expect(aEnter).toHaveBeenCalledTimes(1)
      expect(bEnter).toHaveBeenCalledTimes(1)
      expect(aExit).toHaveBeenCalledTimes(1)

      act(() => result.current.prev())
      await waitFor(() => expect(result.current.currentStep?.id).toBe('a'))

      expect(bExit).toHaveBeenCalledTimes(1)
      expect(aEnter).toHaveBeenCalledTimes(2)
      const bExitOrder = bExit.mock.invocationCallOrder[0]
      const aEnterSecondOrder = aEnter.mock.invocationCallOrder[1]
      expect(bExitOrder).toBeLessThan(aEnterSecondOrder)

      cleanup()
    })

    it('does not fire onExit/onEnter on re-renders that do not change the step', async () => {
      const cleanup = makeTargets('a', 'b')
      const aEnter = vi.fn()
      const aExit = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {
            id: 'a',
            targetId: 'a',
            title: 'A',
            body: 'first',
            onEnter: aEnter,
            onExit: aExit,
          },
          {id: 'b', targetId: 'b', title: 'B', body: 'second'},
        ],
      }

      const {result, rerender} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())
      expect(aEnter).toHaveBeenCalledTimes(1)

      rerender()
      rerender()
      rerender()

      expect(aEnter).toHaveBeenCalledTimes(1)
      expect(aExit).not.toHaveBeenCalled()

      cleanup()
    })

    it("fires the last step's onExit and the tour's onEnd when finish() runs off the end", async () => {
      const cleanup = makeTargets('a', 'b', 'c')
      const cExit = vi.fn()
      const onEnd = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {id: 'a', targetId: 'a', title: 'A', body: 'first'},
          {id: 'b', targetId: 'b', title: 'B', body: 'second'},
          {id: 'c', targetId: 'c', title: 'C', body: 'third', onExit: cExit},
        ],
        onEnd,
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())
      act(() => result.current.next())
      await waitFor(() => expect(result.current.currentStep?.id).toBe('b'))
      act(() => result.current.next())
      await waitFor(() => expect(result.current.currentStep?.id).toBe('c'))
      act(() => result.current.next())
      await waitFor(() => expect(result.current.status).toBe('finished'))

      expect(cExit).toHaveBeenCalledTimes(1)
      expect(onEnd).toHaveBeenCalledTimes(1)
      expect(cExit.mock.invocationCallOrder[0]).toBeLessThan(
        onEnd.mock.invocationCallOrder[0],
      )

      cleanup()
    })

    it("fires the current step's onExit and the tour's onEnd on skip()", async () => {
      const cleanup = makeTargets('a', 'b', 'c')
      const bExit = vi.fn()
      const cExit = vi.fn()
      const onEnd = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {id: 'a', targetId: 'a', title: 'A', body: 'first'},
          {id: 'b', targetId: 'b', title: 'B', body: 'second', onExit: bExit},
          {id: 'c', targetId: 'c', title: 'C', body: 'third', onExit: cExit},
        ],
        onEnd,
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())
      act(() => result.current.next())
      await waitFor(() => expect(result.current.currentStep?.id).toBe('b'))

      act(() => result.current.skip())
      await waitFor(() => expect(result.current.status).toBe('skipped'))

      expect(bExit).toHaveBeenCalledTimes(1)
      expect(cExit).not.toHaveBeenCalled()
      expect(onEnd).toHaveBeenCalledTimes(1)
      expect(bExit.mock.invocationCallOrder[0]).toBeLessThan(
        onEnd.mock.invocationCallOrder[0],
      )

      cleanup()
    })

    it('runs onEnter before target resolution so it can create the target in the DOM', async () => {
      // Step "b" has no target in the DOM at start; its onEnter creates it.
      // This proves the lifecycle effect does not wait on target resolution
      // before firing onEnter — the same guarantee homeTour.projects relies
      // on to open the mobile drawer.
      const cleanup = makeTargets('a')
      const bEnter = vi.fn(() => {
        const el = document.createElement('div')
        el.setAttribute('data-tour-id', 'b')
        document.body.appendChild(el)
      })
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {id: 'a', targetId: 'a', title: 'A', body: 'first'},
          {id: 'b', targetId: 'b', title: 'B', body: 'second', onEnter: bEnter},
        ],
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())

      act(() => result.current.next())
      await waitFor(() => {
        expect(result.current.currentStep?.id).toBe('b')
        expect(result.current.currentTarget).not.toBeNull()
      })

      expect(bEnter).toHaveBeenCalledTimes(1)

      cleanup()
      document.querySelector('[data-tour-id="b"]')?.remove()
    })

    it('fires onEnter for centered steps that have no targetId', async () => {
      const onEnter = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [{id: 'welcome', title: 'Welcome', body: 'no target', onEnter}],
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() =>
        expect(result.current.currentStep?.id).toBe('welcome'),
      )

      expect(onEnter).toHaveBeenCalledTimes(1)
      expect(result.current.currentTarget).toBeNull()
    })

    it('does not fire any callbacks for an unknown tour id', () => {
      const onStart = vi.fn()
      const onEnd = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [{id: 'a', targetId: 'a', title: 'A', body: 'first'}],
        onStart,
        onEnd,
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('nope'))
      expect(onStart).not.toHaveBeenCalled()
      expect(onEnd).not.toHaveBeenCalled()
    })

    it('does not fire enabled-disabled steps and does not count them in totalSteps', async () => {
      const cleanup = makeTargets('a', 'c')
      const aEnter = vi.fn()
      const bEnter = vi.fn()
      const bExit = vi.fn()
      const cEnter = vi.fn()
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {id: 'a', targetId: 'a', title: 'A', body: 'first', onEnter: aEnter},
          {
            id: 'b',
            targetId: 'b',
            title: 'B',
            body: 'second',
            enabled: () => false,
            onEnter: bEnter,
            onExit: bExit,
          },
          {id: 'c', targetId: 'c', title: 'C', body: 'third', onEnter: cEnter},
        ],
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentStep?.id).toBe('a'))
      expect(result.current.totalSteps).toBe(2)

      act(() => result.current.next())
      await waitFor(() => expect(result.current.currentStep?.id).toBe('c'))
      expect(result.current.stepIndex).toBe(1)

      expect(aEnter).toHaveBeenCalledTimes(1)
      expect(cEnter).toHaveBeenCalledTimes(1)
      expect(bEnter).not.toHaveBeenCalled()
      expect(bExit).not.toHaveBeenCalled()

      cleanup()
    })

    it('treats steps without enabled as always included', async () => {
      const cleanup = makeTargets('a', 'b')
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {id: 'a', targetId: 'a', title: 'A', body: 'first'},
          {id: 'b', targetId: 'b', title: 'B', body: 'second'},
        ],
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentStep?.id).toBe('a'))
      expect(result.current.totalSteps).toBe(2)

      cleanup()
    })

    it('does not start a tour whose enabled predicates exclude every step', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {
            id: 'a',
            targetId: 'a',
            title: 'A',
            body: 'first',
            enabled: () => false,
          },
        ],
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      expect(result.current.status).toBe('idle')
      expect(result.current.activeTourId).toBeNull()
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('no enabled steps'),
      )

      warn.mockRestore()
    })

    it('passes a context object with config and auth to enabled', () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const enabled = vi.fn((_ctx: TourStepContext) => true)
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [{id: 'a', title: 'A', body: 'first', enabled}],
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))

      expect(enabled).toHaveBeenCalledTimes(1)
      const ctx = enabled.mock.calls[0][0]
      expect(ctx).toEqual(
        expect.objectContaining({
          config: expect.anything(),
          auth: expect.anything(),
        }),
      )
    })

    it('does not block step rendering when onEnter returns a never-resolving Promise', async () => {
      // The lifecycle effect is intentionally fire-and-forget: it calls
      // onEnter without awaiting, so an async callback that never resolves
      // must not stall the step's render path.
      const cleanup = makeTargets('a', 'b')
      const bEnter = vi.fn(() => new Promise<void>(() => {}))
      const tour: TourDefinition = {
        id: 'fake',
        version: 1,
        steps: [
          {id: 'a', targetId: 'a', title: 'A', body: 'first'},
          {id: 'b', targetId: 'b', title: 'B', body: 'second', onEnter: bEnter},
        ],
      }

      const {result} = renderHook(() => useTour(), {
        wrapper: makeWrapper({fake: tour}),
      })

      act(() => result.current.start('fake'))
      await waitFor(() => expect(result.current.currentTarget).not.toBeNull())

      act(() => result.current.next())
      await waitFor(() => {
        expect(result.current.currentStep?.id).toBe('b')
        expect(result.current.currentTarget).not.toBeNull()
      })

      expect(bEnter).toHaveBeenCalledTimes(1)

      cleanup()
    })
  })
})
