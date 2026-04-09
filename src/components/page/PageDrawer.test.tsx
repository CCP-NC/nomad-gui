import {fireEvent, render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import PageDrawer from './PageDrawer'

describe('PageDrawer', () => {
  it('renders a string title', () => {
    render(
      <PageDrawer open onClose={vi.fn()} title='My Title'>
        content
      </PageDrawer>,
    )
    expect(screen.getByText('My Title')).toBeInTheDocument()
  })

  it('renders a ReactNode title directly without wrapping in Typography', () => {
    render(
      <PageDrawer
        open
        onClose={vi.fn()}
        title={<span data-testid='custom-title'>Custom</span>}
      >
        content
      </PageDrawer>,
    )
    expect(screen.getByTestId('custom-title')).toBeInTheDocument()
  })

  it('renders children in the scrollable body', () => {
    render(
      <PageDrawer open onClose={vi.fn()} title='Title'>
        drawer body
      </PageDrawer>,
    )
    expect(screen.getByText('drawer body')).toBeInTheDocument()
  })

  it('renders headerActions next to the title', () => {
    render(
      <PageDrawer
        open
        onClose={vi.fn()}
        title='Title'
        headerActions={<button>Run action</button>}
      >
        content
      </PageDrawer>,
    )
    expect(screen.getByRole('button', {name: 'Run action'})).toBeInTheDocument()
  })

  it('renders titleIcon when provided', () => {
    render(
      <PageDrawer
        open
        onClose={vi.fn()}
        title='Title'
        titleIcon={<span data-testid='drawer-icon' />}
      >
        content
      </PageDrawer>,
    )
    expect(screen.getByTestId('drawer-icon')).toBeInTheDocument()
  })

  it('renders subHeader between header and body', () => {
    render(
      <PageDrawer
        open
        onClose={vi.fn()}
        title='Title'
        subHeader={<div>breadcrumb area</div>}
      >
        body
      </PageDrawer>,
    )
    expect(screen.getByText('breadcrumb area')).toBeInTheDocument()
  })

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn()
    render(
      <PageDrawer open onClose={onClose} title='Title'>
        content
      </PageDrawer>,
    )
    fireEvent.click(screen.getByRole('button', {name: 'Close drawer'}))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not render content when closed', () => {
    render(
      <PageDrawer open={false} onClose={vi.fn()} title='Title'>
        hidden content
      </PageDrawer>,
    )
    expect(screen.queryByText('hidden content')).not.toBeInTheDocument()
  })
})
