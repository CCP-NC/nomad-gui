import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useActionSchemas} from '../../hooks/useActions'
import RunActionButton from './RunActionButton'

vi.mock('../../hooks/useActions', () => ({
  useActionSchemas: vi.fn(),
}))

vi.mock('./RunActionDialog', () => ({
  default: ({open}: {open: boolean}) =>
    open ? <div data-testid='run-action-dialog'>Run action dialog</div> : null,
}))

const mockUseActionSchemas = vi.mocked(useActionSchemas)

beforeEach(() => {
  vi.clearAllMocks()
  mockUseActionSchemas.mockReturnValue({
    data: [
      {
        action_id: 'a',
        name: 'Action A',
        description: '',
        json_schema: {type: 'object', properties: {}},
        uiSchema: {},
      },
    ],
    isLoading: false,
  } as unknown as ReturnType<typeof useActionSchemas>)
})

describe('RunActionButton', () => {
  it('renders the default button label', () => {
    render(<RunActionButton />)
    expect(
      screen.getByRole('button', {name: 'Run action'}),
    ).toBeInTheDocument()
  })

  it('renders a custom button label', () => {
    render(<RunActionButton buttonLabel='Run it now' />)
    expect(
      screen.getByRole('button', {name: 'Run it now'}),
    ).toBeInTheDocument()
  })

  it('disables the button when disabled prop is true', () => {
    render(<RunActionButton disabled />)
    expect(screen.getByRole('button', {name: 'Run action'})).toBeDisabled()
  })

  it('disables the button while schemas are loading', () => {
    mockUseActionSchemas.mockReturnValue({
      data: undefined,
      isLoading: true,
    } as unknown as ReturnType<typeof useActionSchemas>)
    render(<RunActionButton />)
    expect(screen.getByRole('button', {name: 'Run action'})).toBeDisabled()
  })

  it('disables the button when there are no available schemas', () => {
    mockUseActionSchemas.mockReturnValue({
      data: [],
      isLoading: false,
    } as unknown as ReturnType<typeof useActionSchemas>)
    render(<RunActionButton />)
    expect(screen.getByRole('button', {name: 'Run action'})).toBeDisabled()
  })

  it('opens the dialog when clicked', async () => {
    const user = userEvent.setup()
    render(<RunActionButton />)

    expect(screen.queryByTestId('run-action-dialog')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', {name: 'Run action'}))
    expect(screen.getByTestId('run-action-dialog')).toBeInTheDocument()
  })
})
