import {Box} from '@mui/material'
import {render, screen} from '@testing-library/react'
import React from 'react'
import {describe, expect, it} from 'vitest'

import MatrixControl from './MatrixControl'

describe('MatrixControl Components', () => {
  it('virtualization', () => {
    render(
      <Box sx={{width: 50}}>
        <MatrixControl
          data={[
            ['tl1', 'tl2', 'bl1', 'bl2'],
            ['tl3', 'tl4', 'bl3', 'bl4'],
            ['tr1', 'tr2', 'br1', 'br2'],
            ['tr3', 'tr4', 'br3', 'br4'],
          ]}
          maxHeight={20}
        />
      </Box>,
    )
    screen.getByText('tl1')
    screen.getByText('tl2')
    screen.getByText('tl3')
    screen.getByText('tl4')

    expect(screen.queryByText('bl1')).not.toBeInTheDocument()
    expect(screen.queryByText('bl2')).not.toBeInTheDocument()
    expect(screen.queryByText('bl3')).not.toBeInTheDocument()
    expect(screen.queryByText('bl4')).not.toBeInTheDocument()

    expect(screen.queryByText('tr1')).not.toBeInTheDocument()
    expect(screen.queryByText('tr2')).not.toBeInTheDocument()
    expect(screen.queryByText('tr3')).not.toBeInTheDocument()
    expect(screen.queryByText('tr4')).not.toBeInTheDocument()

    expect(screen.queryByText('br1')).not.toBeInTheDocument()
    expect(screen.queryByText('br2')).not.toBeInTheDocument()
    expect(screen.queryByText('br3')).not.toBeInTheDocument()
    expect(screen.queryByText('br4')).not.toBeInTheDocument()
  })

  it('maxHeight', () => {
    render(
      <Box sx={{width: 50}}>
        <MatrixControl
          data={[
            ['tl1', 'tl2', 'bl1', 'bl2'],
            ['tl3', 'tl4', 'bl3', 'bl4'],
            ['tr1', 'tr2', 'br1', 'br2'],
            ['tr3', 'tr4', 'br3', 'br4'],
          ]}
          maxHeight={30}
        />
      </Box>,
    )
    screen.getByText('tl1')
    screen.getByText('tl2')
    screen.getByText('tl3')
    screen.getByText('tl4')

    screen.getByText('bl1')
    expect(screen.queryByText('bl2')).not.toBeInTheDocument()
    screen.getByText('bl3')
    expect(screen.queryByText('bl4')).not.toBeInTheDocument()

    expect(screen.queryByText('tr1')).not.toBeInTheDocument()
    expect(screen.queryByText('tr2')).not.toBeInTheDocument()
    expect(screen.queryByText('tr3')).not.toBeInTheDocument()
    expect(screen.queryByText('tr4')).not.toBeInTheDocument()

    expect(screen.queryByText('br1')).not.toBeInTheDocument()
    expect(screen.queryByText('br2')).not.toBeInTheDocument()
    expect(screen.queryByText('br3')).not.toBeInTheDocument()
    expect(screen.queryByText('br4')).not.toBeInTheDocument()
  })

  it('transpose', () => {
    render(
      <Box sx={{width: 50}}>
        <MatrixControl
          data={[
            ['tl1', 'tl2', 'bl1', 'bl2'],
            ['tl3', 'tl4', 'bl3', 'bl4'],
            ['tr1', 'tr2', 'br1', 'br2'],
            ['tr3', 'tr4', 'br3', 'br4'],
          ]}
          maxHeight={30}
          transpose={true}
        />
      </Box>,
    )
    screen.getByText('tl1')
    screen.getByText('tl2')
    screen.getByText('tl3')
    screen.getByText('tl4')

    screen.getByText('tr1')
    screen.getByText('tr2')
    expect(screen.queryByText('tr3')).not.toBeInTheDocument()
    expect(screen.queryByText('tr4')).not.toBeInTheDocument()

    expect(screen.queryByText('bl1')).not.toBeInTheDocument()
    expect(screen.queryByText('bl2')).not.toBeInTheDocument()
    expect(screen.queryByText('bl3')).not.toBeInTheDocument()
    expect(screen.queryByText('bl4')).not.toBeInTheDocument()

    expect(screen.queryByText('br1')).not.toBeInTheDocument()
    expect(screen.queryByText('br2')).not.toBeInTheDocument()
    expect(screen.queryByText('br3')).not.toBeInTheDocument()
    expect(screen.queryByText('br4')).not.toBeInTheDocument()
  })
})
