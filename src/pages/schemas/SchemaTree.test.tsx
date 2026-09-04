import {ThemeProvider, createTheme} from '@mui/material/styles'
import {Link} from '@tanstack/react-router'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React, {ComponentProps} from 'react'
import {afterAll, beforeEach, describe, expect, it, vi} from 'vitest'

import {lightTheme} from '../../components/theme/themeOptions'
import {
  clearFetchedMetainfoCache,
  globalMetainfo,
  sectionMDef,
  subSectionMDef,
} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'
import {SchemaTree} from './SchemaTree'

vi.mock('@tanstack/react-router', () => ({
  Link: ({children, to, onClick, ...rest}: ComponentProps<typeof Link>) => (
    <a href={to as string} onClick={onClick} {...rest}>
      {children as React.ReactNode}
    </a>
  ),
}))

const theme = createTheme(lightTheme, {
  transitions: {create: () => 'none'},
})

const previousData = globalMetainfo.data

const definitions = {
  'metainfo/runschema.method/section_definitions/Method': {
    m_def: sectionMDef,
    name: 'Method',
    base_sections: [],
    quantities: [],
    sub_sections: [
      {
        m_def: subSectionMDef,
        name: 'dft',
        repeats: false,
        sub_section: 'metainfo/runschema.method/section_definitions/DFT',
      },
    ],
  },
  'metainfo/runschema.method/section_definitions/DFT': {
    m_def: sectionMDef,
    name: 'DFT',
    base_sections: [],
    quantities: [],
    sub_sections: [],
  },
  'metainfo/runschema.run/section_definitions/Run': {
    m_def: sectionMDef,
    name: 'Run',
    base_sections: [],
    quantities: [],
    sub_sections: [],
  },
} as unknown as JSONObject

function renderTree(path = '') {
  return render(
    <ThemeProvider theme={theme}>
      <SchemaTree path={path} />
    </ThemeProvider>,
  )
}

describe('SchemaTree', () => {
  beforeEach(() => {
    globalMetainfo.data = definitions
    clearFetchedMetainfoCache()
  })

  afterAll(() => {
    globalMetainfo.data = previousData
    clearFetchedMetainfoCache()
  })

  it('keeps a manually expanded subtree when another definition is selected', async () => {
    const user = userEvent.setup()
    const {rerender} = renderTree()

    await user.click(screen.getByRole('button', {name: 'Expand item'}))
    await screen.findByText('Method')

    const methodExpand = screen
      .getAllByRole('button', {name: 'Expand item'})
      .at(-1) as HTMLElement
    await user.click(methodExpand)
    await screen.findByText('dft')

    // Navigating to a sibling rebuilds the package children; the loaded
    // subtree under Method must survive so it stays in sync with its chevron.
    rerender(
      <ThemeProvider theme={theme}>
        <SchemaTree path='runschema/Run' />
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(screen.getByText('dft')).toBeInTheDocument()
    })
    // Package and Method both stay expanded.
    expect(screen.getAllByRole('button', {name: 'collapse item'})).toHaveLength(
      2,
    )
  })
})
