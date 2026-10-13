import {ThemeProvider, createTheme} from '@mui/material/styles'
import {render, screen, waitFor} from '@testing-library/react'
import React from 'react'
import {useResizeDetector} from 'react-resize-detector'
import {Mock, beforeEach, describe, expect, it, vi} from 'vitest'

import RichTextEditor from './RichTextEditor'

vi.mock('react-resize-detector', async () => {
  const actual = await vi.importActual<typeof import('react-resize-detector')>(
    'react-resize-detector',
  )
  return {
    ...actual,
    useResizeDetector: vi.fn(),
  }
})

const mockedUseResizeDetector = useResizeDetector as unknown as Mock

describe('Toolbar', () => {
  const theme = createTheme()

  const renderWithTheme = () =>
    render(
      <ThemeProvider theme={theme}>
        <RichTextEditor editable={true} />
      </ThemeProvider>,
    )

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders Small Screen content', async () => {
    mockedUseResizeDetector.mockReturnValue({
      width: theme.breakpoints.values.sm - 1,
      height: undefined,
      ref: vi.fn(),
    })

    renderWithTheme()

    await waitFor(() =>
      expect(
        screen.queryByTestId('collapsed-toolbar-panel-Formats'),
      ).not.toBeInTheDocument(),
    )
    await waitFor(() =>
      expect(
        screen.queryByTestId('dropdown-alignments'),
      ).not.toBeInTheDocument(),
    )

    expect(screen.queryByLabelText('Format Bold')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Italics')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Underline')).not.toBeInTheDocument()
    expect(
      screen.queryByLabelText('Format Strikethrough'),
    ).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Subscript')).not.toBeInTheDocument()
    expect(
      screen.queryByLabelText('Format Superscript'),
    ).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Clear Format')).not.toBeInTheDocument()

    expect(screen.queryByLabelText('Left Align')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Right Align')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Justify Align')).not.toBeInTheDocument()

    expect(screen.queryByLabelText('Font Color')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Background Color')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Link')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Code')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Insert Image')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Insert Equation')).not.toBeInTheDocument()

    expect(screen.getByLabelText('Insert')).toBeInTheDocument()
  })

  it('renders Medium Screen content', async () => {
    mockedUseResizeDetector.mockReturnValue({
      width: theme.breakpoints.values.sm,
      height: undefined,
      ref: vi.fn(),
    })

    renderWithTheme()

    await waitFor(() =>
      expect(
        screen.getByTestId('collapsed-toolbar-panel-Formats'),
      ).toBeInTheDocument(),
    )
    await waitFor(() =>
      expect(screen.getByTestId('dropdown-alignments')).toBeInTheDocument(),
    )

    expect(screen.queryByLabelText('Format Bold')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Italics')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Underline')).not.toBeInTheDocument()
    expect(
      screen.queryByLabelText('Format Strikethrough'),
    ).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Subscript')).not.toBeInTheDocument()
    expect(
      screen.queryByLabelText('Format Superscript'),
    ).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Clear Format')).not.toBeInTheDocument()

    expect(screen.queryByLabelText('Left Align')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Right Align')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Justify Align')).not.toBeInTheDocument()

    expect(screen.queryByLabelText('Font Color')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Background Color')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Link')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Format Code')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Insert Image')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Insert Equation')).not.toBeInTheDocument()

    expect(screen.getByLabelText('Insert')).toBeInTheDocument()
  })

  it('renders Large Screen content', async () => {
    mockedUseResizeDetector.mockReturnValue({
      width: theme.breakpoints.values.md,
      height: undefined,
      ref: vi.fn(),
    })

    renderWithTheme()

    await waitFor(() =>
      expect(
        screen.queryByTestId('collapsed-toolbar-panel-Formats'),
      ).not.toBeInTheDocument(),
    )
    await waitFor(() =>
      expect(
        screen.queryByTestId('dropdown-alignments'),
      ).not.toBeInTheDocument(),
    )

    expect(screen.getByLabelText('Format Bold')).toBeInTheDocument()
    expect(screen.getByLabelText('Format Italics')).toBeInTheDocument()
    expect(screen.getByLabelText('Format Underline')).toBeInTheDocument()
    expect(screen.getByLabelText('Format Strikethrough')).toBeInTheDocument()
    expect(screen.getByLabelText('Format Subscript')).toBeInTheDocument()
    expect(screen.getByLabelText('Format Superscript')).toBeInTheDocument()
    expect(screen.getByLabelText('Clear Format')).toBeInTheDocument()

    expect(screen.getByLabelText('Left Align')).toBeInTheDocument()
    expect(screen.getByLabelText('Right Align')).toBeInTheDocument()
    expect(screen.getByLabelText('Justify Align')).toBeInTheDocument()

    expect(screen.getByLabelText('Font Color')).toBeInTheDocument()
    expect(screen.getByLabelText('Background Color')).toBeInTheDocument()
    expect(screen.getByLabelText('Format Link')).toBeInTheDocument()
    expect(screen.getByLabelText('Format Code')).toBeInTheDocument()
    expect(screen.getByLabelText('Insert Image')).toBeInTheDocument()
    expect(screen.getByLabelText('Insert Equation')).toBeInTheDocument()

    expect(screen.getByLabelText('Insert')).toBeInTheDocument()
  })
})
