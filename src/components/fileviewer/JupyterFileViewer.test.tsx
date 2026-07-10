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

  describe('code cell prompts and outputs', () => {
    it('numbers the input prompt with the execution count', () => {
      renderWithNotebook({
        cells: [
          {
            cell_type: 'code',
            source: ['print("hi")'],
            metadata: {},
            execution_count: 7,
            outputs: [],
          },
        ],
        metadata: {language_info: {name: 'python'}},
        nbformat: 4,
        nbformat_minor: 4,
      })
      expect(screen.getByText('In [7]:')).toBeInTheDocument()
    })

    it('shows an empty input prompt for an unexecuted cell', () => {
      renderWithNotebook({
        cells: [
          {
            cell_type: 'code',
            source: ['print("hi")'],
            metadata: {},
            execution_count: null,
            outputs: [],
          },
        ],
        metadata: {language_info: {name: 'python'}},
        nbformat: 4,
        nbformat_minor: 4,
      })
      expect(screen.getByText('In [ ]:')).toBeInTheDocument()
    })

    it('numbers the output prompt for execute_result outputs', () => {
      renderWithNotebook({
        cells: [
          {
            cell_type: 'code',
            source: ['1 + 1'],
            metadata: {},
            execution_count: 3,
            outputs: [
              {
                output_type: 'execute_result',
                execution_count: 3,
                data: {'text/plain': ['2']},
              },
            ],
          },
        ],
        metadata: {language_info: {name: 'python'}},
        nbformat: 4,
        nbformat_minor: 4,
      })
      expect(screen.getByText('Out[3]:')).toBeInTheDocument()
      expect(screen.getByText('2')).toBeInTheDocument()
    })

    it('renders stream output', () => {
      renderWithNotebook({
        cells: [
          {
            cell_type: 'code',
            source: ['print("logged")'],
            metadata: {},
            execution_count: 1,
            outputs: [
              {
                output_type: 'stream',
                name: 'stdout',
                text: ['logged\n'],
              },
            ],
          },
        ],
        metadata: {language_info: {name: 'python'}},
        nbformat: 4,
        nbformat_minor: 4,
      })
      expect(screen.getByText('logged')).toBeInTheDocument()
      // stream outputs have no Out[n] prompt
      expect(screen.queryByText(/^Out\[/)).not.toBeInTheDocument()
    })

    it('renders application/json output as formatted text', () => {
      renderWithNotebook({
        cells: [
          {
            cell_type: 'code',
            source: ['payload'],
            metadata: {},
            execution_count: 2,
            outputs: [
              {
                output_type: 'execute_result',
                execution_count: 2,
                data: {'application/json': {answer: 42}},
              },
            ],
          },
        ],
        metadata: {language_info: {name: 'python'}},
        nbformat: 4,
        nbformat_minor: 4,
      })
      expect(screen.getByText(/"answer": 42/)).toBeInTheDocument()
    })

    it('renders error output with ANSI escape codes stripped', () => {
      renderWithNotebook({
        cells: [
          {
            cell_type: 'code',
            source: ['boom()'],
            metadata: {},
            execution_count: 4,
            outputs: [
              {
                output_type: 'error',
                ename: 'ValueError',
                evalue: 'boom',
                traceback: [
                  '\u001b[0;31mValueError\u001b[0m: \u001b[0;32mboom\u001b[0m',
                ],
              },
            ],
          },
        ],
        metadata: {language_info: {name: 'python'}},
        nbformat: 4,
        nbformat_minor: 4,
      })
      expect(screen.getByText('ValueError: boom')).toBeInTheDocument()
    })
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
