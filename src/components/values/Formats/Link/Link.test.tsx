import {Box, Link as MuiLink} from '@mui/material'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import {describe, expect, it} from 'vitest'

import Value from '../../Value/Value'
import Id from '../Id/Id'
import Text from '../Text/Text'
import Link from './Link'

describe('Link', () => {
  it('plain', () => {
    render(
      <Link component={MuiLink} href={'https://nomad-lab.eu/'}>
        nomad website
      </Link>,
    )
    const link = screen.getByRole('link', {name: 'nomad website'})
    expect(link.closest('a')).toHaveAttribute('href', 'https://nomad-lab.eu/')
  })

  it('with Text children', async () => {
    render(
      <Box sx={{maxWidth: 150}}>
        <Value value={'nomad website'} fullWidth>
          <Link component={MuiLink} href={'https://nomad-lab.eu/'}>
            <Text />
          </Link>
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

  it('with Id children', async () => {
    render(
      <Value value={'ASF234ASEFS'} fullWidth>
        <Link component={MuiLink} href={'EntryID'}>
          <Id />
        </Link>
      </Value>,
    )
    const link = screen.getByRole('link', {name: 'ASF234ASEFS'})
    expect(link.closest('a')).toHaveAttribute('href', 'EntryID')
  })
})
