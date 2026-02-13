import type {Meta, StoryObj} from '@storybook/react-vite'

import {PythonType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

const meta: Meta<typeof QuantityValue> = {
  title: 'Components/QuantityValue/number',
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
          'A component for displaying and editing numeric quantities (both integer and float) using `NumberEditQuantity` annotation.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    definition: {
      control: 'object',
      description: 'Quantity definition including type, units, and annotations',
    },
    value: {
      control: 'number',
      description: 'Numeric value to display or edit',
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
      description: 'List direction for array values',
    },
  },
} satisfies Meta<typeof QuantityValue>

export default meta
type Story = StoryObj<typeof QuantityValue>
type ElnAnnotation = {
  component: string
  minValue?: number
  maxValue?: number
  defaultDisplayUnit?: string
}

function createNumberQuantity(
  type: 'int' | 'float',
  options: {
    name?: string
    unit?: string
    shape?: (string | number)[]
    minValue?: number
    maxValue?: number
    defaultDisplayUnit?: string
    displayAnnotations?: {
      unit?: string
      visible?: boolean
      editable?: boolean
    }[]
  } = {},
): Quantity {
  const {
    name = 'number_field',
    shape = [],
    unit,
    minValue,
    maxValue,
    defaultDisplayUnit,
    displayAnnotations,
  } = options

  const pythonType: PythonType = {
    type_kind: 'python',
    type_data: type,
  }

  const elnAnnotations: ElnAnnotation[] = [
    {
      component: 'NumberEditQuantity',
      minValue,
      maxValue,
      defaultDisplayUnit,
    },
  ]

  return {
    m_def: quantityMDef,
    name,
    shape: shape,
    type: pythonType,
    unit: unit,
    m_annotations: {
      eln: elnAnnotations,
      display: displayAnnotations,
    },
  }
}

export const IntegerReadOnly: Story = {
  args: {
    definition: createNumberQuantity('int', {name: 'integer_value'}),
    value: 42,
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a read-only integer value.',
      },
    },
  },
}

export const IntegerEditable: Story = {
  args: {
    definition: createNumberQuantity('int', {name: 'editable_integer'}),
    value: 100,
    editable: true,
    onChange: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable integer field.',
      },
    },
  },
}

export const IntegerWithUnit: Story = {
  args: {
    definition: createNumberQuantity('int', {
      name: 'length',
      unit: 'm',
    }),
    value: 5,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Integer field with unit (meters).',
      },
    },
  },
}

export const IntegerWithUnitConversion: Story = {
  args: {
    definition: createNumberQuantity('int', {
      name: 'length',
      unit: 'm',
      defaultDisplayUnit: 'cm',
    }),
    value: 2,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Integer field with automatic unit conversion (meters to centimeters).',
      },
    },
  },
}

export const IntegerMinMaxConstraint: Story = {
  args: {
    definition: createNumberQuantity('int', {
      name: 'constrained_integer',
      minValue: 0,
      maxValue: 100,
    }),
    value: 50,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Integer field with minimum (0) and maximum (100) value constraints.',
      },
    },
  },
}

export const FloatReadOnly: Story = {
  args: {
    definition: createNumberQuantity('float', {name: 'float_value'}),
    value: 1.5,
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a read-only float value.',
      },
    },
  },
}

export const FloatReadOnlyWithUnit: Story = {
  args: {
    definition: createNumberQuantity('float', {name: 'float_value', unit: 'K'}),
    value: 1.5,
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a read-only float value.',
      },
    },
  },
}

export const FloatEditable: Story = {
  args: {
    definition: createNumberQuantity('float', {name: 'editable_float'}),
    value: 1.5,
    editable: true,
    onChange: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable float field.',
      },
    },
  },
}

export const FloatWithUnit: Story = {
  args: {
    definition: createNumberQuantity('float', {
      name: 'temperature',
      unit: 'K',
    }),
    value: 100.0,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Float field with unit (Kelvin).',
      },
    },
  },
}

