import type {Meta, StoryObj} from '@storybook/react'

import Numeral from '../formats/Numeral'
import {baseDecorator, editorDecorator} from '../utils/decorators'
import Matrix from './Matrix'

const meta = {
  title: 'components/field/layouts/Matrix',
  component: Matrix,
  decorators: [editorDecorator, baseDecorator],
  tags: ['autodocs'],
  argTypes: {
    value: {
      table: {
        disable: true,
      },
    },
  },
} satisfies Meta<typeof Matrix<number>>

export default meta

const defaultArgs = {
  value: Array(1000).fill(Array(1000).fill(3.1412382)),
  fullWidth: true,
  renderValue: () => <Numeral />,
}

type Story = StoryObj<typeof meta>
export const FullWidth: Story = {
  args: {
    ...defaultArgs,
  },
}

export const CustomWidth: Story = {
  args: {
    ...defaultArgs,
    sx: {width: 200},
  },
}

export const RowVector: Story = {
  args: {
    ...defaultArgs,
    fullWidth: false,
    width: 120,
    columnWidth: 40,
    height: 32,
    value: [[1, 2, 3]],
  },
}

export const ColumnVector: Story = {
  args: {
    ...defaultArgs,
    fullWidth: false,
    width: 40,
    columnWidth: 40,
    height: 96,
    value: [[1], [2], [3]],
  },
}

export const FormControl: Story = {
  args: {
    ...defaultArgs,
    helperText: 'Helper text',
    label: 'label',
  },
}

export const FormControlWithError: Story = {
  args: {
    ...defaultArgs,
    helperText: 'Invalid value',
    label: 'label',
    error: true,
  },
}
