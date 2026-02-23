import type {Meta, StoryObj} from '@storybook/react-vite'

import JupyterFileViewer from './JupyterFileViewer'

const meta = {
  title: 'components/fileviewer/JupyterFileViewer',
  component: JupyterFileViewer,
  tags: ['autodocs'],
  parameters: {
    controls: {expanded: false},
  },
} satisfies Meta<typeof JupyterFileViewer>

export default meta
type Story = StoryObj<typeof meta>

const mockNotebook = {
  cells: [
    {
      cell_type: 'markdown',
      metadata: {},
      source: ['# Example Notebook'],
    },
    {
      cell_type: 'code',
      execution_count: 1,
      metadata: {},
      outputs: [
        {
          name: 'stdout',
          output_type: 'stream',
          text: ['Hello World\n'],
        },
      ],
      source: ["print('Hello World')"],
    },
  ],
  metadata: {
    kernelspec: {
      display_name: 'Python 3',
      language: 'python',
      name: 'python3',
    },
    language_info: {
      codemirror_mode: {
        name: 'ipython',
        version: 3,
      },
      file_extension: '.py',
      mimetype: 'text/x-python',
      name: 'python',
      nbconvert_exporter: 'python',
      pygments_lexer: 'ipython3',
      version: '3.8.5',
    },
  },
  nbformat: 4,
  nbformat_minor: 4,
}

export const Default: Story = {
  args: {
    file: 'example.ipynb',
  },
  parameters: {
    mockData: [
      {
        url: 'api/fs/example.ipynb',
        method: 'GET',
        status: 200,
        response: JSON.stringify(mockNotebook),
      },
    ],
  },
}
