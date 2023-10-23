import {render, screen, waitFor} from '@testing-library/react'
import {describe, expect, it} from 'vitest'
import userEvent from '@testing-library/user-event'
import LinkValue from './LinkValue'
import ValueControl from './ValueControl'
import React from 'react'
import {Box, Link} from '@mui/material'
import TextValue from './TextValue'
import IdValue from './IdValue'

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
        <ValueControl value={'nomad website'} fullWidth>
          <LinkValue component={Link} href={'https://nomad-lab.eu/'}>
            <TextValue />
          </LinkValue>
        </ValueControl>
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
      <ValueControl value={'ASF234ASEFS'} fullWidth>
        <LinkValue component={Link} href={'EntryID'}>
          <IdValue />
        </LinkValue>
      </ValueControl>,
    )
    const link = screen.getByRole('link', {name: 'ASF234ASEFS'})
    expect(link.closest('a')).toHaveAttribute('href', 'EntryID')
  })
})
