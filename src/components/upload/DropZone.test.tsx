import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import DropZone from './DropZone'

describe('DropZone', () => {
  it('accepts drops on the styled outer box, not just its content', () => {
    const onDrop = vi.fn()
    render(
      <DropZone rootProps={{onDrop, id: 'zone'}} sx={{height: 180, p: 2}}>
        <span>content</span>
      </DropZone>,
    )

    const zone = document.getElementById('zone')!
    // The root props must sit on the element that carries `sx` (height and
    // padding), so drops in the empty area below the content are handled.
    expect(zone).toHaveStyle({height: '180px'})
    expect(screen.getByText('content').parentElement).toBe(zone)

    fireEvent.drop(zone)
    expect(onDrop).toHaveBeenCalledOnce()
  })

  it('shows the active label while dragging', () => {
    render(
      <DropZone isDragActive activeLabel='Drop here'>
        <span>content</span>
      </DropZone>,
    )

    expect(screen.getByText('Drop here')).toBeInTheDocument()
  })
})
