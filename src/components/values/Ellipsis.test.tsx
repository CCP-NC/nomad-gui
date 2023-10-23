import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'
import {Box} from '@mui/material'
import Ellipsis from './Ellipsis'
import userEvent from '@testing-library/user-event'
import React from 'react'

describe('Ellipsis Components', () => {
  it('ellipsis', async () => {
    render(
      <Box sx={{maxWidth: 150}}>
        <Ellipsis>pathToFolder/filename.txt</Ellipsis>
      </Box>,
    )
    const text = screen.getByText('pathToFolder/filename.txt')
    const computedStyle = window.getComputedStyle(text)
    await expect(computedStyle.textOverflow).toBe('ellipsis')
  })
})
