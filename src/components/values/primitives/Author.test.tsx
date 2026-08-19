import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {act} from 'react'
import {vi} from 'vitest'

import Author, {AuthorData} from './Author'

const {mockUsers, mockSuggestions, mockGetUsers} = vi.hoisted(() => {
  const users: AuthorData[] = [
    {
      user_id: '1',
      first_name: 'John',
      last_name: 'Doe',
      affiliation: 'University',
      affiliation_address: '123 Main St',
    },
  ]

  return {
    mockUsers: users,
    mockSuggestions: [...users],
    mockGetUsers: vi.fn().mockResolvedValue(users),
  }
})

vi.mock('../../../hooks/useUserSearch', () => ({
  useUserSearch: vi.fn(() => ({
    setQuery: vi.fn(),
    suggestions: mockSuggestions,
    searching: false,
    getUsers: mockGetUsers,
  })),
}))

describe('Author', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSuggestions.splice(0, mockSuggestions.length, ...mockUsers)
  })

  it('renders autocomplete combobox', async () => {
    await act(async () => {
      render(<Author value={{}} editable />)
    })
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('renders editable fields when editable=true', async () => {
    await act(async () => {
      render(<Author value={{}} editable />)
    })
    expect(screen.getByRole('combobox')).toBeEnabled()
    const inputs = screen.getAllByRole('textbox')
    // first, last, affiliation, email, address
    expect(inputs.length).toBe(5)
  })

  it('selects user from autocomplete and calls onChange', async () => {
    const handleChange = vi.fn()
    await act(async () => {
      render(<Author value={{}} editable onChange={handleChange} />)
    })

    const combo = screen.getByRole('combobox')
    await act(async () => {
      await userEvent.click(combo)
      await userEvent.type(combo, 'John', {delay: 10})
    })

    const option = await screen.findByText('John Doe (University)', {
      selector: '[role="option"]',
    })
    expect(option).toBeInTheDocument()

    await act(async () => {
      await userEvent.click(option)
    })
    expect(handleChange).toHaveBeenCalledWith({
      user_id: '1',
      first_name: 'John',
      last_name: 'Doe',
      affiliation: 'University',
      affiliation_address: '123 Main St',
    })
  })

  it('updates first name manually and calls onChange', async () => {
    const handleChange = vi.fn()
    await act(async () => {
      render(<Author value={{}} editable onChange={handleChange} />)
    })

    const firstInput = screen.getAllByRole('textbox')[0]
    await act(async () => {
      await userEvent.clear(firstInput)
      await userEvent.type(firstInput, 'Jane', {delay: 10})
      await userEvent.tab()
    })

    await waitFor(() => {
      expect(firstInput).toHaveValue('Jane')
      expect(handleChange).toHaveBeenCalledWith({first_name: 'Jane'})
    })
  })

  it('reflects updated props via rerender', async () => {
    const {rerender} = render(<Author value={{}} editable />)
    await act(async () => {
      rerender(<Author value={{first_name: 'Jane'}} editable />)
    })
    await waitFor(() => {
      const firstInput = screen.getAllByRole('textbox')[0]
      expect(firstInput).toHaveValue('Jane')
    })
  })

  it('in user layout, only shows combobox', async () => {
    await act(async () => {
      render(<Author value={{}} layout='User' editable />)
    })
    expect(screen.queryAllByRole('textbox').length).toBe(0)
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('fetches user data when user_id prop changes', async () => {
    await act(async () => {
      render(<Author value={{user_id: '1'}} editable />)
    })
    await waitFor(() => {
      expect(mockGetUsers).toHaveBeenCalledWith({user_id: '1'})
    })
  })

  it('does not report a resolved user as invalid when search suggestions are empty', async () => {
    mockSuggestions.splice(0)
    const handleError = vi.fn()

    await act(async () => {
      render(
        <Author
          value={{user_id: '1'}}
          editable
          onError={handleError}
        />,
      )
    })

    await waitFor(() =>
      expect(
        screen.getByDisplayValue('John Doe (University)'),
      ).toBeInTheDocument(),
    )
    expect(handleError).not.toHaveBeenCalled()
  })
})
