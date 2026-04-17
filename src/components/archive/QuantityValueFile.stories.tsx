import type {Meta, StoryObj} from '@storybook/react-vite'

import {Pattern, PythonType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

const meta: Meta<typeof QuantityValue> = {
  title: 'Components/QuantityValue/file',
  component: QuantityValue,
  decorators: [
    (Story) => {
      return (
        <div style={{width: '400px'}}>
          <Story />
        </div>
      )
    },
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A component for displaying and editing file quantities using `FileEditQuantity` annotation.',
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
      description: 'File path to display or edit',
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

export type CustomType = {
  type_kind: 'custom'
  type_data: string
}

function createFileQuantity(
  options: {
    name?: string
    type?: PythonType | CustomType
    shape?: (string | number)[]
    pattern?: Pattern
    elnAnnotations?: ElnAnnotation[]
  } = {},
): Quantity {
  const {name = 'string_field', shape = [], pattern} = options

  const pythonType: PythonType | CustomType = options?.type || {
    type_kind: 'python',
    type_data: 'str',
  }

  const elnAnnotations: ElnAnnotation[] = options?.elnAnnotations || [
    {
      component: 'FileEditQuantity',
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
    definition: createFileQuantity({name: 'read_only_file_field'}),
    value: 'a_sample_file_path.txt',
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a read-only file value.',
      },
    },
  },
}

export const EditableField: Story = {
  args: {
    definition: createFileQuantity({name: 'editable_file_field'}),
    value: 'a_sample_file_path.txt',
    editable: true,
    onChange: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable file field.',
      },
    },
  },
}

export const FileTypeEditableField: Story = {
  args: {
    definition: createFileQuantity({
      name: 'editable_file_field',
      type: {
        type_kind: 'custom',
        type_data: 'nomad.metainfo.data_type.File',
      },
      elnAnnotations: [],
    }),
    value: 'a_sample_file_path.txt',
    editable: true,
    onChange: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable file field.',
      },
    },
  },
}

export const FileTypeReadOnlyField: Story = {
  args: {
    definition: createFileQuantity({
      name: 'editable_file_field',
      type: {
        type_kind: 'custom',
        type_data: 'nomad.metainfo.data_type.File',
      },
      elnAnnotations: [],
    }),
    value: 'a_sample_file_path.txt',
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable file field.',
      },
    },
  },
}

export const HorizontalList: Story = {
  args: {
    definition: createFileQuantity({name: 'horizontal_field', shape: [2]}),
    value: ['file_0.txt', 'file_1.txt'],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'File fields displayed in horizontal layout.',
      },
    },
  },
}
export const VerticalList: Story = {
  args: {
    definition: createFileQuantity({name: 'vertical_field', shape: [2]}),
    value: ['file_0.txt', 'file_1.txt'],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'File fields displayed in vertical layout.',
      },
    },
  },
}
