import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import JupyterFileViewer from './JupyterFileViewer'
import useFileContents from './useFileContents'

vi.mock('./useFileContents')
vi.mock('../markdown/Markdown', () => ({
  default: ({content}: {content: string}) => (
    <div data-testid='markdown'>{content}</div>
  ),
}))

function renderWithNotebook(notebook: object) {
  vi.mocked(useFileContents).mockReturnValue({
    data: JSON.stringify(notebook),
    loading: false,
    error: null,
  })
  return render(<JupyterFileViewer file='test.ipynb' />)
}

describe('JupyterFileViewer', () => {
  it('renders loading state', () => {
    vi.mocked(useFileContents).mockReturnValue({
      data: null,
      loading: true,
      error: null,
    })
    render(<JupyterFileViewer file='test.ipynb' />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('renders error state', () => {
    vi.mocked(useFileContents).mockReturnValue({
      data: null,
      loading: false,
      error: new Error('Failed to load'),
    })
    render(<JupyterFileViewer file='test.ipynb' />)
    expect(
      screen.getByText(/Failed to load jupyter notebook/),
    ).toBeInTheDocument()
  })

  it('renders markdown cell content', () => {
    renderWithNotebook({
      cells: [{cell_type: 'markdown', source: ['# Hello'], metadata: {}}],
      metadata: {language_info: {name: 'python'}},
      nbformat: 4,
      nbformat_minor: 4,
    })
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Hello')
  })

  it('renders HTML output with dangerouslySetInnerHTML', () => {
    renderWithNotebook({
      cells: [
        {
          cell_type: 'code',
          source: ['df.head()'],
          metadata: {},
          outputs: [
            {
              output_type: 'execute_result',
              data: {
                'text/html': ['<table><tr><td>value</td></tr></table>'],
              },
            },
          ],
        },
      ],
      metadata: {language_info: {name: 'python'}},
      nbformat: 4,
      nbformat_minor: 4,
    })
    expect(screen.getByText('value')).toBeInTheDocument()
  })

  describe('collapsed sections', () => {
    const collapsedNotebook = {
      cells: [
        {
          cell_type: 'markdown',
          source: ['# Section 1'],
          metadata: {'jp-MarkdownHeadingCollapsed': true},
        },
        {
          cell_type: 'markdown',
          source: ['Some content under section 1'],
          metadata: {},
        },
        {
          cell_type: 'code',
          source: ['print("hello")'],
          metadata: {},
          outputs: [],
        },
        {
          cell_type: 'markdown',
          source: ['# Section 2'],
          metadata: {},
        },
        {
          cell_type: 'markdown',
          source: ['Content under section 2'],
          metadata: {},
        },
      ],
      metadata: {language_info: {name: 'python'}},
      nbformat: 4,
      nbformat_minor: 4,
    }

    it('hides cells under a collapsed heading', () => {
      renderWithNotebook(collapsedNotebook)
      // Heading is visible (rendered as h1, text without #)
      expect(screen.getByText('Section 1')).toBeInTheDocument()
      // Content under collapsed heading is hidden
      expect(
        screen.queryByText('Some content under section 1'),
      ).not.toBeInTheDocument()
      // Code cell under collapsed heading is hidden
      expect(screen.queryByText('print("hello")')).not.toBeInTheDocument()
      // Next same-level heading is visible
      expect(screen.getByText('Section 2')).toBeInTheDocument()
      // Content under non-collapsed heading is visible
      expect(screen.getByText('Content under section 2')).toBeInTheDocument()
    })

    it('shows hidden cell count when collapsed', () => {
      renderWithNotebook(collapsedNotebook)
      expect(screen.getByText('2 cells hidden...')).toBeInTheDocument()
    })

    it('expands collapsed section when toggle is clicked', async () => {
      renderWithNotebook(collapsedNotebook)
      // Content is initially hidden
      expect(
        screen.queryByText('Some content under section 1'),
      ).not.toBeInTheDocument()

      // Click expand button
      await userEvent.click(screen.getByLabelText('expand section'))

      // Content is now visible
      expect(
        screen.getByText('Some content under section 1'),
      ).toBeInTheDocument()
      // Hidden count is gone
      expect(screen.queryByText('2 cells hidden...')).not.toBeInTheDocument()
    })

    it('does not show collapse icon for headings with no child cells', () => {
      renderWithNotebook({
        cells: [
          {
            cell_type: 'markdown',
            source: ['# Introduction'],
            metadata: {},
          },
          {
            cell_type: 'markdown',
            source: ['# Next Section'],
            metadata: {},
          },
        ],
        metadata: {},
        nbformat: 4,
        nbformat_minor: 4,
      })
      expect(screen.getByText('Introduction')).toBeInTheDocument()
      expect(screen.getByText('Next Section')).toBeInTheDocument()
      // No collapse buttons should exist
      expect(screen.queryByLabelText('expand section')).not.toBeInTheDocument()
      expect(
        screen.queryByLabelText('collapse section'),
      ).not.toBeInTheDocument()
    })

    it('respects heading hierarchy for collapsing', () => {
      renderWithNotebook({
        cells: [
          {
            cell_type: 'markdown',
            source: ['## Sub-section'],
            metadata: {'jp-MarkdownHeadingCollapsed': true},
          },
          {
            cell_type: 'markdown',
            source: ['### Nested content'],
            metadata: {},
          },
          {
            cell_type: 'markdown',
            source: ['## Next sub-section'],
            metadata: {},
          },
        ],
        metadata: {},
        nbformat: 4,
        nbformat_minor: 4,
      })
      // Collapsed heading visible
      expect(screen.getByText('Sub-section')).toBeInTheDocument()
      // Nested content hidden (h3 is under h2)
      expect(screen.queryByText('Nested content')).not.toBeInTheDocument()
      // Next same-level heading visible (h2 stops the collapse)
      expect(screen.getByText('Next sub-section')).toBeInTheDocument()
      // Shows count
      expect(screen.getByText('1 cell hidden...')).toBeInTheDocument()
    })
  })
})
