import {render} from '@testing-library/react'
import React from 'react'
import {vi} from 'vitest'
import {LinkProps} from 'wouter'

import MainMenu from './MainMenu'

vi.mock('../routing/useRoute', () => ({
  default: () => ({
    matches: () => false,
  }),
}))

vi.mock('../routing/Link', () => ({
  default: React.forwardRef<HTMLAnchorElement, LinkProps>(function Link(
    {children},
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    ref,
  ) {
    return children
  }),
}))

describe('MainMenu', () => {
  it('renders', () => {
    render(<MainMenu />)
  })
})
