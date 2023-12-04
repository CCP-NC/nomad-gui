import type {Meta, StoryObj} from '@storybook/react'

import FilePreview from './FilePreview'

const meta = {
  title: 'Components/fileviewer/FilePreview',
  component: FilePreview,
  tags: ['autodocs'],
  parameters: {
    controls: {expanded: false},
  },
} satisfies Meta<typeof FilePreview>

export default meta
type Story = StoryObj<typeof meta>

const files = ['./static/sample.pdf', './static/sample.json']
export const JSON: Story = {
  args: {
    file: files[1],
    size: 100,
  },
}
export const PDF: Story = {
  args: {
    file: files[0],
    size: 400,
  },
}
