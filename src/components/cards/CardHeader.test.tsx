import {Button} from '@mui/material'
import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {CardHeader} from './CardHeader'

describe('CardHeader', () => {
  it('renders title and actions', () => {
    render(<CardHeader title='Section Title' actions={<Button>Action</Button>} />)

    expect(screen.getByText('Section Title')).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Action'})).toBeInTheDocument()
  })

  it('renders leading element in avatar slot and separates content for mobile', () => {
    render(
      <CardHeader
        leading={<button aria-label='Back'>Back</button>}
        title='NexusDataConverter'
        actions={<button aria-label='Save'>Save</button>}
      />,
    )

    const backButton = screen.getByRole('button', {name: 'Back'})
    const saveButton = screen.getByRole('button', {name: 'Save'})
    const title = screen.getByRole('heading', {name: 'NexusDataConverter'})

    expect(backButton).toBeInTheDocument()
    expect(saveButton).toBeInTheDocument()
    expect(title).toBeInTheDocument()

    const avatarSlot = backButton.closest('.MuiCardHeader-avatar')
    const actionSlot = saveButton.closest('.MuiCardHeader-action')
    const contentSlot = title.closest('.MuiCardHeader-content')

    expect(avatarSlot).not.toBeNull()
    expect(actionSlot).not.toBeNull()
    expect(contentSlot).not.toBeNull()
  })
})
