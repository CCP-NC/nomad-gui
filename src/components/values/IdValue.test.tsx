import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'
import React from 'react'
import IdValue from './IdValue'
import ValueControl from './ValueControl'

describe('IdValue Components', () => {
  it('monospace', async () => {
    render(
      <ValueControl value={'Aii9iGX1Z42VS3SF3'}>
        <IdValue />
      </ValueControl>,
    )
    const id = screen.getByText('Aii9iGX1Z42VS3SF3')
    const computedStyle = window.getComputedStyle(id)
    await expect(computedStyle.fontFamily).toBe('monospace')
  })
})
