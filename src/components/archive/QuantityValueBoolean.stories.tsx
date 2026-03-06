import type {Meta, StoryObj} from '@storybook/react-vite'

import {PythonType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

const meta: Meta<typeof QuantityValue> = {
  title: 'Components/QuantityValue/boolean',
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
          'A component for displaying and editing boolean quantities using `BoolEditQuantity` annotation. Supports `radio` (default) and `checkbox` variants via the `props` in `eln` annotations.',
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
      control: 'boolean',
      description: 'Boolean value to display or edit',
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
    direction: {
      control: 'select',
      options: ['vertical', 'horizontal'],
      description: 'List direction',
    },
  },
} satisfies Meta<typeof QuantityValue>

export default meta
type Story = StoryObj<typeof QuantityValue>

type ElnAnnotationProps = {
  variant?: 'radio' | 'checkbox'
}

type ElnAnnotation = {
  component: string
  props?: ElnAnnotationProps
}

function createBooleanQuantity(
  options: {
    name?: string
    shape?: (string | number)[]
    variant?: 'radio' | 'checkbox'
  } = {},
): Quantity {
  const {name = 'boolean_field', shape = [], variant} = options

  const pythonType: PythonType = {
    type_kind: 'python',
    type_data: 'bool',
  }

  const elnAnnotations: ElnAnnotation[] = [
    {
      component: 'BoolEditQuantity',
      props: variant ? {variant} : undefined,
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

export const ReadOnlyRadio: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'read_only_radio',
      variant: 'radio',
    }),
    value: true,
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Display of a read-only boolean value (radio variant defaults to True/False text view).',
      },
    },
  },
}

export const ReadOnlyCheckbox: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'read_only_checkbox',
      variant: 'checkbox',
    }),
    value: false,
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Display of a read-only boolean value (checkbox variant acts same as radio when readonly: shows True/False text).',
      },
    },
  },
}

export const EditableRadioField: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'editable_radio',
      variant: 'radio',
    }),
    value: true,
    editable: true,
    onChange: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable boolean field rendered as radio buttons.',
      },
    },
  },
}

export const EditableCheckboxField: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'editable_checkbox',
      variant: 'checkbox',
    }),
    value: true,
    editable: true,
    onChange: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable boolean field rendered as a checkbox.',
      },
    },
  },
}

export const EmptyRadio: Story = {
  args: {
    definition: createBooleanQuantity({name: 'empty_radio', variant: 'radio'}),
    value: undefined,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty field rendered as radio buttons.',
      },
    },
  },
}

export const EmptyCheckbox: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'empty_checkbox',
      variant: 'checkbox',
    }),
    value: undefined,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty field rendered as checkbox (unchecked).',
      },
    },
  },
}

export const CustomLabelCheckbox: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'original_name',
      variant: 'checkbox',
    }),
    value: true,
    label: 'Custom Boolean Statement',
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable checkbox with custom label override.',
      },
    },
  },
}

export const HorizontalListRadio: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'horizontal_list',
      shape: [2],
      variant: 'radio',
    }),
    value: [true, false],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'Boolean (radio) fields in horizontal layout.',
      },
    },
  },
}

export const VerticalListRadio: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'vertical_list',
      shape: [2],
      variant: 'radio',
    }),
    value: [true, false],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'Boolean (checkbox) fields in vertical layout.',
      },
    },
  },
}

export const HorizontalCheckbox: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'horizontal_list',
      shape: [2],
      variant: 'checkbox',
    }),
    value: [true, false],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'Boolean (radio) fields in horizontal layout.',
      },
    },
  },
}

export const VerticalListCheckbox: Story = {
  args: {
    definition: createBooleanQuantity({
      name: 'vertical_list',
      shape: [2],
      variant: 'checkbox',
    }),
    value: [true, false],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'Boolean (checkbox) fields in vertical layout.',
      },
    },
  },
}
