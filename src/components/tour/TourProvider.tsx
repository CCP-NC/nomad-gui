import {Portal} from '@mui/material'
import {
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import config from '../../config'
import useAuth from '../../hooks/useAuth'
import {useLocalStorage} from '../localStorage/useLocalStorage'
import {TourContext, TourContextValue} from './TourContext'
import TourOverlay, {TourBackdrop} from './TourOverlay'
import {tourRegistry} from './tours'
import type {TourDefinition, TourSeenMap, TourStatus, TourStep} from './types'

const TARGET_POLL_TIMEOUT_DEFAULT = 1500

type TourProviderProps = {
  children: ReactNode
  /**
   * Overrides the built-in tour registry. Intended for tests/storybook.
   */
  tours?: typeof tourRegistry
}

type Resolved = {step: TourStep; target: HTMLElement | null; index: number}

export function TourProvider({
  children,
  tours = tourRegistry,
}: TourProviderProps) {
  const auth = useAuth()
  const [activeTourId, setActiveTourId] = useState<string | null>(null)
  const [stepIndex, setStepIndex] = useState(0)
  const [status, setStatus] = useState<TourStatus>('idle')
  // Snapshot of the running tour's steps after `enabled` predicates have
  // been applied. Frozen at `start()` time so a step's enabled state
  // can't shift mid-run — navigation indexes stay stable.
  const [activeSteps, setActiveSteps] = useState<TourStep[]>([])
  // `resolved` pairs the displayed step with its resolved DOM target so the
  // two always update together — prevents painting the new step's card
  // (with the new placement) against the previous step's anchor.
  const [resolved, setResolved] = useState<Resolved | null>(null)
  // Ids of tours that finished or were skipped during this session. Unlike
  // the persisted seen-map, this always records an ended tour — pages use
  // it to avoid instantly restarting a tour the user just dismissed
  // without checking "Don't show this again".
  const [endedTours, setEndedTours] = useState<ReadonlySet<string>>(new Set())

  // Stored in browser-wide localStorage (not user-scoped) so the
  // dismissed/finished state persists for anonymous visitors too.
  const [seen, setSeen] = useLocalStorage<TourSeenMap>('tours')

  const previousStepRef = useRef<TourStep | null>(null)
  const activeTourRef = useRef<TourDefinition | null>(null)
  // Tracks whether finish/skip should persist the tour as seen. The
  // welcome card's "Don't show this again" checkbox toggles this via
  // setHasSeen — unchecking it tells us to leave localStorage alone so
  // the tour auto-starts again next visit even after the user finishes.
  const persistOnFinishRef = useRef(true)

  const tour = activeTourId ? (tours[activeTourId] ?? null) : null
  const totalSteps = activeSteps.length
  const currentStep = resolved?.step ?? null
  const currentTarget = resolved?.target ?? null
  const displayedIndex = resolved?.index ?? stepIndex

  const writeSeen = useCallback(
    (tourId: string, version: number, skipped: boolean) => {
      setSeen((prev) => ({
        ...(prev ?? {}),
        [tourId]: {version, completedAt: Date.now(), skipped},
      }))
    },
    [setSeen],
  )

  const finish = useCallback(() => {
    if (tour && persistOnFinishRef.current)
      writeSeen(tour.id, tour.version, false)
    if (tour) setEndedTours((prev) => new Set(prev).add(tour.id))
    setStatus('finished')
    setActiveTourId(null)
    setStepIndex(0)
    setActiveSteps([])
    setResolved(null)
  }, [tour, writeSeen])

  const skip = useCallback(() => {
    if (tour && persistOnFinishRef.current)
      writeSeen(tour.id, tour.version, true)
    if (tour) setEndedTours((prev) => new Set(prev).add(tour.id))
    setStatus('skipped')
    setActiveTourId(null)
    setStepIndex(0)
    setActiveSteps([])
    setResolved(null)
  }, [tour, writeSeen])

  const start = useCallback(
    (tourId: string) => {
      const def = tours[tourId]
      if (!def) {
        // eslint-disable-next-line no-console
        console.warn(`[tour] unknown tour id: ${tourId}`)
        return
      }
      const filtered = def.steps.filter(
        (s) => !s.enabled || s.enabled({config, auth}),
      )
      if (filtered.length === 0) {
        // eslint-disable-next-line no-console
        console.warn(`[tour] tour ${tourId} has no enabled steps; not starting`)
        return
      }
      previousStepRef.current = null
      persistOnFinishRef.current = true
      setActiveSteps(filtered)
      setActiveTourId(tourId)
      setStepIndex(0)
      setStatus('running')
    },
    [tours, auth],
  )

  const next = useCallback(() => {
    if (!tour) return
    if (stepIndex >= activeSteps.length - 1) {
      finish()
    } else {
      setStepIndex((i) => i + 1)
    }
  }, [tour, stepIndex, activeSteps, finish])

  const prev = useCallback(() => {
    setStepIndex((i) => Math.max(0, i - 1))
  }, [])

  const goTo = useCallback(
    (index: number) => {
      if (!tour) return
      const clamped = Math.max(0, Math.min(activeSteps.length - 1, index))
      setStepIndex(clamped)
    },
    [tour, activeSteps],
  )

  const hasSeen = useCallback(
    (tourId: string): boolean => {
      const def = tours[tourId]
      if (!def) return false
      const record = seen?.[tourId]
      return !!record && record.version >= def.version
    },
    [seen, tours],
  )

  const hasRun = useCallback(
    (tourId: string): boolean => endedTours.has(tourId),
    [endedTours],
  )

  const setHasSeen = useCallback(
    (tourId: string, value: boolean) => {
      const def = tours[tourId]
      if (!def) return
      // Lock in the user's explicit preference so a subsequent finish/skip
      // doesn't silently overwrite the cleared entry.
      persistOnFinishRef.current = value
      setSeen((prev) => {
        const map = {...(prev ?? {})}
        if (value) {
          map[tourId] = {
            version: def.version,
            completedAt: Date.now(),
            skipped: true,
          }
        } else {
          delete map[tourId]
        }
        return map
      })
    },
    [setSeen, tours],
  )

  // Resolve the target for the intended step and update `resolved`
  // atomically. Runs as a layout effect so the synchronous DOM lookup
  // (the common case) lands in the same commit as the stepIndex change —
  // the rendered overlay always sees a matching (step, target) pair, so
  // the new card never paints against the previous step's anchor.
  useLayoutEffect(() => {
    if (status !== 'running' || !tour) {
      setResolved(null)
      return
    }
    const intendedStep = activeSteps[stepIndex]
    if (!intendedStep) {
      setResolved(null)
      return
    }

    // Centered step (no anchor element) — resolve immediately with a
    // null target. The overlay renders the card in the middle of the
    // viewport with no spotlight.
    if (!intendedStep.targetId) {
      setResolved({step: intendedStep, target: null, index: stepIndex})
      return
    }

    const selector = `[data-tour-id="${intendedStep.targetId}"]`
    const immediate = document.querySelector<HTMLElement>(selector)
    if (immediate) {
      setResolved({step: intendedStep, target: immediate, index: stepIndex})
      return
    }

    // A zero timeout means "don't wait": fall back to the centered card in
    // this same commit, so no intermediate frame is painted.
    const timeoutMs =
      intendedStep.targetTimeoutMs ?? TARGET_POLL_TIMEOUT_DEFAULT
    if (timeoutMs <= 0) {
      setResolved({step: intendedStep, target: null, index: stepIndex})
      return
    }

    // Target not in DOM yet — hide the card while we poll (only the dim
    // backdrop stays). Clearing `resolved` (rather than holding the
    // previous one) is the honest signal: the user has advanced past the
    // previous step, but the next anchor isn't ready, so showing no card
    // is better than showing a stale anchor. If the target never appears,
    // the step falls back to a centered card rather than disappearing from
    // the tour.
    setResolved(null)

    let cancelled = false
    const startedAt = performance.now()

    const tick = () => {
      if (cancelled) return
      const el = document.querySelector<HTMLElement>(selector)
      if (el) {
        setResolved({step: intendedStep, target: el, index: stepIndex})
        return
      }
      if (performance.now() - startedAt > timeoutMs) {
        // eslint-disable-next-line no-console
        console.warn(
          `[tour] target not found within ${timeoutMs}ms; showing step centered: ${intendedStep.targetId}`,
        )
        setResolved({step: intendedStep, target: null, index: stepIndex})
        return
      }
      window.requestAnimationFrame(tick)
    }
    window.requestAnimationFrame(tick)

    return () => {
      cancelled = true
    }
  }, [status, tour, activeSteps, stepIndex])

  // Fire tour-level onStart / onEnd and step-level onEnter / onExit as
  // status and step change. Tracks the *intended* step (not the resolved
  // one) so onEnter runs before target resolution — steps can use onEnter
  // to mutate the DOM (e.g. open a mobile drawer) to make their target
  // available.
  useEffect(() => {
    if (status !== 'running' || !tour) {
      const prevStep = previousStepRef.current
      const prevTour = activeTourRef.current
      if (prevStep) {
        prevStep.onExit?.()
        previousStepRef.current = null
      }
      if (prevTour) {
        prevTour.onEnd?.()
        activeTourRef.current = null
      }
      return
    }
    if (activeTourRef.current !== tour) {
      tour.onStart?.()
      activeTourRef.current = tour
    }
    const intendedStep = activeSteps[stepIndex] ?? null
    const prevStep = previousStepRef.current
    if (prevStep && prevStep !== intendedStep) {
      prevStep.onExit?.()
    }
    if (intendedStep && intendedStep !== prevStep) {
      intendedStep.onEnter?.()
    }
    previousStepRef.current = intendedStep
  }, [status, tour, activeSteps, stepIndex])

  // Keyboard shortcuts while the tour is running.
  useEffect(() => {
    if (status !== 'running') return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        skip()
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prev()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [status, next, prev, skip])

  const value: TourContextValue = useMemo(
    () => ({
      status,
      activeTourId,
      // Expose the *displayed* index so the step card's "X of Y" indicator
      // stays in sync with the anchor and content actually on screen.
      stepIndex: displayedIndex,
      totalSteps,
      currentStep,
      currentTarget,
      start,
      next,
      prev,
      goTo,
      skip,
      finish,
      hasSeen,
      setHasSeen,
      hasRun,
    }),
    [
      status,
      activeTourId,
      displayedIndex,
      totalSteps,
      currentStep,
      currentTarget,
      start,
      next,
      prev,
      goTo,
      skip,
      finish,
      hasSeen,
      setHasSeen,
      hasRun,
    ],
  )

  return (
    <TourContext.Provider value={value}>
      {children}
      {status === 'running' &&
        (currentStep && resolved ? (
          <TourOverlay
            key={currentStep.id}
            step={currentStep}
            target={currentTarget}
          />
        ) : (
          <Portal>
            <TourBackdrop />
          </Portal>
        ))}
    </TourContext.Provider>
  )
}
