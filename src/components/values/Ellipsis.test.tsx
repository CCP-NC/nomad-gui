import {Box} from '@mui/material'
import {render, screen} from '@testing-library/react'
import React from 'react'
import {describe, expect, it} from 'vitest'

import Ellipsis from './Ellipsis'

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
