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

    const methodContent = screen
      .getByText('Method')
      .closest('[class*="MuiTreeItem-content"]') as HTMLElement
    await user.click(
      within(methodContent).getByRole('button', {name: 'Expand item'}),
    )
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

  it('keeps the package expanded after navigating to its parent package overview', async () => {
    const {rerender} = renderTree('runschema/Method')

    await screen.findByText('Method')
    const getPackageItem = () =>
      screen.getByText('runschema').closest('[role="treeitem"]') as HTMLElement
    expect(getPackageItem()).toHaveAttribute('aria-expanded', 'true')

    rerender(
      <ThemeProvider theme={theme}>
        <SchemaTree path='runschema' />
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(getPackageItem()).toHaveAttribute('aria-expanded', 'true')
    })
  })

  it('opens a section’s own list when navigating into it', async () => {
    const {rerender} = renderTree('runschema')

    await screen.findByText('Method')
    const getMethodItem = () =>
      screen.getByText('Method').closest('[role="treeitem"]') as HTMLElement
    expect(screen.queryByText('dft')).not.toBeInTheDocument()

    rerender(
      <ThemeProvider theme={theme}>
        <SchemaTree path='runschema/Method' />
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(getMethodItem()).toHaveAttribute('aria-expanded', 'true')
    })
    expect(screen.getByText('dft')).toBeInTheDocument()
  })

  it('opens the current section’s list on initial mount (reload)', async () => {
    renderTree('runschema/Method')

    const method = await screen.findByText('Method')
    expect(method.closest('[role="treeitem"]')).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(await screen.findByText('dft')).toBeInTheDocument()
  })

  it('does not close a section it previously opened when navigating elsewhere', async () => {
    const {rerender} = renderTree('runschema/Method')

    await screen.findByText('dft')

    rerender(
      <ThemeProvider theme={theme}>
        <SchemaTree path='runschema' />
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(
        screen.getByText('runschema').closest('[role="treeitem"]'),
      ).toHaveAttribute('aria-expanded', 'true')
    })
    expect(
      screen.getByText('Method').closest('[role="treeitem"]'),
    ).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('dft')).toBeInTheDocument()
  })

  it('disables the expand toggle for a section without subsections', async () => {
    const user = userEvent.setup()
    renderTree()

    await user.click(screen.getByRole('button', {name: 'Expand item'}))
    await screen.findByText('Run')

    const methodContent = screen
      .getByText('Method')
      .closest('[class*="MuiTreeItem-content"]') as HTMLElement
    expect(
      within(methodContent).getByRole('button', {name: 'Expand item'}),
    ).toBeEnabled()

    const runContent = screen
      .getByText('Run')
      .closest('[class*="MuiTreeItem-content"]') as HTMLElement
    const runExpand = within(runContent).getByRole('button', {
      name: 'Expand item',
    })
    expect(runExpand).toBeDisabled()

    // Disabled buttons have pointer-events: none, so hover the wrapping span.
    await user.hover(runExpand.parentElement as HTMLElement)
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      /no subsections/i,
    )
  })
})

describe('SchemaTree instantiable adornment', () => {
  const instantiableDefinitions = {
    'metainfo/nomad.datamodel/section_definitions/EntryData': {
      m_def: sectionMDef,
      name: 'EntryData',
      base_sections: [],
      quantities: [],
      sub_sections: [],
    },
    'metainfo/pkg.schema/section_definitions/Sample': {
      m_def: sectionMDef,
      name: 'Sample',
      base_sections: [
        'metainfo/nomad.datamodel/section_definitions/EntryData',
      ],
      quantities: [],
      sub_sections: [],
    },
    'metainfo/pkg.schema/section_definitions/Analysis': {
      m_def: sectionMDef,
      name: 'Analysis',
      base_sections: [],
      quantities: [],
      sub_sections: [],
    },
  } as unknown as JSONObject

  beforeEach(() => {
    globalMetainfo.data = instantiableDefinitions
    clearFetchedMetainfoCache()
  })

  afterAll(() => {
    globalMetainfo.data = previousData
    clearFetchedMetainfoCache()
  })

  async function expandPkgPackage(user: ReturnType<typeof userEvent.setup>) {
    const pkgContent = screen
      .getByText('pkg')
      .closest('[class*="MuiTreeItem-content"]') as HTMLElement
    await user.click(
      within(pkgContent).getByRole('button', {name: 'Expand item'}),
    )
  }

  it('renders an entry icon with a tooltip only for schemas that inherit EntryData', async () => {
    const user = userEvent.setup()
    renderTree()

    await expandPkgPackage(user)
    await screen.findByText('Sample')

    const analysisContent = screen
      .getByText('Analysis')
      .closest('[class*="MuiTreeItem-content"]') as HTMLElement
    expect(
      within(analysisContent).queryByTestId('PostAddOutlinedIcon'),
    ).not.toBeInTheDocument()

    const sampleContent = screen
      .getByText('Sample')
      .closest('[class*="MuiTreeItem-content"]') as HTMLElement
    const icon = within(sampleContent).getByTestId('PostAddOutlinedIcon')
    expect(icon).toBeInTheDocument()

    await user.hover(icon.closest('span') as HTMLElement)
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      /this schema can be used to create an entry/i,
    )
  })
})

describe('SchemaTree selection highlighting', () => {
  beforeEach(() => {
    globalMetainfo.data = definitions
    clearFetchedMetainfoCache()
  })

  afterAll(() => {
    globalMetainfo.data = previousData
    clearFetchedMetainfoCache()
  })

  it('highlights the package root when it is the current path', async () => {
    renderTree('runschema')

    const label = await screen.findByText('runschema')
    expect(label.closest('[data-selected]')).toBeInTheDocument()
  })

  it('highlights the tree item matching the current path, and no other', async () => {
    renderTree('runschema/Method')

    const method = await screen.findByText('Method')
    expect(method.closest('[data-selected]')).toBeInTheDocument()

    const run = await screen.findByText('Run')
    expect(run.closest('[data-selected]')).not.toBeInTheDocument()
  })

  it('highlights the owning section for a deep-linked quantity', async () => {
    globalMetainfo.data = makeManySectionsDefinitions(1)
    clearFetchedMetainfoCache()
    renderTree('bigpkg/Section00/q/value')

    const section = await screen.findByText('Section00')
    expect(section.closest('[data-selected]')).toBeInTheDocument()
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
