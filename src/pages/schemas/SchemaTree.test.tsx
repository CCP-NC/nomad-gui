import {ThemeProvider, createTheme} from '@mui/material/styles'
import {Link} from '@tanstack/react-router'
import {render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React, {ComponentProps} from 'react'
import {afterAll, afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {lightTheme} from '../../components/theme/themeOptions'
import {
  clearFetchedMetainfoCache,
  globalMetainfo,
  quantityMDef,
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

// Matches DEFAULT_PAGE_SIZE in SchemaTree.tsx
const PAGE_SIZE = 20

function padded(i: number): string {
  return String(i).padStart(2, '0')
}

/** `count` distinct packages (root prefixes), one leaf section each. */
function makeManyPackagesDefinitions(count: number): JSONObject {
  const defs: Record<string, unknown> = {}
  for (let i = 0; i < count; i++) {
    defs[`metainfo/pkg${padded(i)}/section_definitions/Section`] = {
      m_def: sectionMDef,
      name: 'Section',
      base_sections: [],
      quantities: [],
      sub_sections: [],
    }
  }
  return defs as unknown as JSONObject
}

/** A single package (`bigpkg`) with `count` leaf sections, each with one quantity. */
function makeManySectionsDefinitions(count: number): JSONObject {
  const defs: Record<string, unknown> = {}
  for (let i = 0; i < count; i++) {
    const name = `Section${padded(i)}`
    defs[`metainfo/bigpkg/section_definitions/${name}`] = {
      m_def: sectionMDef,
      name,
      base_sections: [],
      quantities: [
        {
          m_def: quantityMDef,
          name: 'value',
          type: {type_kind: 'python', type_data: 'str'},
          shape: [],
        },
      ],
      sub_sections: [],
    }
  }
  return defs as unknown as JSONObject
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

describe('SchemaTree pagination', () => {
  afterEach(() => {
    globalMetainfo.data = previousData
    clearFetchedMetainfoCache()
  })

  it('paginates the root package list client-side', async () => {
    const user = userEvent.setup()
    globalMetainfo.data = makeManyPackagesDefinitions(25)
    clearFetchedMetainfoCache()
    renderTree()

    expect(
      screen.getAllByRole('button', {name: 'Expand item'}),
    ).toHaveLength(PAGE_SIZE)
    expect(screen.getByText('pkg00')).toBeInTheDocument()
    expect(screen.getByText('pkg19')).toBeInTheDocument()
    expect(screen.queryByText('pkg20')).not.toBeInTheDocument()

    const pagination = screen.getByTestId('pagination-root-container')
    expect(within(pagination).getByText('1-20 of 25')).toBeInTheDocument()

    await user.click(
      within(pagination).getByRole('button', {name: 'go-to-next-page'}),
    )

    await screen.findByText('pkg20')
    expect(screen.getByText('pkg24')).toBeInTheDocument()
    expect(screen.queryByText('pkg00')).not.toBeInTheDocument()
    expect(
      screen.getAllByRole('button', {name: 'Expand item'}),
    ).toHaveLength(25 - PAGE_SIZE)
    expect(
      within(screen.getByTestId('pagination-root-container')).getByText(
        '21-25 of 25',
      ),
    ).toBeInTheDocument()
  })

  it('paginates a package with more sections than the page size', async () => {
    const user = userEvent.setup()
    globalMetainfo.data = makeManySectionsDefinitions(25)
    clearFetchedMetainfoCache()
    renderTree()

    await user.click(screen.getByRole('button', {name: 'Expand item'}))
    await screen.findByText('Section00')

    expect(screen.getByText('Section19')).toBeInTheDocument()
    expect(screen.queryByText('Section20')).not.toBeInTheDocument()

    const pagination = screen.getByTestId('pagination-bigpkg-container')
    expect(within(pagination).getByText('1-20 of 25')).toBeInTheDocument()

    await user.click(
      within(pagination).getByRole('button', {name: 'go-to-next-page'}),
    )

    await screen.findByText('Section20')
    expect(screen.getByText('Section24')).toBeInTheDocument()
    expect(screen.queryByText('Section00')).not.toBeInTheDocument()
    expect(
      within(screen.getByTestId('pagination-bigpkg-container')).getByText(
        '21-25 of 25',
      ),
    ).toBeInTheDocument()
  })

  it('jumps to the page containing a deep-linked section', async () => {
    globalMetainfo.data = makeManySectionsDefinitions(25)
    clearFetchedMetainfoCache()
    // Section23 is the 24th of 25 sections alphabetically — page 2.
    renderTree('bigpkg/Section23')

    await screen.findByText('Section23')
    expect(screen.queryByText('Section00')).not.toBeInTheDocument()
    expect(
      within(screen.getByTestId('pagination-bigpkg-container')).getByText(
        '21-25 of 25',
      ),
    ).toBeInTheDocument()
  })

  it('jumps to the page containing the section that owns a deep-linked quantity', async () => {
    globalMetainfo.data = makeManySectionsDefinitions(25)
    clearFetchedMetainfoCache()
    // Section23 is the 24th of 25 sections alphabetically — page 2.
    renderTree('bigpkg/Section23/q/value')

    await screen.findByText('Section23')
    expect(screen.queryByText('Section00')).not.toBeInTheDocument()
    expect(
      within(screen.getByTestId('pagination-bigpkg-container')).getByText(
        '21-25 of 25',
      ),
    ).toBeInTheDocument()
  })

  it('does not show root pagination when packages fit on one page', () => {
    globalMetainfo.data = makeManyPackagesDefinitions(PAGE_SIZE)
    clearFetchedMetainfoCache()
    renderTree()

    expect(
      screen.queryByTestId('pagination-root-container'),
    ).not.toBeInTheDocument()
  })
})
