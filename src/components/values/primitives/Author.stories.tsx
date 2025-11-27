import type {Meta, StoryObj} from '@storybook/react-vite'
import {ReactNode} from 'react'
import {RecoilRoot} from 'recoil'

import {ApiProvider} from '../../../hooks/ApiProvider'
import Value, {ValueProps} from '../containers/Value'
import {baseDecorator, editorDecorator} from '../utils/storyDecorators.helper'
import Author, {AuthorData} from './Author'

const meta = {
  title: 'components/values/primitives/Author',
  component: Author,
  decorators: [
    (Story) => (
      <RecoilRoot>
        <ApiProvider>{baseDecorator(Story)}</ApiProvider>
      </RecoilRoot>
    ),
    editorDecorator,
  ],
  tags: ['autodocs'],
  parameters: {
    controls: {exclude: ['actions']},
  },
} satisfies Meta<typeof Author>

export default meta

const defaultArgsWithoutValue = {
  editable: true,
  error: false,
  placeholder: 'Enter author details',
  fullWidth: true,
}

const defaultArgs = {
  value: {
    first_name: '',
    last_name: '',
    affiliation: '',
    email: '',
  } as AuthorData,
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
    edit: false,
  },
}

export const Error: Story = {
  args: {
    ...defaultArgs,
    value: {
      ...defaultArgs.value,
      email: 'invalid-email',
    },
    error: true,
  },
}

export const UserOnly: Story = {
  args: {
    ...defaultArgs,
    label: 'User',
    layout: 'User',
  },
}

export const InValue: Story = {
  parameters: {
    render: (props: ValueProps, story: ReactNode) => (
      <RecoilRoot>
        <ApiProvider>
          <Value
            helperText='Helper Text'
            label='Author'
            {...props}
            {...defaultArgsWithoutValue}
          >
            {story}
          </Value>
        </ApiProvider>
      </RecoilRoot>
    ),
    value: defaultArgs.value,
  },
  args: {
    actions: 'CopyToClipboard',
  },
}
