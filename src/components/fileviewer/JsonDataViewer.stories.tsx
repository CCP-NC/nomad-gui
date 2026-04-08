import type {Meta, StoryObj} from '@storybook/react-vite'

import JsonDataViewer from './JsonDataViewer'

const meta = {
  title: 'components/fileviewer/JsonDataViewer',
  component: JsonDataViewer,
  tags: ['autodocs'],
  parameters: {
    controls: {expanded: true},
  },
} satisfies Meta<typeof JsonDataViewer>

export default meta
type Story = StoryObj<typeof meta>

export const Comprehensive: Story = {
  args: {
    title: 'Archive Entry Data',
    data: {
      entry_id: 'abc-123-def-456',
      upload_id: 'upload-789',
      mainfile: 'structure.json',
      published: true,
      references: ['https://doi.org/10.1234/5678', 'https://example.org/data'],
      metadata: {
        description: 'A sample calculation of silicon crystal structure.',
        authors: ['John Doe', 'Jane Smith'],
        tags: ['DFT', 'Silicon', 'Crystal'],
        creation_time: '2023-10-27T10:00:00Z',
      },
      results: {
        method: {
          simulation: {
            program_name: 'VASP',
            program_version: '6.2.1',
          },
        },
        properties: {
          structures: [
            {
              lattice_vectors: [
                [0, 2.7, 2.7],
                [2.7, 0, 2.7],
                [2.7, 2.7, 0],
              ],
              dimension: 3,
            },
          ],
        },
      },
      history: [
        {action: 'created', user: 'admin', date: '2023-10-20'},
        {action: 'modified', user: 'jdoe', date: '2023-10-21'},
        {action: 'published', user: 'admin', date: '2023-10-25'},
      ],
      workflow: null,
    },
  },
}

export const Empty: Story = {
  args: {
    title: 'Empty Data',
    data: {},
  },
}

export const Simple: Story = {
  args: {
    title: 'Simple Object',
    data: {
      name: 'Test Project',
      version: 1,
      active: true,
    },
  },
}
