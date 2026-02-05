import {screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import PageTree, {PageTreeItem} from './PageTree'

describe('PageTree component', () => {
  it('should render basic tree items', async () => {
    await renderWithRouter(
      <PageTree>
        <PageTreeItem itemId='item1' href='/test1' label='Item 1' />
        <PageTreeItem itemId='item2' href='/test2' label='Item 2' />
      </PageTree>,
    )

    expect(screen.getByText('Item 1')).toBeInTheDocument()
    expect(screen.getByText('Item 2')).toBeInTheDocument()
  })

  it('should render nested tree items', async () => {
    await renderWithRouter(
      <PageTree defaultExpandedItems={['parent']}>
        <PageTreeItem itemId='parent' label='Parent'>
          <PageTreeItem itemId='child' href='/child' label='Child' />
        </PageTreeItem>
      </PageTree>,
    )

    expect(screen.getByText('Parent')).toBeInTheDocument()
    expect(screen.getByText('Child')).toBeInTheDocument()
  })

  it('should render items with icons', async () => {
    await renderWithRouter(
      <PageTree>
        <PageTreeItem
          itemId='item1'
          href='/test1'
          label='Item 1'
          icon={<span data-testid='start-icon'>Icon</span>}
          endIcon={<span data-testid='end-icon'>EndIcon</span>}
        />
      </PageTree>,
    )

    expect(screen.getByText('Item 1')).toBeInTheDocument()
    expect(screen.getByTestId('start-icon')).toBeInTheDocument()
    expect(screen.getByTestId('end-icon')).toBeInTheDocument()
  })

  it('should create links for items with href', async () => {
    await renderWithRouter(
      <PageTree>
        <PageTreeItem itemId='item1' href='/test-path' label='Link Item' />
      </PageTree>,
    )

    const link = screen.getByRole('link', {name: /Link Item/i})
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/test-path')
  })

  it('should render disabled items', async () => {
    await renderWithRouter(
      <PageTree>
        <PageTreeItem
          itemId='item1'
          href='/test1'
          label='Disabled Item'
          disabled
        />
      </PageTree>,
    )

    expect(screen.getByText('Disabled Item')).toBeInTheDocument()
  })
})
