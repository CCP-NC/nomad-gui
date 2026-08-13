import {act, render, screen} from '@testing-library/react'
import {PropsWithChildren} from 'react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import LazyLayoutItem from './LazyLayoutItem'

type ObserverCallback = (entries: IntersectionObserverEntry[]) => void

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = []
  callback: ObserverCallback
  disconnect = vi.fn()
  observe = vi.fn()

  constructor(callback: ObserverCallback) {
    this.callback = callback
    MockIntersectionObserver.instances.push(this)
  }

  trigger(isIntersecting: boolean) {
    this.callback([{isIntersecting} as IntersectionObserverEntry])
  }
}

function TestItem({children}: PropsWithChildren) {
  return <LazyLayoutItem>{children}</LazyLayoutItem>
}

describe('LazyLayoutItem', () => {
  beforeEach(() => {
    MockIntersectionObserver.instances = []
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({matches: false})),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps a stable, busy placeholder until it intersects', () => {
    const {container} = render(
      <TestItem>
        <div>expensive widget</div>
      </TestItem>,
    )

    const placeholder = screen.getByTestId('lazy-layout-item')
    expect(placeholder).toHaveAttribute('aria-busy', 'true')
    expect(placeholder).toHaveStyle({height: '100%', width: '100%'})
    expect(screen.queryByText('expensive widget')).not.toBeInTheDocument()
    expect(container.querySelector('.MuiSkeleton-root')).toBeInTheDocument()

    act(() => MockIntersectionObserver.instances[0].trigger(true))

    expect(screen.getByText('expensive widget')).toBeInTheDocument()
    expect(placeholder).toHaveAttribute('aria-busy', 'false')
    expect(MockIntersectionObserver.instances[0].disconnect).toHaveBeenCalled()
  })

  it('mounts only once after activation', () => {
    const Widget = vi.fn(() => <div>widget</div>)
    render(
      <TestItem>
        <Widget />
      </TestItem>,
    )

    act(() => MockIntersectionObserver.instances[0].trigger(true))
    act(() => MockIntersectionObserver.instances[0].trigger(true))

    expect(Widget).toHaveBeenCalledTimes(1)
  })

  it('cleans up its observer when unmounted', () => {
    const {unmount} = render(<TestItem>widget</TestItem>)
    const observer = MockIntersectionObserver.instances[0]

    unmount()

    expect(observer.disconnect).toHaveBeenCalledTimes(1)
  })

  it('renders immediately without IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined)

    render(<TestItem>widget</TestItem>)

    expect(screen.getByText('widget')).toBeInTheDocument()
  })

  it('renders immediately for print media', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({matches: true})),
    )

    render(<TestItem>widget</TestItem>)

    expect(screen.getByText('widget')).toBeInTheDocument()
    expect(MockIntersectionObserver.instances).toHaveLength(0)
  })
})
