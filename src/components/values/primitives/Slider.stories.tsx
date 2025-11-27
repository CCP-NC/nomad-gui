import type {Meta, StoryObj} from '@storybook/react-vite'
import {ReactNode, useCallback} from 'react'

import List, {ListProps} from '../containers/List'
import Value, {ValueProps} from '../containers/Value'
import {baseDecorator, editorDecorator} from '../utils/storyDecorators.helper'
import Slider from './Slider'

const meta = {
  title: 'components/values/primitives/Slider',
  component: Slider,
  decorators: [editorDecorator, baseDecorator],
  tags: ['autodocs'],
  parameters: {
    controls: {exclude: []},
  },
} satisfies Meta<typeof Slider>

export default meta

const defaultArgsWithoutValue = {
  editable: true,
  error: false,
  placeholder: 'no value',
  fullWidth: true,
  min: 0,
  max: 100,
}

const defaultArgs = {
  value: 50,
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

export const WithUnit: Story = {
  args: {
    ...defaultArgs,
    unit: 'm',
    displayUnit: 'cm',
    value: 1,
    min: 0,
    max: 5,
  },
}

export const LockedDisplayUnit: Story = {
  args: {
    ...defaultArgs,
    unit: 'm',
    displayUnit: 'cm',
    displayUnitLocked: true,
    value: 1,
    min: 0,
    max: 5,
  },
}

export const WithStep: Story = {
  args: {
    ...defaultArgs,
    step: 5,
  },
}

export const SmallRange: Story = {
  args: {
    ...defaultArgs,
    min: 0,
    max: 10,
    value: 5,
  },
}

export const LargeRange: Story = {
  args: {
    ...defaultArgs,
    min: 0,
    max: 1000,
    value: 500,
  },
}

export const NotEditableWithUnit: Story = {
  args: {
    ...defaultArgs,
    editable: false,
    unit: 'm',
    displayUnit: 'cm',
    value: 1,
    min: 0,
    max: 5,
  },
}

export const InValue: Story = {
  parameters: {
    render: (props: ValueProps, story: ReactNode) => (
      <Value
        helperText='Helper text'
        label='Slider'
        {...props}
        {...defaultArgsWithoutValue}
      >
        {story}
      </Value>
    ),
    value: defaultArgs.value,
  },
  args: {
    ...defaultArgs,
  },
}

export const InValueWithUnit: Story = {
  parameters: {
    render: (props: ValueProps, story: ReactNode) => (
      <Value
        helperText='Helper text'
        label='Slider'
        unit='m'
        {...props}
        {...defaultArgsWithoutValue}
      >
        {story}
      </Value>
    ),
    value: 1,
  },
  args: {
    ...defaultArgs,
    unit: 'm',
    displayUnit: 'cm',
    value: 1,
    min: 0,
    max: 5,
  },
}

export const InList: Story = {
  parameters: {
    render: function Render(props: ListProps, story: ReactNode) {
      const renderValue = useCallback(() => story, [story])
      return (
        <List
          helperText='Helper text'
          label='Slider'
          {...props}
          renderValue={renderValue}
          {...defaultArgsWithoutValue}
        />
      )
    },
    value: [10, 20, 30],
  },
  args: {
    ...defaultArgs,
  },
}

export const InListWithUnit: Story = {
  parameters: {
    render: function Render(props: ListProps, story: ReactNode) {
      const renderValue = useCallback(() => story, [story])
      return (
        <List
          helperText='Helper text'
          label='Slider'
          unit='m'
          {...props}
          renderValue={renderValue}
          {...defaultArgsWithoutValue}
        />
      )
    },
    value: [1, 2, 3],
  },
  args: {
    ...defaultArgs,
    unit: 'm',
    displayUnit: 'cm',
    value: 1,
    min: 0,
    max: 5,
  },
}
