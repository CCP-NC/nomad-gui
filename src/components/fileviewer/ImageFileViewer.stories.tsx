import type {Meta, StoryObj} from '@storybook/react-vite'

import ImageFileViewer from './ImageFileViewer'

const meta = {
  title: 'components/fileviewer/ImageFileViewer',
  component: ImageFileViewer,
  tags: ['autodocs'],
  parameters: {
    controls: {expanded: false},
  },
} satisfies Meta<typeof ImageFileViewer>

export default meta
type Story = StoryObj<typeof meta>

export const BMP: Story = {
  args: {
    file: './sample.bmp',
  },
}

export const GIF: Story = {
  args: {
    file: './sample.gif',
  },
}

export const JPEG: Story = {
  args: {
    file: './sample.jpg',
  },
}

export const PNG: Story = {
  args: {
    file: './sample.png',
  },
}

export const SVG: Story = {
  args: {
    file: './sample.svg',
  },
}

export const TIFF: Story = {
  args: {
    file: './sample.tiff',
  },
}

export const WebP: Story = {
  args: {
    file: './sample.webp',
  },
}
