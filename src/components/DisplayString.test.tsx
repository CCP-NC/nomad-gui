import {Box} from '@mui/material'
import {render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import {describe, expect, it} from 'vitest'

import DisplayString from './DisplayString'

describe('DisplayString', () => {
  it('has ellipsis', async () => {
    render(
      <Box sx={{maxWidth: 150}}>
        <DisplayString>pathToFolder/filename.txt</DisplayString>
      </Box>,
    )
    const text = screen.getByText('pathToFolder/filename.txt')
    const computedStyle = window.getComputedStyle(text)
    await expect(computedStyle.textOverflow).toBe('ellipsis')
  })

  it('tooltip shows on hover', async () => {
    render(
      <Box sx={{maxWidth: 150}}>
        <DisplayString tooltip={'tooltip hint'}>text</DisplayString>
      </Box>,
    )
    const text = screen.getByText('text')
    await userEvent.hover(text)
    await waitFor(() =>
      expect(screen.queryByRole('tooltip')).toBeInTheDocument(),
    )
    expect(await screen.findByRole('tooltip')).toBeInTheDocument()
    const tooltip = screen.getByRole('tooltip')
    expect(await within(tooltip).getByText('tooltip hint')).toBeInTheDocument()
  })
})
