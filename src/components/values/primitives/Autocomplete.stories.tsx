import type {Meta, StoryObj} from '@storybook/react-vite'

import {baseDecorator, editorDecorator} from '../utils/storyDecorators.helper'
import Autocomplete from './Autocomplete'

const meta: Meta<typeof Autocomplete> = {
  title: 'components/values/primitives/Autocomplete',
  component: Autocomplete,
  decorators: [editorDecorator, baseDecorator],
  tags: ['autodocs'],
  parameters: {
    controls: {exclude: []},
  },
}

export default meta

const defaultArgs = {
  editable: true,
  value: 'Density',
  allowNone: false,
  allowCustom: false,
  values: ['Density', 'Viscosity', 'Thermal Conductivity'],
  label: 'Material Property',
  placeholder: 'Select a property',
  fullWidth: true,
}

type Story = StoryObj<typeof meta>

export const Editable: Story = {
  args: {...defaultArgs},
}

export const NotEditable: Story = {
  args: {...defaultArgs, editable: false},
}

export const AllowCustom: Story = {
  args: {...defaultArgs, allowCustom: true, value: 'Custom Value'},
}

export const AllowNone: Story = {
  args: {...defaultArgs, allowNone: true, value: undefined},
}
