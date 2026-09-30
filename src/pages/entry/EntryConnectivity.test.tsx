import {screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import {ReferenceEntry, ReferencesCard} from './EntryConnectivity'

const referenceEntry: ReferenceEntry = {
  entry_id: 'entry-id',
  entry_name: 'Entry name',
  entry_type: 'Entry type value',
  mainfile: 'mainfile.yaml',
  upload_id: 'upload-id',
  referenced: true,
}

describe('ReferencesCard', () => {
  it('shows the legacy generic reference columns without Activity columns', async () => {
    await renderWithRouter(
      <ReferencesCard
        title='References'
        emptyMessage='No references'
        referenceEntries={[referenceEntry]}
      />,
    )

    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Type')).toBeInTheDocument()
    expect(screen.getByText('Mainfile')).toBeInTheDocument()
    expect(screen.queryByText('Activity Start Time')).not.toBeInTheDocument()
    expect(screen.queryByText('Upload ID')).not.toBeInTheDocument()
  })

  it('shows Activity columns only for entity history references', async () => {
    await renderWithRouter(
      <ReferencesCard
        title='Activity references'
        emptyMessage='No activities'
        referenceEntries={[
          {
            ...referenceEntry,
            activity_start_time: '2026-09-29T10:30:00Z',
          },
        ]}
        isEntityEntry
      />,
    )

    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Activity Start Time')).toBeInTheDocument()
    expect(screen.getByText('Entry Type')).toBeInTheDocument()
    expect(screen.queryByText('Mainfile')).not.toBeInTheDocument()
    expect(screen.queryByText('Upload ID')).not.toBeInTheDocument()
  })
})
