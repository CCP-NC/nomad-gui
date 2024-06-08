import type {Meta, StoryObj} from '@storybook/react'

import List, {ListProps} from '../layouts/List'
import Value, {ValueProps} from '../layouts/Value'
import CopyToClipboard from '../utils/CopyToClipboard'
import {baseDecorator, editorDecorator} from '../utils/decorators'
import Link from './Link'

const meta = {
  title: 'components/field/formats/Link',
  component: Link,
  decorators: [editorDecorator, baseDecorator],
  tags: ['autodocs'],
} satisfies Meta<typeof Link>

export default meta

const defaultArgsWithoutValue = {
  editable: true,
  placeholder: 'placeholder',
  fullWidth: true,
}

const defaultArgs = {
  value: 'https://example.com',
  ...defaultArgsWithoutValue,
}

type Story = StoryObj<typeof meta>
export const Editable: Story = {
  args: {
    ...defaultArgs,
  },
}

export const NotEditable: Story = {
  args: {
    ...defaultArgs,
    editable: false,
  },
}

export const Error: Story = {
  args: {
    ...defaultArgs,
    error: true,
  },
}

export const InitialWidth: Story = {
  args: {
    ...defaultArgs,
    fullWidth: false,
  },
}

export const InValue: Story = {
  parameters: {
    render: (props: ValueProps, story: React.ReactNode) => (
      <Value
        helperText='Helper text'
        label='label'
        {...props}
        {...defaultArgsWithoutValue}
      >
        {story}
        <CopyToClipboard />
      </Value>
    ),
    value: defaultArgs.value,
  },
}

export const InList: Story = {
  parameters: {
    render: (props: ListProps, story: React.ReactNode) => (
      <List
        helperText='Helper text'
        label='label'
        {...props}
        renderValue={() => (
          <>
            {story}
            <CopyToClipboard />
          </>
        )}
        createEmptyValue={() => 0}
        {...defaultArgsWithoutValue}
      />
    ),
    value: [
      'https://example.org',
      'https://nomad-lab.eu',
      'https://fairmat.eu',
    ],
  },
}
