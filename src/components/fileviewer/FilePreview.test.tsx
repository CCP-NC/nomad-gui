import {render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {createMatchMedia} from '../../utils/testUtils'
import FilePreview from './FilePreview'

vi.mock('./PdfFileViewer', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  default: (_props: any) => {
    return <div>PDF viewer</div>
  },
}))

vi.mock('./TextFileViewer', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  default: (_props: any) => {
    return <div>Text viewer</div>
  },
}))

vi.mock('./JsonFileViewer', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  default: (_props: any) => {
    return <div>Json viewer</div>
  },
}))

describe('File Preview', () => {
  it('FilePreview renders PdfFileViewer for a small Pdf', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia(500))
    render(<FilePreview file={'./sample.pdf'} size={100} />)
    const element = await screen.findByText('PDF viewer')
    expect(element).toBeInTheDocument()
  })
  it('FilePreview renders TextFileViewer for a large Pdf', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia(500))
    render(<FilePreview file={'./sample.pdf'} size={10e8} />)
    const element = await screen.findByText('Text viewer')
    expect(element).toBeInTheDocument()
  })
  it('FilePreview renders JsonFileViewer for a small Json file', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia(500))
    render(<FilePreview file={'./sample.json'} size={100} />)
    const element = await screen.findByText('Json viewer')
    expect(element).toBeInTheDocument()
  })
  it('FilePreview renders TextFileViewer for a large Json', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia(500))
    render(<FilePreview file={'./sample.json'} size={10e8} />)
    const element = await screen.findByText('Text viewer')
    expect(element).toBeInTheDocument()
  })
  it('FilePreview renders TextFileViewer for text files', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia(500))
    render(<FilePreview file={'./sample.text'} size={100} />)
    const element = await screen.findByText('Text viewer')
    expect(element).toBeInTheDocument()
  })
  it('FilePreview renders TextFileViewer for unknown files', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia(500))
    render(<FilePreview file={'./sample.zip'} size={100} />)
    const element = await screen.findByText('Text viewer')
    expect(element).toBeInTheDocument()
  })
})