export const FloatWithPrecisionUnit: Story = {
  args: {
    definition: createNumberQuantity('float', {
      name: 'pressure',
      unit: 'Pa',
      defaultDisplayUnit: 'kPa',
    }),
    value: 10,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Float field with unit conversion (Pascals to kilopascals).',
      },
    },
  },
}

export const FloatWithDisplayAnnotation: Story = {
  args: {
    definition: createNumberQuantity('float', {
      name: 'pressure',
      unit: 'Pa',
      displayAnnotations: [{unit: 'kPa'}],
    }),
    value: 10,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Float field with unit conversion (Pascals to kilopascals).',
      },
    },
  },
}

export const FloatScientificNotation: Story = {
  args: {
    definition: createNumberQuantity('float', {name: 'scientific_value'}),
    value: 6.022e23,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Float field with scientific notation value.',
      },
    },
  },
}

export const FloatMinMaxConstraint: Story = {
  args: {
    definition: createNumberQuantity('float', {
      name: 'constrained_float',
      minValue: 0.0,
      maxValue: 1.0,
    }),
    value: 0.5,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Float field with minimum (0.0) and maximum (1.0) value constraints.',
      },
    },
  },
}

export const EmptyNumber: Story = {
  args: {
    definition: createNumberQuantity('float', {name: 'empty_field'}),
    value: undefined,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty numeric field showing "no value" placeholder.',
      },
    },
  },
}

export const CustomLabel: Story = {
  args: {
    definition: createNumberQuantity('float', {name: 'original_name'}),
    value: 123.45,
    label: 'Custom Numeric Label',
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Numeric field with custom label override.',
      },
    },
  },
}

export const ArrayHorizontal: Story = {
  args: {
    definition: createNumberQuantity('int', {
      name: 'counts',
      shape: [3],
    }),
    value: [10, 20, 30],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'Array of numbers displayed horizontally.',
      },
    },
  },
}

export const ArrayVertical: Story = {
  args: {
    definition: createNumberQuantity('float', {
      name: 'measurements',
      shape: [3],
    }),
    value: [1.1, 2.2, 3.3],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'Array of numbers displayed vertically.',
      },
    },
  },
}

export const ArrayVerticalWithUnit: Story = {
  args: {
    definition: createNumberQuantity('float', {
      name: 'measurements',
      shape: [3],
      unit: 'm',
      defaultDisplayUnit: 'cm',
    }),
    value: [1.1, 2.2, 3.3],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'Array of numbers with unit displayed vertically.',
      },
    },
  },
}

export const ArrayHorizontalWithUnit: Story = {
  args: {
    definition: createNumberQuantity('float', {
      name: 'measurements',
      shape: [3],
      unit: 'm',
      defaultDisplayUnit: 'cm',
    }),
    value: [1.1, 2.2, 3.3],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'Array of numbers with unit displayed horizontally.',
      },
    },
  },
}

export const IntegerWithValidationError: Story = {
  args: {
    definition: createNumberQuantity('int', {
      name: 'percentage',
      minValue: 0,
      maxValue: 100,
    }),
    value: 150,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Integer field showing validation error when value exceeds maximum constraint.',
      },
    },
  },
}

export const NumberWithUnitWithValidationError: Story = {
  args: {
    definition: createNumberQuantity('float', {
      name: 'percentage',
      minValue: 0.0,
      maxValue: 100.0,
      unit: 'm',
      defaultDisplayUnit: 'cm',
    }),
    value: 150.0,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Number with unit showing validation error when value exceeds maximum constraint.',
      },
    },
  },
}

export const FloatWithComplexUnit: Story = {
  args: {
    definition: createNumberQuantity('float', {
      name: 'energy',
      unit: 'J',
      defaultDisplayUnit: 'kg*m^2/s^2',
    }),
    value: 1.602e-19,
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Float field with complex unit conversion (Joules to kg*m^2/s^2).',
      },
    },
  },
}
