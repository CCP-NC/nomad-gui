import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react-vite'
import {useState} from 'react'

import {Api, ApiContext} from '../../api/ApiContext'
import {GraphRequest} from '../../models/graphRequestModels'
import {GraphResponse} from '../../models/graphResponseModels'
import {EntryContextProps, entryContext} from '../../pages/entry/EntryContext'
import {Pattern, Quantity, quantityMDef} from '../../utils/metainfo'
import {JSONValue} from '../../utils/types'
import QuantityValue from './QuantityValue'

const api = {
  async graph(request: GraphRequest) {
    if (!request) return
    return {
      entries: {
        entry_id: {
          archive: {
            data: {
              m_def: {
                all_properties: {
                  name: {
                    m_def: quantityMDef,
                    type: {type_data: 'float', type_kind: 'python'},
                    name: 'name',
                  },
                  comment: {
                    m_def: quantityMDef,
                    type: {type_data: 'str', type_kind: 'python'},
                    name: 'comment',
                  },
                },
                quantities: [{name: 'name'}, {name: 'comment'}],
              },
              name: 100,
            },
          },
        },
      },
    } as GraphResponse
  },
} as Api

const entryContextData = {
  index: {
    entry_id: 'entry_id',
    upload_id: 'upload_id',
  },
}
const meta: Meta<typeof QuantityValue> = {
  title: 'Components/QuantityValue/quantity_reference',
  component: QuantityValue,
  decorators: [
    (Story) => (
      <Box sx={{width: '400px'}}>
        <ApiContext.Provider value={api}>
          <entryContext.Provider
            value={entryContextData as unknown as EntryContextProps}
          >
            <Story />
          </entryContext.Provider>
        </ApiContext.Provider>
      </Box>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A component for displaying and editing quantity references using `ReferenceEditQuantity` annotation.',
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
      description: 'Reference value to display or edit',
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

function createQuantityReference(
  options: {
    name?: string
    shape?: (string | number)[]
    referenceType?: string
  } = {},
): Quantity {
  const {
    name = 'reference_field',
    shape = [],
    referenceType = '/packages/0/section_definitions/0/quantities/0',
  } = options

  const quantityReferenceType = {
    type_kind: 'quantity_reference' as const,
    type_data: referenceType,
  }

  const elnAnnotations: ElnAnnotation[] = [
    {
      component: 'ReferenceEditQuantity',
    },
  ]

  return {
    m_def: quantityMDef,
    name,
    shape: shape,
    type: quantityReferenceType,
    m_annotations: {
      eln: elnAnnotations,
    },
  }
}

export const BasicReference: Story = {
  args: {
    definition: createQuantityReference({name: 'reference'}),
    value: '/data/name',
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a read-only quantity reference.',
      },
    },
  },
}

export const EmptyUrl: Story = {
  args: {
    definition: createQuantityReference({
      name: 'reference',
      referenceType: '/packages/0/section_definitions/0/quantities/1',
    }),
    value: undefined,
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'empty url.',
      },
    },
  },
}

export const EmptyCorrectReference: Story = {
  args: {
    definition: createQuantityReference({
      name: 'reference',
      referenceType: '/packages/0/section_definitions/0/quantities/1',
    }),
    value: '/data/comment',
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'read-only quantity of an empty reference.',
      },
    },
  },
}

export const WrongReference: Story = {
  args: {
    definition: createQuantityReference({name: 'reference'}),
    value: '/data/value',
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a wrong reference.',
      },
    },
  },
}

export const EditableReference: Story = {
  args: {
    definition: createQuantityReference({name: 'reference'}),
    editable: true,
  },
  render: function EditableReferenceRender(args) {
    const [value, setValue] = useState<JSONValue>('/data/name')

    return (
      <Box sx={{width: '400px'}}>
        <ApiContext.Provider value={api}>
          <entryContext.Provider
            value={entryContextData as unknown as EntryContextProps}
          >
            <QuantityValue
              {...args}
              value={value}
              onChange={(newValue) => {
                setValue(newValue)
              }}
            />
          </entryContext.Provider>
        </ApiContext.Provider>
      </Box>
    )
  },
  parameters: {
    docs: {
      description: {
        story: 'Editable reference field with dropdown selection.',
      },
    },
  },
}

export const EmptyWithPlaceholder: Story = {
  args: {
    definition: createQuantityReference({name: 'reference'}),
    value: undefined,
    editable: true,
    placeholder: 'Type a reference url ...',
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty reference field with custom placeholder text.',
      },
    },
  },
}

export const CustomLabel: Story = {
  args: {
    definition: createQuantityReference({name: 'reference'}),
    value: '/data/name',
    label: 'Custom label',
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Reference field with custom label that overrides the original quantity name.',
      },
    },
  },
}

export const HorizontalReadonlyList: Story = {
  args: {
    definition: createQuantityReference({name: 'references', shape: [3]}),
    value: ['/data/name', '/data/comment', '/data/value'],
    editable: false,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'Multiple readonly references displayed in horizontal layout.',
      },
    },
  },
}

export const HorizontalEditableList: Story = {
  args: {
    definition: createQuantityReference({name: 'references', shape: [3]}),
    value: ['/data/name', '/data/comment', '/data/value'],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story: 'Multiple editable references displayed in horizontal layout.',
      },
    },
  },
}

export const VerticalReadonlyList: Story = {
  args: {
    definition: createQuantityReference({name: 'references', shape: [3]}),
    value: ['/data/name', '/data/comment', '/data/value'],
    editable: false,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'Multiple readonly references displayed in vertical layout.',
      },
    },
  },
}

export const VerticalEditableList: Story = {
  args: {
    definition: createQuantityReference({name: 'references', shape: [3]}),
    value: ['/data/name', '/data/comment', '/data/value'],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story: 'Multiple editable references displayed in vertical layout.',
      },
    },
  },
}
