import {render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import ProjectTransferOptionsFields, {
  defaultProjectTransferOptions,
} from './ProjectTransferOptionsFields'

describe('ProjectTransferOptionsFields', () => {
  it('shows bundle content options with backend defaults and no format selector', () => {
    render(
      <ProjectTransferOptionsFields
        options={defaultProjectTransferOptions}
        onChange={vi.fn()}
      />,
    )

    expect(
      screen.queryByRole('combobox', {name: 'Format'}),
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText('Include raw files')).toBeChecked()
    expect(screen.getByLabelText('Include processed archives')).toBeChecked()
    expect(screen.getByLabelText('Include dataset references')).toBeChecked()
    expect(screen.getByLabelText('Include schemas')).not.toBeChecked()
  })
})
