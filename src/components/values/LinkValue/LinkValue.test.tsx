import {Box, Link} from '@mui/material'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import {describe, expect, it} from 'vitest'

import IdValue from '../IdValue/IdValue'
import TextValue from '../TextValue/TextValue'
import Value from '../Value/Value'
import LinkValue from './LinkValue'

describe('LinkValue Components', () => {
  it('plain', () => {
    render(
      <LinkValue component={Link} href={'https://nomad-lab.eu/'}>
        nomad website
      </LinkValue>,
    )
    const link = screen.getByRole('link', {name: 'nomad website'})
    expect(link.closest('a')).toHaveAttribute('href', 'https://nomad-lab.eu/')
  })

  it('TextValue', async () => {
    render(
      <Box sx={{maxWidth: 150}}>
        <Value value={'nomad website'} fullWidth>
          <LinkValue component={Link} href={'https://nomad-lab.eu/'}>
            <TextValue />
          </LinkValue>
        </Value>
      </Box>,
    )
    const link = screen.getByRole('link', {name: 'nomad website'})
    expect(link.closest('a')).toHaveAttribute('href', 'https://nomad-lab.eu/')
    await userEvent.hover(link)
    await waitFor(() =>
      expect(screen.queryByTitle('nomad website')).not.toBeInTheDocument(),
    )
  })

  it('IdValue', async () => {
    render(
      <Value value={'ASF234ASEFS'} fullWidth>
        <LinkValue component={Link} href={'EntryID'}>
          <IdValue />
        </LinkValue>
      </Value>,
    )
    const link = screen.getByRole('link', {name: 'ASF234ASEFS'})
    expect(link.closest('a')).toHaveAttribute('href', 'EntryID')
  })
})
