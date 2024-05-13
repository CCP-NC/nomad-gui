import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import EntryEditor from './EntryEditor'
import EntryMetadataEditor from './EntryMetadataEditor'

describe('EntryMetadataEditor', () => {
  it('renders with name and id', () => {
    vi.mock('../routing/useRouteData', () => ({
      default: vi.fn().mockReturnValue({
        entry_name: 'test_name',
        entry_id: 'test_id',
      }),
    }))

    render(
      <EntryEditor>
        <EntryMetadataEditor />
      </EntryEditor>,
    )

    expect(screen.getByDisplayValue('test_name')).toBeInTheDocument()
    expect(screen.getByText('test_id')).toBeInTheDocument()
  })
})
