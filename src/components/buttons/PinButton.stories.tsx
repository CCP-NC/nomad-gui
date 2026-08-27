import {Stack, Typography} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react-vite'
import {useState} from 'react'

import {LocalStorageBackend} from '../userStorage/StorageBackend'
import {UserStorageProvider} from '../userStorage/UserStorageProvider'
import PinButton from './PinButton'

// Pinning needs user storage, so the button is disabled without a signed-in
// user. The injected backend stands in for one.
const storage = new LocalStorageBackend('storybook-pin-button')

const meta: Meta<typeof PinButton> = {
  title: 'components/buttons/PinButton',
  component: PinButton,
  parameters: {layout: 'centered'},
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <UserStorageProvider storage={storage}>
        <Story />
      </UserStorageProvider>
    ),
  ],
  argTypes: {
    pinned: {
      description: 'Whether the item is currently pinned',
      control: {type: 'boolean'},
    },
    itemLabel: {
      description: 'Singular name of the thing being pinned',
      control: {type: 'text'},
    },
  },
  args: {itemLabel: 'project'},
}

export default meta
type Story = StoryObj<typeof PinButton>

export const Unpinned: Story = {
  args: {pinned: false},
}

export const Pinned: Story = {
  args: {pinned: true},
}

export const BothStates: Story = {
  render: (args) => (
    <Stack direction='row' spacing={4} alignItems='center'>
      <Stack alignItems='center'>
        <PinButton {...args} pinned={false} />
        <Typography variant='caption'>{'unpinned'}</Typography>
      </Stack>
      <Stack alignItems='center'>
        <PinButton {...args} pinned={true} />
        <Typography variant='caption'>{'pinned'}</Typography>
      </Stack>
    </Stack>
  ),
}

export const Interactive: Story = {
  render: function Interactive(args) {
    const [pinned, setPinned] = useState(false)
    return (
      <PinButton {...args} pinned={pinned} onPin={() => setPinned(!pinned)} />
    )
  },
}
