import {Button} from '@mui/material'
import {act, render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import {filesRoute} from '../../pages/upload/uploadRoute'
import Select, {SelectDialog, SelectDialogButton} from './Select'
import {Entity} from './useSelect'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const navigateData: any = {}
const onRender = vi.fn()
vi.mock('../routing/MemoryRouter', () => ({
  default: ({
    url,
    onNavigate,
  }: {
    url: string
    onNavigate: (data: typeof navigateData) => void
  }) => {
    onRender(url)
    return (
      <a
        role='button'
        title='Navigate'
        onClick={() => onNavigate(navigateData)}
      />
    )
  },
}))

beforeEach(() => {
  navigateData.location = ''
  navigateData.fullMatch = [
    {
      route: {},
      response: {},
    },
  ]
  vi.resetAllMocks()
})

describe('Select', () => {
  it('renders', () => {
    render(<Select initialPath='/' />)
    expect(onRender).toHaveBeenCalledWith('/')
    expect(onRender).toHaveBeenCalledTimes(1)
  })
  it.each([
    ['file', {route: filesRoute, response: {m_is: 'File'}}, '/foo'],
    ['directory', {route: filesRoute, response: {m_is: 'Directory'}}, '/foo'],
    ['file', {route: filesRoute, response: {m_is: 'Directory'}}, undefined],
    ['nonExistedEntity', {}, undefined],
  ])('allows to navigate to %s', (entity, matchData, expectedChange) => {
    const handleChange = vi.fn()
    render(
      <Select
        initialPath='/'
        entity={entity as Entity}
        onChange={handleChange}
      />,
    )

    navigateData.location = '/foo'
    navigateData.fullMatch[0] = matchData

    act(() => screen.getByRole('button', {name: 'Navigate'}).click())
    expect(handleChange).toHaveBeenCalledWith(expectedChange)
  })
})

describe('SelectDialog', () => {
  it('renders open', () => {
    render(<SelectDialog initialPath='/' open />)
    expect(onRender).toHaveBeenCalledWith('/')
    expect(onRender).toHaveBeenCalledTimes(1)
  })

  it('renders with title and description', () => {
    render(
      <SelectDialog
        initialPath='/'
        open
        title='testTitle'
        description='testDescription'
      />,
    )
    expect(screen.getByText('testTitle')).toBeInTheDocument()
    expect(screen.getByText('testDescription')).toBeInTheDocument()
  })

  it('renders close', () => {
    render(<SelectDialog initialPath='/' open={false} />)
    expect(onRender).not.toHaveBeenCalled()
  })

  it('allows to select', () => {
    const handleSelect = vi.fn()
    render(
      <SelectDialog
        initialPath='/'
        entity='file'
        open
        onSelect={handleSelect}
      />,
    )

    navigateData.location = '/foo'
    navigateData.fullMatch[0] = {
      route: filesRoute,
      response: {m_is: 'File'},
    }

    act(() => screen.getByRole('button', {name: 'Navigate'}).click())
    act(() => screen.getByRole('button', {name: 'Select'}).click())
    expect(handleSelect).toHaveBeenCalledWith('/foo')
  })

  it('disables select button', () => {
    render(<SelectDialog initialPath='/' entity='file' open />)
    expect(screen.getByRole('button', {name: 'Select'})).toBeDisabled()
  })

  it('can be cancled', () => {
    const handleCancel = vi.fn()
    render(<SelectDialog initialPath='/' open onCancel={handleCancel} />)
    act(() => screen.getByRole('button', {name: 'Cancel'}).click())
    expect(handleCancel).toHaveBeenCalled()
  })
})

describe('SelectDialogButton', () => {
  it('renders', () => {
    render(
      <SelectDialogButton initialPath='/' component={Button}>
        testButton
      </SelectDialogButton>,
    )
    expect(screen.getByText('testButton')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: 'Navigate'}),
    ).not.toBeInTheDocument()
  })

  it('opens the dialog', () => {
    render(
      <SelectDialogButton initialPath='/' component={Button}>
        testButton
      </SelectDialogButton>,
    )
    act(() => screen.getByText('testButton').click())
    expect(screen.getByRole('button', {name: 'Navigate'})).toBeInTheDocument()
  })

  it('handles cancel', () => {
    const handleSelect = vi.fn()
    render(
      <SelectDialogButton
        initialPath='/'
        component={Button}
        onSelect={handleSelect}
      >
        testButton
      </SelectDialogButton>,
    )
    act(() => screen.getByText('testButton').click())
    act(() => screen.getByRole('button', {name: 'Cancel'}).click())
    expect(
      screen.queryByRole('button', {name: 'Navigate'}),
    ).not.toBeInTheDocument()
    expect(handleSelect).not.toHaveBeenCalled()
  })

  it('handles select', () => {
    const handleSelect = vi.fn()
    navigateData.location = '/foo'
    navigateData.fullMatch[0] = {
      route: filesRoute,
      response: {m_is: 'File'},
    }

    render(
      <SelectDialogButton
        initialPath='/'
        component={Button}
        onSelect={handleSelect}
        entity='file'
      >
        testButton
      </SelectDialogButton>,
    )
    act(() => screen.getByText('testButton').click())
    act(() => screen.getByRole('button', {name: 'Navigate'}).click())
    act(() => screen.getByRole('button', {name: 'Select'}).click())
    expect(handleSelect).toHaveBeenCalledWith('/foo')
    expect(
      screen.queryByRole('button', {name: 'Navigate'}),
    ).not.toBeInTheDocument()
  })
})
