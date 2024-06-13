import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import {EntryResponse} from '../../models/responseModels'
import EditorContext from './EditorContext'
import EntryMetadataEditor from './EntryMetadataEditor'

describe('EntryMetadataEditor', () => {
  it('renders with name and id', () => {
    vi.mock('../routing/useRouteData', () => ({
      default: vi.fn().mockReturnValue({
        entry_id: 'test-id',
        mainfile_path: 'test-path',
        metadata: {
          entry_name: 'test-name',
          references: ['test-reference'],
          datasets: [
            {
              dataset_name: 'test-dataset',
            },
          ],
        },
      } as EntryResponse),
    }))

    render(
      <EditorContext>
        <EntryMetadataEditor editable expandedByDefault />
      </EditorContext>,
    )

    expect(screen.getByDisplayValue('test-name')).toBeInTheDocument()
    expect(screen.getByText('test-id')).toBeInTheDocument()
    expect(screen.getByText('test-path')).toBeInTheDocument()
    expect(screen.getByDisplayValue('test-reference')).toBeInTheDocument()
    expect(screen.getByText('test-dataset')).toBeInTheDocument()
  })
})
