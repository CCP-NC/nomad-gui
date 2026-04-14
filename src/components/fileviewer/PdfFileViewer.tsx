import {useTheme} from '@mui/material/styles'
import pdfWorkerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import {useLayoutEffect, useState} from 'react'
import {Document, Page, pdfjs} from 'react-pdf'

import {useFileContentsBlob} from './useFileContents'

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerSrc

interface PdfFileViewerProps {
  file: string | File | Blob | null
}

export default function PdfFileViewer({file}: PdfFileViewerProps) {
  const [containerRef, setContainerRef] = useState<HTMLElement | null>(null)
  const [numPages, setNumPages] = useState<number>()
  const [pageWidth, setPageWidth] = useState<number>()
  const theme = useTheme()
  const defaultMaxWidth = theme.breakpoints.values.md

  const isStringFile = typeof file === 'string'
  const shouldBypassApiFetch =
    isStringFile && /^(blob:|data:|\.\.?\/|\/static\/)/.test(file)

  const {data: blob, loading} = useFileContentsBlob(
    isStringFile && !shouldBypassApiFetch ? file : null,
  )

  const documentFile = ((): File | Blob | string | null => {
    if (file && typeof file !== 'string') return file
    if (isStringFile && shouldBypassApiFetch) return file
    if (blob) return blob
    return null
  })()

  useLayoutEffect(() => {
    if (containerRef) {
      setPageWidth(containerRef.clientWidth)
    }
  }, [containerRef])

  return (
    <div ref={setContainerRef}>
      {loading && <div style={{padding: 8}}>Loading PDF…</div>}
      {documentFile && (
        <Document
          file={documentFile}
          onLoadSuccess={({numPages}) => {
            setNumPages(numPages)
          }}
        >
          {numPages &&
            pageWidth &&
            Array.from(new Array(numPages), (_, index) => (
              <Page
                key={`page_${index + 1}`}
                pageNumber={index + 1}
                width={
                  pageWidth
                    ? Math.min(pageWidth, defaultMaxWidth)
                    : defaultMaxWidth
                }
              />
            ))}
        </Document>
      )}
      {!documentFile && !loading && (
        <div style={{padding: 8}}>No PDF to display.</div>
      )}
    </div>
  )
}
