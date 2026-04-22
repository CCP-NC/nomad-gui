import type {Meta, StoryObj} from '@storybook/react-vite'

import UploadStatus, {UploadStatusProps} from './UploadStatus'

type UploadStatusStoryProps = UploadStatusProps & {
  isLoggedIn?: boolean
}

const meta = {
  component: UploadStatus,
  tags: ['autodocs'],
  args: {
    isLoggedIn: true,
  },
  render: (args) => {
    return <UploadStatus {...args} />
  },
  argTypes: {
    isLoggedIn: {
      control: 'boolean',
      description:
        'Storybook helper flag used to simulate authenticated vs unauthenticated state. Not a component prop.',
    },
  },
} satisfies Meta<UploadStatusStoryProps>

export default meta
type Story = StoryObj<typeof meta>

export const Published: Story = {
  args: {
    published: true,
    with_embargo: false,
    hasUser: true,
  },
}

export const PublishedWithEmbargoAsMainAuthor: Story = {
  args: {
    published: true,
    with_embargo: true,
    hasUser: true,
    isMainAuthor: true,
  },
}

export const PublishedWithEmbargoAsCoauthorOrReviewer: Story = {
  args: {
    published: true,
    with_embargo: true,
    hasUser: true,
    isReviewer: true,
  },
}

export const PublishedWithEmbargoNotAccessible: Story = {
  args: {
    published: true,
    with_embargo: true,
    hasUser: false,
  },
}

export const UnpublishedVisibleToAll: Story = {
  args: {
    published: false,
    hasUser: true,
    isVisibleForAll: true,
  },
}

export const SharedAsMainAuthor: Story = {
  args: {
    published: false,
    hasUser: true,
    shared: true,
    isMainAuthor: true,
  },
}

export const SharedAsCoauthorOrReviewer: Story = {
  args: {
    published: false,
    hasUser: true,
    shared: true,
    isCoauthor: true,
  },
}

export const SharedNotAccessible: Story = {
  args: {
    published: false,
    hasUser: false,
    shared: true,
  },
}

export const PrivateAsMainAuthor: Story = {
  args: {
    published: false,
    hasUser: true,
    isMainAuthor: true,
  },
}

export const PrivateNotAccessible: Story = {
  args: {
    published: false,
    hasUser: false,
  },
}

export const IconPublished: Story = {
  args: {
    variant: 'icon',
    published: true,
    hasUser: true,
  },
}

export const IconPublishedEmbargoMainAuthor: Story = {
  args: {
    variant: 'icon',
    published: true,
    with_embargo: true,
    hasUser: true,
    isMainAuthor: true,
  },
}

export const IconPublishedEmbargoNoAccess: Story = {
  args: {
    variant: 'icon',
    published: true,
    with_embargo: true,
    hasUser: false,
  },
}

export const IconUnpublishedVisibleToAll: Story = {
  args: {
    variant: 'icon',
    published: false,
    hasUser: true,
    isVisibleForAll: true,
  },
}

export const IconSharedCoauthor: Story = {
  args: {
    variant: 'icon',
    published: false,
    hasUser: true,
    shared: true,
    isCoauthor: true,
  },
}

export const IconPrivateMainAuthor: Story = {
  args: {
    variant: 'icon',
    published: false,
    hasUser: true,
    isMainAuthor: true,
  },
}

export const IconPrivateNoAccess: Story = {
  args: {
    variant: 'icon',
    published: false,
    hasUser: false,
  },
}
