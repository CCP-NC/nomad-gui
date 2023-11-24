import {Box} from '@mui/material'
import {render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import {describe, expect, it} from 'vitest'

import Value from '../Value/Value'
import IdValue from './IdValue'

describe('Ellipsis Components', () => {
  it('ellipsis', async () => {
    render(
      <Box sx={{maxWidth: 150}}>
        <Value value={'Aii9iGX1Z42VS3SF3'}>
          <IdValue abbreviated={5} />
        </Value>
      </Box>,
    )
    const text = screen.getByText('Aii9i')
    const computedStyle = window.getComputedStyle(text)
    await expect(computedStyle.textOverflow).toBe('ellipsis')
    await userEvent.hover(text)
    await waitFor(() =>
      expect(screen.queryByRole('tooltip')).toBeInTheDocument(),
    )
    expect(await screen.findByRole('tooltip')).toBeInTheDocument()
    const tooltip = screen.getByRole('tooltip')
    expect(
      await within(tooltip).getByText('Aii9iGX1Z42VS3SF3'),
    ).toBeInTheDocument()
  })
})
