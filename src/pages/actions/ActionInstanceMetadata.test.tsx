import {screen} from '@testing-library/react'

import {formatDate} from '../../utils/date'
import {render} from '../../utils/test.helper'
import ActionInstanceMetadata from './ActionInstanceMetadata'

describe('ActionInstanceMetadata', () => {
  const metadata = {
    action_instance_id: '123',
    action_id: 'test_action',
    status: 'RUNNING',
    created_at: '2022-01-01T00:00:00Z',
    updated_at: '2022-01-01T00:00:00Z',
  }

  it('should render the metadata', () => {
    render(<ActionInstanceMetadata metadata={metadata} />)

    expect(screen.getByText('Action Instance Id:')).toBeInTheDocument()
    expect(screen.getByText('123')).toBeInTheDocument()

    expect(screen.getByText('Action Id:')).toBeInTheDocument()
    expect(screen.getByText('test_action')).toBeInTheDocument()

    expect(screen.getByText('Status:')).toBeInTheDocument()
    expect(screen.getByText('processing')).toBeInTheDocument()

    const expectedDate = formatDate(metadata.created_at)
    expect(screen.getByText('Created At:')).toBeInTheDocument()
    expect(screen.getAllByText(expectedDate)[0]).toBeInTheDocument()

    expect(screen.getByText('Updated At:')).toBeInTheDocument()
    expect(screen.getAllByText(expectedDate)[1]).toBeInTheDocument()
  })
})
