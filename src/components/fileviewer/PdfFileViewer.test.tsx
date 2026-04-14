import {ThemeProvider, createTheme} from '@mui/material/styles'
import {render, waitFor} from '@testing-library/react'
import {useEffect} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import PdfFileViewer from './PdfFileViewer'

const documentMock = vi.fn()

vi.mock('react-pdf', () => ({
  pdfjs: {
    GlobalWorkerOptions: {
      workerSrc: '',
    },
  },
  Document: (props: {
    file: Blob | File | string | null
    children: React.ReactNode
    onLoadSuccess?: ({numPages}: {numPages: number}) => void
    onLoadError?: (error: Error) => void
  }) => {
    documentMock(props)

    useEffect(() => {
      props.onLoadSuccess?.({numPages: 1})
    }, [props])

    return <div>{props.children}</div>
  },
  Page: () => <div>PDF page</div>,
}))

vi.mock('./useFileContents', () => ({
  useFileContentsBlob: vi.fn(),
}))

describe('PdfFileViewer', () => {
  beforeEach(() => {
    documentMock.mockClear()
  })

  it('passes fetched blob to react-pdf for upload paths', async () => {
    const theme = createTheme()
    const blob = new Blob(['pdf'], {type: 'application/pdf'})

    const {useFileContentsBlob} = await import('./useFileContents')
    vi.mocked(useFileContentsBlob).mockReturnValue({
      data: blob,
      loading: false,
      error: null,
    })

    render(
      <ThemeProvider theme={theme}>
        <PdfFileViewer file={'/uploads/1/raw/sample.pdf'} />
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(documentMock).toHaveBeenCalled()
    })

    const lastCall = documentMock.mock.calls.at(-1)?.[0]
    expect(lastCall?.file).toBe(blob)
  })

  it('uses the direct static path without API options for static files', async () => {
    const theme = createTheme()

    const {useFileContentsBlob} = await import('./useFileContents')
    vi.mocked(useFileContentsBlob).mockReturnValue({
      data: null,
      loading: false,
      error: null,
    })

    render(
      <ThemeProvider theme={theme}>
        <PdfFileViewer file={'/static/sample.pdf'} />
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(documentMock).toHaveBeenCalled()
    })

    const firstCall = documentMock.mock.calls[0][0]
    expect(firstCall.file).toBe('/static/sample.pdf')
  })
})
