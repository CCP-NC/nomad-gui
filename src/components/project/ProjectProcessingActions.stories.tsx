import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react-vite'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {ReactNode, useState} from 'react'

import {LocalStorageProvider} from '../localStorage/LocalStorageProvider'
import {LocalStorageBackend} from '../userStorage/StorageBackend'
import {UserStorageProvider} from '../userStorage/UserStorageProvider'
import ProjectProcessingActions from './ProjectProcessingActions'

const projectId = 'project-1'
const STORY_USER_STORAGE_KEY = 'storybook-user-storage'

const baseArgs = {
  projectId,
  processRunning: false,
  processInfo: {
    process_status: '' as string | undefined,
    last_status_message: '' as string | undefined,
    errors: [] as string[],
    warnings: [] as string[],
    complete_time: '' as string | undefined,
    n_entries: 12,
    processing_successful: 0,
    processing_failed: 0,
  },
}

function StoryProviders({children}: {children: ReactNode}) {
  const [queryClient] = useState(() => new QueryClient())
  const [userStorage] = useState(
    () => new LocalStorageBackend(STORY_USER_STORAGE_KEY),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <UserStorageProvider storage={userStorage}>
        <LocalStorageProvider>
          <Box sx={{p: 2}}>{children}</Box>
        </LocalStorageProvider>
      </UserStorageProvider>
    </QueryClientProvider>
  )
}

function setAutoReprocessPreference(enabled: boolean | undefined) {
  if (enabled === undefined) {
    localStorage.removeItem(STORY_USER_STORAGE_KEY)
    return
  }

  localStorage.setItem(
    STORY_USER_STORAGE_KEY,
    JSON.stringify({
      projects: {
        [projectId]: {
          autoReprocessEnabled: enabled,
        },
      },
    }),
  )
}

const meta = {
  title: 'components/project/ProjectProcessingActions',
  component: ProjectProcessingActions,
  parameters: {
    layout: 'padded',
    controls: {
      include: ['projectId', 'processRunning', 'processInfo', 'disabled'],
    },
  },
  decorators: [
    (Story, context) => {
      setAutoReprocessPreference(
        context.parameters.autoReprocessEnabled as boolean | undefined,
      )

      return (
        <StoryProviders>
          <Story />
        </StoryProviders>
      )
    },
  ],
  args: baseArgs,
  tags: ['autodocs'],
} satisfies Meta<typeof ProjectProcessingActions>

export default meta
type Story = StoryObj<typeof meta>

export const Idle: Story = {}

export const Running: Story = {
  args: {
    processRunning: true,
    processInfo: {
      ...baseArgs.processInfo,
      process_status: 'RUNNING',
      last_status_message: 'Parsing level 0',
      warnings: ['Missing optional metadata'],
      errors: ['One file could not be parsed'],
      processing_successful: 4,
      processing_failed: 1,
    },
  },
}

export const Completed: Story = {
  args: {
    processInfo: {
      ...baseArgs.processInfo,
      process_status: 'SUCCESS',
      last_status_message: 'Cleanup',
      complete_time: '2026-03-13T11:45:00Z',
      processing_successful: 11,
      processing_failed: 1,
    },
  },
}

export const Failed: Story = {
  args: {
    processInfo: {
      ...baseArgs.processInfo,
      process_status: 'FAILURE',
      last_status_message: 'Parsing level 0',
      errors: ['The parser exited with a non-zero status'],
      processing_successful: 3,
      processing_failed: 2,
    },
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}

export const AutoReprocessingEnabled: Story = {
  parameters: {
    autoReprocessEnabled: true,
  },
}

export const AutoReprocessingDisabled: Story = {
  parameters: {
    autoReprocessEnabled: false,
  },
}

export const AutoReprocessingEnabledWhileRunning: Story = {
  args: {
    processRunning: true,
    processInfo: {
      ...baseArgs.processInfo,
      process_status: 'RUNNING',
      last_status_message: 'Parsing level 0',
      processing_successful: 5,
      processing_failed: 0,
    },
  },
  parameters: {
    autoReprocessEnabled: true,
  },
}

export const DetailsOpen: Story = {
  args: {
    processInfo: {
      ...baseArgs.processInfo,
      process_status: 'SUCCESS',
      last_status_message: 'Cleanup',
      complete_time: '2026-03-13T11:45:00Z',
      processing_successful: 11,
      processing_failed: 1,
    },
  },
}
