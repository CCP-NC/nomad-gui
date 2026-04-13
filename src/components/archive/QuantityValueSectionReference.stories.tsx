import {Box} from '@mui/material'
import type {Meta, StoryObj} from '@storybook/react-vite'
import {useState} from 'react'

import {Api, ApiContext} from '../../api/ApiContext'
import {GraphRequest} from '../../models/graphRequestModels'
import {GraphResponse} from '../../models/graphResponseModels'
import {EntryContextProps, entryContext} from '../../pages/entry/EntryContext'
import {Pattern, Quantity, Section, quantityMDef} from '../../utils/metainfo'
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
              m_def: {},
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
  title: 'Components/QuantityValue/section_reference',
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
          'A component for displaying and editing section references using `ReferenceEditQuantity` annotation.',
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

function createSectionReference(
  options: {
    name?: string
    shape?: (string | number)[]
    referenceType?: string
  } = {},
): Quantity {
  const {
    name = 'section_reference_field',
    shape = [],
    referenceType = {m_def: '/packages/0/section_definitions/0'},
  } = options

  const sectionReferenceType = {
    type_kind: 'reference' as const,
    type_data: referenceType as Section,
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
    type: sectionReferenceType,
    m_annotations: {
      eln: elnAnnotations,
    },
  }
}

export const BasicSectionReference: Story = {
  args: {
    definition: createSectionReference({name: 'section_reference'}),
    value: '/data/section',
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Display of a read-only section reference.',
      },
    },
  },
}

export const EmptySectionReference: Story = {
  args: {
    definition: createSectionReference({
      name: 'section_reference',
      referenceType: '/packages/0/section_definitions/1',
    }),
    value: undefined,
    editable: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty section reference.',
      },
    },
  },
}

export const EditableSectionReference: Story = {
  args: {
    definition: createSectionReference({name: 'section_reference'}),
    editable: true,
  },
  render: function EditableSectionReferenceRender(args) {
    const [value, setValue] = useState<JSONValue>('/data/section')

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
        story: 'Editable section reference field with dropdown selection.',
      },
    },
  },
}

export const SectionReferenceWithPlaceholder: Story = {
  args: {
    definition: createSectionReference({name: 'section_reference'}),
    value: undefined,
    editable: true,
    placeholder: 'Select a section...',
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty section reference field with custom placeholder text.',
      },
    },
  },
}

export const SectionReferenceCustomLabel: Story = {
  args: {
    definition: createSectionReference({name: 'section_reference'}),
    value: '/data/section',
    label: 'Related Section',
    editable: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Section reference field with custom label that overrides the original quantity name.',
      },
    },
  },
}

export const HorizontalReadonlySectionList: Story = {
  args: {
    definition: createSectionReference({
      name: 'section_references',
      shape: [3],
    }),
    value: ['/data/section1', '/data/section2', '/data/section3'],
    editable: false,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple readonly section references displayed in horizontal layout.',
      },
    },
  },
}

export const HorizontalEditableSectionList: Story = {
  args: {
    definition: createSectionReference({
      name: 'section_references',
      shape: [3],
    }),
    value: ['/data/section1', '/data/section2', '/data/section3'],
    editable: true,
    direction: 'horizontal',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple editable section references displayed in horizontal layout.',
      },
    },
  },
}

export const VerticalReadonlySectionList: Story = {
  args: {
    definition: createSectionReference({
      name: 'section_references',
      shape: [3],
    }),
    value: ['/data/section1', '/data/section2', '/data/section3'],
    editable: false,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple readonly section references displayed in vertical layout.',
      },
    },
  },
}

export const VerticalEditableSectionList: Story = {
  args: {
    definition: createSectionReference({
      name: 'section_references',
      shape: [3],
    }),
    value: ['/data/section1', '/data/section2', '/data/section3'],
    editable: true,
    direction: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple editable section references displayed in vertical layout.',
      },
    },
  },
}
