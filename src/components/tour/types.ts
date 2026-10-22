import type {Breakpoint, PopperPlacementType} from '@mui/material'
import type {ReactNode} from 'react'

import type {AuthType} from '../../hooks/AuthContext'
import type {Config} from '../../models/configModels'

export type TourStepContext = {
  config: Config
  auth: AuthType
}

export type TourStep = {
  /** Stable identifier for this step within a tour. */
  id: string
  /**
   * Matched against `[data-tour-id="..."]` in the DOM. If omitted, the
   * step renders centered on screen with a plain dim background (no
   * spotlight) — useful for intro/outro screens that don't anchor to
   * a specific UI element.
   */
  targetId?: string
  /** Heading shown at the top of the step card. */
  title?: ReactNode
  /** Main body content; can be any React node. */
  body: ReactNode
  /** Popper placement relative to the target. Ignored for centered steps. Default `'auto'`. */
  placement?: PopperPlacementType
  /**
   * Maximum width of the step card. Matches MUI Dialog's `maxWidth`
   * prop — pass a theme breakpoint key (e.g. `'sm'`) to cap the width
   * at that breakpoint's pixel value, or `false` to disable the cap.
   * Default: `'md'`.
   */
  maxWidth?: Breakpoint | false
  /**
   * If true, the card stretches to fill the available width up to
   * `maxWidth`. Matches MUI Dialog's `fullWidth` prop. Default: true.
   */
  fullWidth?: boolean
  /**
   * Route to navigate to before showing the step. If omitted the step is
   * shown on the current route. Reserved for multi-page tours.
   */
  route?: string
  /** Called when the step becomes active. */
  onEnter?: () => void | Promise<void>
  /** Called when the step is left (advanced past or tour ends). */
  onExit?: () => void | Promise<void>
  /**
   * How long to wait for the target element to appear before falling back
   * to a centered step without a spotlight. Defaults to 1500ms.
   */
  targetTimeoutMs?: number
  /**
   * Predicate evaluated once when the tour starts. If it returns false,
   * the step is omitted from this run of the tour — onEnter/onExit do
   * not fire, and the step does not count toward "X of Y". Omit to
   * always include the step.
   */
  enabled?: (ctx: TourStepContext) => boolean
}

export type TourDefinition = {
  /** Stable identifier for the tour, e.g. `'home'`. */
  id: string
  /**
   * Bump when steps change meaningfully so users who have already seen
   * the previous version get re-prompted.
   */
  version: number
  steps: TourStep[]
  /** Called once when the tour starts, before the first step's onEnter. */
  onStart?: () => void | Promise<void>
  /**
   * Called once when the tour ends — fires for both finish and skip — after
   * the current step's onExit.
   */
  onEnd?: () => void | Promise<void>
}

export type TourStatus = 'idle' | 'running' | 'finished' | 'skipped'

export type TourSeenRecord = {
  version: number
  completedAt: number
  skipped?: boolean
}

export type TourSeenMap = Record<string, TourSeenRecord>
