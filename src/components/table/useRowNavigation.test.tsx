import {fireEvent, render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {getSearchResultRowLink} from '../search/searchResultNavigation'
import {useRowNavigation} from './useRowNavigation'

const navigate = vi.fn()
const buildLocation = vi.fn(({to}: {to: string}) => ({href: to}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigate,
  useRouter: () => ({buildLocation}),
}))

function NavigationHarness({entryId}: {entryId?: string} = {}) {
  const navigation = useRowNavigation()(
    entryId
      ? (getSearchResultRowLink(entryId) ?? {
          to: '/apps/ai-toolkit/entry-1',
        })
      : {to: '/apps/ai-toolkit/entry-1'},
  )

  return (
    <table>
      <tbody>
        <tr data-testid='row' role='link' {...navigation}>
          <td>
            <span>Result cell</span>
            <button type='button'>External action</button>
          </td>
        </tr>
      </tbody>
    </table>
  )
}

describe('useRowNavigation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('navigates when a linked row receives Enter', () => {
    render(<NavigationHarness />)

    fireEvent.keyDown(screen.getByTestId('row'), {key: 'Enter'})

    expect(navigate).toHaveBeenCalledWith({to: '/apps/ai-toolkit/entry-1'})
  })

  it('does not navigate when an interactive child is clicked', () => {
    render(<NavigationHarness />)

    fireEvent.click(screen.getByRole('button', {name: 'External action'}))

    expect(navigate).not.toHaveBeenCalled()
    expect(buildLocation).not.toHaveBeenCalled()
  })

  it('navigates when a non-interactive row descendant is clicked', () => {
    render(<NavigationHarness />)

    fireEvent.click(screen.getByText('Result cell'))

    expect(navigate).toHaveBeenCalledWith({to: '/apps/ai-toolkit/entry-1'})
  })

  it('navigates from the visible cell for the Alexandria failing result', () => {
    render(
      <NavigationHarness entryId='zsv4hv9jtoSYdE36FMihjby70swk' />,
    )

    fireEvent.click(screen.getByText('Result cell'))

    expect(navigate).toHaveBeenCalledWith({
      to: 'zsv4hv9jtoSYdE36FMihjby70swk',
    })
  })
})
