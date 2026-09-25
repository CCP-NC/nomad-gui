import type {Meta, StoryObj} from '@storybook/react-vite'

import CopyToClipboardAction from '../actions/CopyToClipboardAction'
import Text from '../primitives/Text'
import {baseDecorator, editorDecorator} from '../utils/storyDecorators.helper'
import List from './List'

const meta = {
  title: 'components/values/containers/List',
  component: List,
  decorators: [editorDecorator, baseDecorator],
  tags: ['autodocs'],
} satisfies Meta<typeof List<string>>

export default meta

const defaultArgs = {
  value: ['one', 'two', 'three'],
  editable: true,
  fullWidth: true,
  placeholder: 'Enter a value ...',
  createEmptyValue: () => '',
  renderValue: () => <Text copyable />,
}

type Story = StoryObj<typeof meta>

export const VerticalEditable: Story = {
  args: {
    ...defaultArgs,
    editable: true,
  },
}

export const VerticalNotEditable: Story = {
  args: {
    ...defaultArgs,
    editable: false,
  },
}

export const VerticalVirtualized: Story = {
  args: {
    ...defaultArgs,
    editable: false,
    value: Array.from({length: 100}, (_, i) => (i + 1).toString()),
  },
}

export const VerticalEditableVirtualized: Story = {
  args: {
    ...defaultArgs,
    editable: true,
    value: Array.from({length: 100}, (_, i) => (i + 1).toString()),
  },
}

export const HorizontalEditable: Story = {
  args: {
    ...defaultArgs,
    value: ['a', 'big', 'difference', 'in', 'word', 'lengths'],
    direction: 'horizontal',
    editable: true,
  },
}

export const HorizontalNotEditable: Story = {
  args: {
    ...defaultArgs,
    value: ['a', 'big', 'difference', 'in', 'word', 'lengths'],
    direction: 'horizontal',
    editable: false,
  },
}

export const HorizontalVirtualized: Story = {
  args: {
    ...defaultArgs,
    value: Array.from({length: 100}, (_, i) => (i + 1).toString()),
    direction: 'horizontal',
    editable: false,
  },
}

export const HorizontalEditableVirtualized: Story = {
  args: {
    ...defaultArgs,
    value: Array.from({length: 100}, (_, i) => (i + 1).toString()),
    direction: 'horizontal',
    editable: true,
  },
}

export const FormControlVertical: Story = {
  args: {
    ...defaultArgs,
    direction: 'vertical',
    helperText: 'Invalid value',
    label: 'label',
    error: true,
  },
}

export const FormControlHorizontal: Story = {
  args: {
    ...defaultArgs,
    direction: 'horizontal',
    helperText: 'Invalid value',
    label: 'label',
    error: true,
  },
}

export const CopyValues: Story = {
  args: {
    ...defaultArgs,
    editable: false,
    label: 'label',
    containerActions: <CopyToClipboardAction title='Copy list as JSON' />,
  },
}
