import type {Meta, StoryObj} from '@storybook/react-vite'

import {EnumType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

function createEnumQuantity(
  options: {
    name?: string
    shape?: (string | number)[]
    values?: string[]
    component?: 'EnumEditQuantity' | 'RadioEnumEditQuantity'
    props?: object
  } = {},
): Quantity {
  const {
    name = 'enum_field',
    shape = [],
    values = ['Option 1', 'Option 2', 'Option 3'],
    component = 'RadioEnumEditQuantity',
    props,
  } = options

  const enumType: EnumType = {
    type_kind: 'enum',
    type_data: values,
  }

  const annotations: Quantity['m_annotations'] = {}

  if (component) {
    annotations.eln = [
      {
        component: component,
        props: props,
      },
    ]
  }

  return {
    m_def: quantityMDef,
    name,
    shape: shape,
    type: enumType,
    m_annotations: annotations,
  }
}

const meta: Meta<typeof QuantityValue> = {
  title: 'Components/QuantityValue/enum',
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
          'A component for displaying and editing enum quantities using EnumEditQuantity or RadioEnumEditQuantity annotation.',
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
      description: 'Enum value to display or edit',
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

export const ReadOnlyField: Story = {
  args: {
    definition: createEnumQuantity({name: 'read_only_enum'}),
    value: 'Option 1',
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a read-only enum value.',
      },
    },
  },
}

export const EditableSelectField: Story = {
  args: {
    definition: createEnumQuantity({
      name: 'editable_select',
      values: Array.from({length: 10}, (_, i) => `Option ${i + 1}`),
      component: 'EnumEditQuantity',
    }),
    value: 'Option 5',
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable enum field with many options, rendered as a Select.',
      },
    },
  },
}

export const EmptySelectField: Story = {
  args: {
    definition: createEnumQuantity({
      name: 'editable_select',
      values: Array.from({length: 10}, (_, i) => `Option ${i + 1}`),
      component: 'EnumEditQuantity',
    }),
    value: undefined,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty Select field.',
      },
    },
  },
}

export const EditableRadioField: Story = {
  args: {
    definition: createEnumQuantity({
      name: 'editable_radio',
    }),
    value: 'Option 2',
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Editable enum field with few options, rendered as Radio buttons.',
      },
    },
  },
}

export const Empty: Story = {
  args: {
    definition: createEnumQuantity({name: 'empty_enum'}),
    value: undefined,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty field.',
      },
    },
  },
}

export const CustomLabel: Story = {
  args: {
    definition: createEnumQuantity({name: 'original_name'}),
    value: 'Option 2',
    label: 'Custom Label Enum',
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Enum field with a custom label.',
      },
    },
  },
}

export const RowHorizontalList: Story = {
  args: {
    definition: createEnumQuantity({name: 'horizontal_enum', shape: [2]}),
    value: ['Option 1', 'Option 2'],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'Enum fields displayed in horizontal layout.',
      },
    },
  },
}

export const RowVerticalList: Story = {
  args: {
    definition: createEnumQuantity({name: 'vertical_enum', shape: [2]}),
    value: ['Option 1', 'Option 2'],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'Enum fields displayed in vertical layout.',
      },
    },
  },
}

export const HorizontalList: Story = {
  args: {
    definition: createEnumQuantity({
      name: 'horizontal_enum',
      shape: [2],
      props: {row: false},
    }),
    value: ['Option 1', 'Option 2'],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'Enum fields displayed in horizontal layout.',
      },
    },
  },
}

export const VerticalList: Story = {
  args: {
    definition: createEnumQuantity({
      name: 'vertical_enum',
      shape: [2],
      props: {row: false},
    }),
    value: ['Option 1', 'Option 2'],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'Enum fields displayed in vertical layout.',
      },
    },
  },
}

export const SelectHorizontalList: Story = {
  args: {
    definition: createEnumQuantity({
      name: 'horizontal_enum',
      values: Array.from({length: 10}, (_, i) => `Option ${i + 1}`),
      shape: [2],
    }),
    value: ['Option 1', 'Option 2'],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'Enum fields displayed in horizontal layout.',
      },
    },
  },
}

export const SelectVerticalList: Story = {
  args: {
    definition: createEnumQuantity({
      name: 'vertical_enum',
      values: Array.from({length: 10}, (_, i) => `Option ${i + 1}`),
      shape: [2],
    }),
    value: ['Option 1', 'Option 2'],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'Enum fields displayed in vertical layout.',
      },
    },
  },
}
