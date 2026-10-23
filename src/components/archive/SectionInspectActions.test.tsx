import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Section} from '../../utils/metainfo'
import SectionInspectActions from './SectionInspectActions'

const mockOpenSchemaDrawer = vi.fn()

vi.mock('./useArchive', () => ({
  useArchiveProperty: () => ({source: {data: {name: 'test'}}}),
}))

vi.mock('./SchemaDrawerContext', () => ({
  useSchemaDrawer: () => ({openSchemaDrawer: mockOpenSchemaDrawer}),
}))

const mockDefinition = {
  name: 'TestData',
  m_def: 'test.TestData',
} as unknown as Section

describe('SectionInspectActions', () => {
  it('renders direct icon buttons on desktop', async () => {
    render(
      <SectionInspectActions
        path='data'
        definition={mockDefinition}
        variant='icons'
      />,
    )

    expect(
      screen.getByRole('button', {name: 'View JSON'}),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: 'View section schema'}),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: 'More options'}),
    ).not.toBeInTheDocument()
  })

  it('renders an overflow menu button in menu mode and opens menu with actions', async () => {
    mockOpenSchemaDrawer.mockClear()
    const user = userEvent.setup()

    render(
      <SectionInspectActions
        path='data'
        definition={mockDefinition}
        variant='menu'
      />,
    )

    expect(
      screen.queryByRole('button', {name: 'View JSON'}),
    ).not.toBeInTheDocument()
    const moreButton = screen.getByRole('button', {name: 'More options'})
    expect(moreButton).toBeInTheDocument()

    // Open menu
    await user.click(moreButton)
    expect(screen.getByRole('menu')).toBeInTheDocument()

    const viewJsonItem = screen.getByRole('menuitem', {name: 'View JSON'})
    const viewSchemaItem = screen.getByRole('menuitem', {
      name: 'View section schema',
    })
    expect(viewJsonItem).toBeInTheDocument()
    expect(viewSchemaItem).toBeInTheDocument()

    // Clicking schema option calls openSchemaDrawer
    await user.click(viewSchemaItem)
    expect(mockOpenSchemaDrawer).toHaveBeenCalledWith(mockDefinition)
  })
})
