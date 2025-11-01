import {render, screen} from '@testing-library/react'
import React from 'react'
import {
  type Mock,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {createMatchMedia} from '../../utils/test.helper'
import TextFileViewer from './TextFileViewer'
import {useFileContentsChunked} from './useFileContentsChunked'

const loadMoreMock = vi.fn()
const resetMock = vi.fn()

vi.mock('./useFileContentsChunked', () => ({
  useFileContentsChunked: vi.fn(),
}))

vi.mock('./pageContext', () => {
  const scrollEl = document.createElement('div')
  Object.defineProperty(scrollEl, 'scrollHeight', {
    value: 2000,
    configurable: true,
  })
  Object.defineProperty(scrollEl, 'clientHeight', {
    value: 1000,
    configurable: true,
  })
  Object.defineProperty(scrollEl, 'scrollTop', {
    value: 0,
    writable: true,
    configurable: true,
  })
  return {
    usePage: () => ({
      scrollRef: {current: scrollEl},
      isScrolled: false,
    }),
  }
})

vi.mock('react-infinite-scroller', () => ({
  default: (props: {
    children: React.ReactNode
    hasMore?: boolean
    loadMore?: (page?: number) => void
    useWindow?: boolean
    getScrollParent?: () => Element | Window | null
    threshold?: number
    loader?: React.ReactNode
  }) => {
    const nodes: React.ReactNode[] = [props.children]
    if (props.hasMore && props.loadMore) {
      props.loadMore(1)
      if (props.loader) nodes.push(<div key='loader'>{props.loader}</div>)
    }
    return <div data-testid='infinite-scroller'>{nodes}</div>
  },
}))

vi.mock('./TextViewer', () => ({
  default: ({text}: {text: string}) => <div>{text}</div>,
}))

describe('TextFileViewer', () => {
  beforeEach(() => {
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia(500))
    loadMoreMock.mockReset()
    resetMock.mockReset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders text and no spinner when not loading and hasMore=false', () => {
    ;(useFileContentsChunked as unknown as Mock).mockReturnValue({
      text: 'testvalue',
      hasMore: false,
      loading: false,
      loadMore: loadMoreMock,
      reset: resetMock,
      error: null,
    })

    render(<TextFileViewer file='./sample' />)

    expect(screen.getByText(/testvalue/i)).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(loadMoreMock).not.toHaveBeenCalled()
  })

  it('triggers loadMore and shows the loader when hasMore=true and not loading', () => {
    ;(useFileContentsChunked as unknown as Mock).mockReturnValue({
      text: 'page 1',
      hasMore: true,
      loading: false,
      loadMore: loadMoreMock,
      reset: resetMock,
      error: null,
    })

    render(<TextFileViewer file='./sample' />)

    expect(loadMoreMock).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
    expect(screen.getByText('page 1')).toBeInTheDocument()
  })

  it('shows the loader and calls loadMore when hasMore=true even if loading=true', () => {
    ;(useFileContentsChunked as unknown as Mock).mockReturnValue({
      text: 'page 1',
      hasMore: true,
      loading: true,
      loadMore: loadMoreMock,
      reset: resetMock,
      error: null,
    })

    render(<TextFileViewer file='./sample' />)
    expect(loadMoreMock).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
    expect(screen.getByText('page 1')).toBeInTheDocument()
  })
})
