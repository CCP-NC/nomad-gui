import type {Meta, StoryObj} from '@storybook/react-vite'

import {Pattern, PythonType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

const meta: Meta<typeof QuantityValue> = {
  title: 'Components/QuantityValue/str',
  component: QuantityValue,
  decorators: [
    (Story) => (
      <div style={{width: '400px'}}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A component for displaying and editing string quantities using `StringEditQuantity` annotation.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    definition: {
      control: 'object',
      description: 'Quantity definition including type and annotations',
    },
    value: {
      control: 'text',
      description: 'String value to display or edit',
    },
    editable: {
      control: 'boolean',
      description: 'To make the field editable',
    },
    onChange: {
      action: 'changed',
      description: 'Callback when value changes',
    },
    label: {
      control: 'text',
      description: 'Custom label override',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text when value is empty',
    },
    direction: {
      control: 'select',
      options: ['vertical', 'horizontal'],
      description: 'List direction',
    },
  },
} satisfies Meta<typeof QuantityValue>

export default meta
type Story = StoryObj<typeof QuantityValue>
type ElnAnnotation = {component: string; pattern?: Pattern}

function createStringQuantity(
  options: {
    name?: string
    shape?: (string | number)[]
    pattern?: Pattern
  } = {},
): Quantity {
  const {name = 'string_field', shape = [], pattern} = options

  const pythonType: PythonType = {
    type_kind: 'python',
    type_data: 'str',
  }

  const elnAnnotations: ElnAnnotation[] = [
    {
      component: 'StringEditQuantity',
      pattern: pattern,
    },
  ]

  return {
    m_def: quantityMDef,
    name,
    shape: shape,
    type: pythonType,
    m_annotations: {
      eln: elnAnnotations,
    },
  }
}

export const ReadOnlyField: Story = {
  args: {
    definition: createStringQuantity({name: 'sample_text'}),
    value: 'a sample string value',
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a read-only string value.',
      },
    },
  },
}

export const EditableField: Story = {
  args: {
    definition: createStringQuantity({name: 'editable_field'}),
    value: 'a sample string value',
    editable: true,
    onChange: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable string field.',
      },
    },
  },
}

export const Empty: Story = {
  args: {
    definition: createStringQuantity({name: 'empty_field'}),
    value: undefined,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty field without placeholder text.',
      },
    },
  },
}

export const EmptyWithPlaceholder: Story = {
  args: {
    definition: createStringQuantity({name: 'empty_field'}),
    value: undefined,
    editable: true,
    placeholder: 'Enter your text here...',
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty field with custom placeholder text.',
      },
    },
  },
}

export const CustomLabel: Story = {
  args: {
    definition: createStringQuantity({name: 'original_name'}),
    value: 'Some value',
    label: 'Custom Label',
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'String field with a custom label that overrides the original quantity name.',
      },
    },
  },
}

export const HorizontalList: Story = {
  args: {
    definition: createStringQuantity({name: 'horizontal_field', shape: [2]}),
    value: ['text 1', 'text 2'],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'String fields displayed in horizontal layout.',
      },
    },
  },
}

export const VerticalList: Story = {
  args: {
    definition: createStringQuantity({name: 'vertical_field', shape: [2]}),
    value: ['text 1', 'text 2'],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'String fields displayed in vertical layout.',
      },
    },
  },
}

export const LongString: Story = {
  args: {
    definition: createStringQuantity({name: 'long_text'}),
    value:
      'A very very very long string that might wrap and needs to be handled by ellipsis.',
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a very long string value.',
      },
    },
  },
}

export const Error: Story = {
  args: {
    definition: createStringQuantity({
      name: 'email',
      pattern: {
        regex: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
        flags: 'i',
        message: 'Value must be a valid email address',
      },
    }),
    value: 'invalid email',
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Validation error',
      },
    },
  },
}
