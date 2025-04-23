import {Link} from '@mui/material'
import {act, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {PropsWithChildren} from 'react'
import {vi} from 'vitest'

import entryRoute from '../../pages/entry/entryRoute'
import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {Layout} from '../layout/Layout'
import {RouteData} from '../routing/types'
import * as useRoute from '../routing/useRoute'
import * as useRouter from '../routing/useRouter'
import {SubSectionNav} from './SubSectionNavEditor'

describe('SubSectionNavEditor', async () => {
  const layout = {
    type: 'subSectionNav',
    property: 'test_subsection',
    editable: true,
    disableUnavailable: false,
  } as SubSectionNav

  function mockData(args?: {
    repeats?: boolean
    withLoading?: boolean
    empty?: boolean
    definitionsExtra?: Record<string, unknown>
  }) {
    const {
      repeats = false,
      withLoading = false,
      empty = false,
      definitionsExtra,
    } = args || {}
    const defaultSubSectionData = {
      test_quantity: 'test_value',
    }
    let subSectionData
    if (repeats) {
      if (empty) {
        subSectionData = []
      } else {
        subSectionData = [defaultSubSectionData]
      }
    } else {
      if (empty) {
        subSectionData = undefined
      } else {
        subSectionData = defaultSubSectionData
      }
    }
    const data = addDefinitions(
      {
        ...(subSectionData
          ? {
              test_subsection: subSectionData,
            }
          : {}),
      },
      definitionsExtra,
    )
    return mockArchive({
      data: withLoading ? undefined : data,
    })
  }

  const url = vi.fn()
  vi.spyOn(useRoute, 'default').mockReturnValue({
    url,
    fullMatch: [
      {
        path: '/test',
        route: {...entryRoute, path: '/test'},
      },
    ],
  } as unknown as RouteData)

  const createLink = vi
    .fn()
    .mockImplementation(({to, ...props}: {to: string} & PropsWithChildren) => (
      <Link href={to} {...props} />
    ))
  vi.spyOn(useRouter, 'default').mockReturnValue({
    createLink,
  } as unknown as useRouter.RouterValue)

  beforeEach(() => {
    url.mockReset()
  })

  it('initially renders with loading indicator', async () => {
    mockData({withLoading: true})
    render(<Layout layout={layout} />)
    expect(screen.queryByText('test subsection')).not.toBeInTheDocument()
  })

  it('renders sub section', async () => {
    mockData()
    render(<Layout layout={layout} />)
    expect(screen.getByText('test subsection')).toBeInTheDocument()
    expect(url).toHaveBeenCalledWith({path: '/test/archive/test_subsection'})
  })

  it('allows to remove non repeating sub section', async () => {
    const archive = mockData()
    render(<Layout layout={layout} />)
    expect(screen.getByText('test subsection')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', {name: 'remove'}))

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'remove',
      new_value: undefined,
      path: 'test_subsection',
    })
  })

  it('hides remove button for non repeating sub section if not editable', async () => {
    mockData()
    render(<Layout layout={{...layout, editable: false}} />)
    expect(screen.getByText('test subsection')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: 'remove'}),
    ).not.toBeInTheDocument()
  })

  it('allows to add non repeating sub section', async () => {
    const archive = mockData({
      empty: true,
      definitionsExtra: {test_subsection: {test_quantity: 'test_value'}},
    })
    render(<Layout layout={layout} />)
    const addButton = screen.getByRole('button', {name: 'add'})
    expect(addButton).toBeInTheDocument()
    await userEvent.click(addButton)

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      new_value: expect.objectContaining({m_def: expect.objectContaining({})}),
      path: 'test_subsection',
    })
  })

  it('hides add button for non repeating sub section if not editable', async () => {
    mockData({
      empty: true,
      definitionsExtra: {test_subsection: {test_quantity: 'test_value'}},
    })
    render(<Layout layout={{...layout, editable: false}} />)
    expect(screen.getByText('test subsection')).toBeInTheDocument()
    expect(screen.queryByRole('button', {name: 'add'})).not.toBeInTheDocument()
  })

  it('renders repeating sub section', async () => {
    mockData({repeats: true})
    render(<Layout layout={layout} />)
    expect(screen.getByText('test subsection')).toBeInTheDocument()
    expect(url).not.toHaveBeenCalled()
  })

  it('expands repeating sub section', async () => {
    mockData({repeats: true})
    render(<Layout layout={layout} />)
    expect(screen.getByText('test subsection')).toBeInTheDocument()
    await act(async () => {
      await userEvent.click(screen.getByText('test subsection'))
    })
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(url).toHaveBeenCalledWith({path: '/test/archive/test_subsection[0]'})
  })

  it('allows to remove repeating sub section', async () => {
    url.mockReturnValue('/test/archive/test_subsection[0]')
    const archive = mockData({repeats: true})
    render(<Layout layout={layout} />)
    await act(async () => {
      await userEvent.click(screen.getByText('test subsection'))
    })
    const removeButton = screen.getByRole('button', {name: 'remove'})
    await userEvent.click(removeButton)

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'remove',
      new_value: {},
      path: 'test_subsection/0',
    })
  })

  it('hides remove button for repeating sub section if not editable', async () => {
    mockData({repeats: true})
    render(<Layout layout={{...layout, editable: false}} />)
    await act(async () => {
      await userEvent.click(screen.getByText('test subsection'))
    })
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: 'remove'}),
    ).not.toBeInTheDocument()
  })

  it('allows to add repeating sub section', async () => {
    const archive = mockData({
      empty: true,
      repeats: true,
      definitionsExtra: {test_subsection: [{test_quantity: 'test_value'}]},
    })
    render(<Layout layout={layout} />)
    const addButton = screen.getByRole('button', {name: 'add'})
    await userEvent.click(addButton)

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      new_value: expect.objectContaining({}),
      path: 'test_subsection/0',
    })
  })

  it('hides add button for repeating sub section if not editable', async () => {
    mockData({empty: true, repeats: true})
    render(<Layout layout={{...layout, editable: false}} />)
    expect(screen.getByText('test subsection')).toBeInTheDocument()
    expect(screen.queryByRole('button', {name: 'add'})).not.toBeInTheDocument()
  })
})
