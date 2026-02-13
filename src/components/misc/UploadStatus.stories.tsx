import type {Meta, StoryObj} from '@storybook/react-vite'

import {AuthContext, AuthType} from '../../hooks/AuthContext'
import UploadStatus, {UploadStatusProps} from './UploadStatus'

const mockResponse = {
  user: {
    profile: {
      sub: 'loggedInUserId',
    },
  },
} as AuthType

type UploadStatusStoryProps = UploadStatusProps & {
  isLoggedIn?: boolean
}

const meta = {
  component: UploadStatus,
  tags: ['autodocs'],
  args: {
    isLoggedIn: true,
  },
  decorators: [
    (Story, context) => {
      const authContext = context.args.isLoggedIn ? mockResponse : undefined

      return (
        <AuthContext.Provider value={authContext}>
          <Story />
        </AuthContext.Provider>
      )
    },
  ],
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
    data: {
      published: true,
      with_embargo: false,
    },
  },
}

export const PublishedWithEmbargoAsMainAuthor: Story = {
  args: {
    data: {
      published: true,
      with_embargo: true,
      main_author: {user_id: 'loggedInUserId'},
    },
  },
}

export const PublishedWithEmbargoAsCoauthorOrReviewer: Story = {
  args: {
    data: {
      published: true,
      with_embargo: true,
      authors: [{user_id: 'loggedInUserId'}, {user_id: 'otherUserId'}],
    },
  },
}

export const PublishedWithEmbargoNotAccessible: Story = {
  args: {
    isLoggedIn: false,
    data: {
      published: true,
      with_embargo: true,
      coauthors: [],
      reviewers: [],
      main_author: {user_id: 'loggedInUserId'},
    },
  },
}

export const UnpublishedVisibleToAll: Story = {
  args: {
    data: {
      published: false,
      viewer_groups: ['all'],
    },
  },
}

export const SharedAsMainAuthor: Story = {
  args: {
    data: {
      published: false,
      main_author: {user_id: 'loggedInUserId'},
      authors: [{user_id: 'loggedInUserId'}, {user_id: 'coauthorId'}],
      viewers: [{user_id: 'reviewerId'}],
    },
  },
}

export const SharedAsCoauthorOrReviewer: Story = {
  args: {
    data: {
      published: false,
      main_author: {user_id: 'mainAuthorId'},
      authors: [{user_id: 'mainAuthorId'}, {user_id: 'loggedInUserId'}],
    },
  },
}

export const SharedNotAccessible: Story = {
  args: {
    isLoggedIn: false,
    data: {
      published: false,
      main_author: {user_id: 'loggedInUserId'},
      authors: [{user_id: 'loggedInUserId'}, {user_id: 'coauthorId'}],
      viewers: [{user_id: 'reviewerId'}],
    },
  },
}

export const PrivateAsMainAuthor: Story = {
  args: {
    data: {
      published: false,
      main_author: {user_id: 'loggedInUserId'},
    },
  },
}

export const PrivateNotAccessible: Story = {
  args: {
    isLoggedIn: false,
    data: {
      published: false,
      main_author: {user_id: 'loggedInUserId'},
    },
  },
}

export const IconPublished: Story = {
  args: {
    variant: 'icon',
    data: {
      published: true,
    },
  },
}

export const IconPublishedEmbargoMainAuthor: Story = {
  args: {
    variant: 'icon',
    data: {
      published: true,
      with_embargo: true,
      main_author: {user_id: 'loggedInUserId'},
    },
  },
}

export const IconPublishedEmbargoNoAccess: Story = {
  args: {
    isLoggedIn: false,
    variant: 'icon',
    data: {
      published: true,
      with_embargo: true,
      main_author: {user_id: 'loggedInUserId'},
    },
  },
}

export const IconUnpublishedVisibleToAll: Story = {
  args: {
    variant: 'icon',
    data: {
      published: false,
      viewer_groups: ['all'],
    },
  },
}

export const IconSharedCoauthor: Story = {
  args: {
    variant: 'icon',
    data: {
      published: false,
      main_author: {user_id: 'mainAuthorId'},
      authors: [{user_id: 'mainAuthorId'}, {user_id: 'loggedInUserId'}],
    },
  },
}

export const IconPrivateMainAuthor: Story = {
  args: {
    variant: 'icon',
    data: {
      published: false,
      main_author: {user_id: 'loggedInUserId'},
    },
  },
}

export const IconPrivateNoAccess: Story = {
  args: {
    isLoggedIn: false,
    variant: 'icon',
    data: {
      published: false,
      main_author: {user_id: 'loggedInUserId'},
    },
  },
}
