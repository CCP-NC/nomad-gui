import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Skeleton,
  TextField,
} from '@mui/material'
import {useCallback, useEffect, useMemo, useState} from 'react'

import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Quantity as QuantityDefinition,
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
  getInheritingSections,
  getSectionDefinition,
} from '../../utils/metainfo'
import {assert, splice} from '../../utils/utils'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {LayoutItem} from '../layout/Layout'
import RichTableEditor, {
  RichTableEditorColumn,
} from '../richTable/RichTableEditor'
import PrimitiveProps from '../values/primitives/PrimitiveProps'
import {
  PrimitiveKey,
  Primitives,
  createDynamicComponentSpec,
  createElement,
  mergeComponentSpecs,
  normalizeComponentSpec,
} from '../values/utils/dynamicComponents'
import {AbstractProperty, getLabel} from './PropertyEditor'
import {Quantity} from './QuantityEditor'

export type SubSectionTable = AbstractProperty & {
  type: 'table'
  columns: Quantity[]
}

type DefinitionChoice = {
  label: string
  definition: SectionDefinition
}

function resolveQuantityDefinition(
  sectionDefinition: SectionDefinition | undefined,
  propertyPath: string,
): QuantityDefinition | undefined {
  if (!sectionDefinition) {
    return undefined
  }

  const pathSegments = propertyPath.split('/').filter(Boolean)
  if (pathSegments.length === 0) {
    return undefined
  }

  let currentSection: SectionDefinition | undefined = sectionDefinition
  for (let index = 0; index < pathSegments.length - 1; index++) {
    const pathSegment = pathSegments[index]
    const subSectionDefinition: SubSectionDefinition | undefined =
      currentSection?.all_sub_sections?.[pathSegment]
    if (!subSectionDefinition) {
      return undefined
    }
    currentSection = subSectionDefinition.sub_section
  }

  const quantityName = pathSegments[pathSegments.length - 1]
  const propertyDefinition = currentSection?.all_properties?.[quantityName]
  if (!propertyDefinition) {
    return undefined
  }

  return propertyDefinition as QuantityDefinition
}

function getDefinitionChoiceLabel(section: SectionDefinition) {
  const displaySection = section as SectionDefinition & {
    more?: {label?: string}
    label?: string
  }
  return displaySection.more?.label || displaySection.label || section.name
}

function CreateTableSubSectionDialog({
  open,
  onClose,
  onCreate,
  definitionChoices,
}: {
  open: boolean
  onClose: () => void
  onCreate: (definition: SectionDefinition) => void
  definitionChoices: DefinitionChoice[]
}) {
  const [selectedDefinitionRef, setSelectedDefinitionRef] = useState(
    definitionChoices[0]?.definition.m_def || '',
  )

  useEffect(() => {
    setSelectedDefinitionRef((current) => {
      return current || definitionChoices[0]?.definition.m_def || ''
    })
  }, [definitionChoices])

  const selectedDefinition = definitionChoices.find(
    (choice) => choice.definition.m_def === selectedDefinitionRef,
  )?.definition

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='sm'>
      <DialogTitle>Add row</DialogTitle>
      <DialogContent>
        <TextField
          select
          fullWidth
          label='Type'
          value={selectedDefinitionRef}
          onChange={(event) => setSelectedDefinitionRef(event.target.value)}
          sx={{pt: 1}}
        >
          {definitionChoices.map((choice) => (
            <MenuItem
              key={choice.definition.m_def}
              value={choice.definition.m_def}
            >
              {choice.label}
            </MenuItem>
          ))}
        </TextField>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={() => selectedDefinition && onCreate(selectedDefinition)}
          disabled={!selectedDefinition}
        >
          Add
        </Button>
      </DialogActions>
    </Dialog>
  )
}

function createCellEditor(
  sectionPath: string,
  propertyPath: string,
  component: Primitives | PrimitiveKey,
) {
  return function CellEditor({
    valueIndex,
    ...props
  }: PrimitiveProps & {valueIndex: number}) {
    const {value, change} = useArchiveProperty(
      `${sectionPath}/${valueIndex}/${propertyPath}`,
    )

    const handleChange = useCallback(
      (newValue: unknown) => {
        change('upsert', newValue)
      },
      [change],
    )

    return createElement(
      component,
      // Some props are part of the table layout's columns or the generated
      // defaults for values. Some of them (e.g. `label`) are used in the header,
      // but must not be used in the table cell editors. We "remove" `label` here.
      {...props, value, onChange: handleChange, label: undefined},
      true,
    )
  }
}

export default function SubSectionTableEditor({layout}: {layout: LayoutItem}) {
  const table = layout as SubSectionTable
  const {property, columns, editable} = table
  const label = getLabel(table)
  const path = useSubSectionPath(property)

  const {value, loading, change, getDefinition} = useArchiveProperty<
    {[key: string]: unknown}[],
    SubSectionDefinition
  >(path)
  const [pendingDefinitionChoices, setPendingDefinitionChoices] = useState<
    DefinitionChoice[]
  >([])
  const repeatingSectionDefinition = useMemo(() => {
    if (loading) {
      return undefined
    }
    let propertyDefinition: SubSectionDefinition | undefined
    try {
      propertyDefinition = getDefinition()
    } catch {
      propertyDefinition = undefined
    }
    const matchingRuntimeDefinition = value
      ?.map((item) => item?.m_def as SectionDefinition | undefined)
      .find(Boolean)
    return (matchingRuntimeDefinition || propertyDefinition?.sub_section) as
      | SectionDefinition
      | undefined
  }, [getDefinition, loading, value])

  const tableColumns = useMemo(() => {
    // We can only create the columns once the data is loaded, because only
    // then we have access to the quantity definitions necessary to merge
    // autogenerated information (e.g. unit) into the information giving in the table
    // layout.
    if (loading) {
      return []
    }

    return columns.map((column) => {
      const {
        type,
        property,
        label,
        placeholder,
        component: componentOrUndefined,
        ...columnProps
      } = column

      const runtimeDefinition = value
        ?.map((item) => item?.m_def as SectionDefinition | undefined)
        .find(
          (sectionDefinition) =>
            !!resolveQuantityDefinition(sectionDefinition, property),
        )
      const definition =
        resolveQuantityDefinition(runtimeDefinition, property) ||
        resolveQuantityDefinition(repeatingSectionDefinition, property)
      assert(
        definition,
        `No quantity definition available for repeated subsection column ${property}.`,
      )

      const {component: defaultComponent} =
        createDynamicComponentSpec(definition)
      const component = normalizeComponentSpec(
        column.component || defaultComponent,
      )
      const mergedComponent = mergeComponentSpecs(component, defaultComponent)
      // The value component specs in table columns come with lots of constraints
      // that we check here.
      assert(
        mergedComponent.Value,
        'Table columns do not support list or matrix shaped quantities.',
      )

      const {valueComponent, ...valueProps} = mergedComponent.Value
      assert(valueComponent, 'Value component must be defined.')

      return {
        key: column.property,
        component: createCellEditor(path, column.property, valueComponent),
        // These props are used to render the column header and the cell editor
        props: {
          label: label || getLabel(column),
          placeholder: placeholder || 'no value',
          ...valueProps,
          ...columnProps, // Note that columnProps should take priority over valueProps!
        },
      } as unknown as RichTableEditorColumn // we hide an additional property "quantity" in the column
    })
  }, [columns, loading, path, repeatingSectionDefinition, value])

  const appendSubSection = useCallback(
    (sectionDefinition: SectionDefinition) => {
      assert(value !== undefined, 'Value should be defined after loading.')
      const definitionId = (
        sectionDefinition as {
          m_raw?: {definition_id?: string}
        }
      )?.m_raw?.definition_id
      const newSubSectionData = {
        m_def: sectionDefinition,
        ...(definitionId ? {m_def_id: definitionId} : {}),
      } as MSectionResponse
      change('upsert', [...value, newSubSectionData], value.length)
    },
    [change, value],
  )

  const handleAdd = useCallback(() => {
    // TODO the defintion might not be available. With an improved
    // useArchive implementation, it might still be just a references and
    // we might still need to explicitly fetch to actual definition.
    // I.e., getDefinition() might need to be async.
    assert(value !== undefined, 'Value should be defined after loading.')
    assert(repeatingSectionDefinition, 'Subsection definition must exist.')
    const definitionChoices = [
      repeatingSectionDefinition,
      ...getInheritingSections(
        getSectionDefinition(repeatingSectionDefinition),
      ),
    ].map((section) => ({
      label: getDefinitionChoiceLabel(section),
      definition: section,
    }))

    if (definitionChoices.length > 1) {
      setPendingDefinitionChoices(definitionChoices)
      return
    }

    appendSubSection(repeatingSectionDefinition)
  }, [appendSubSection, repeatingSectionDefinition, value])

  const handleDelete = useCallback(
    (index: number) => {
      assert(value !== undefined, 'Value should be defined after loading.')
      change('remove', splice(value, index, 1), index)
    },
    [change, value],
  )

  // The quantity definition is not available until the data (which holds the
  // m_def) is loaded. This means we cannot create a default component spec here
  // to compute the right skeleton height and have to render with a standard size.
  if (loading) {
    return (
      <Skeleton variant='rounded' component='div' width={'100%'} height={48} />
    )
  }

  assert(
    value !== undefined,
    'After loading, a repeated subsection value should always be defined',
  )

  assert(
    Array.isArray(value),
    'SubSectionTable can only be used on repeating sub sections.',
  )

  return (
    <>
      {pendingDefinitionChoices.length > 1 && (
        <CreateTableSubSectionDialog
          open
          onClose={() => setPendingDefinitionChoices([])}
          onCreate={(selectedDefinition) => {
            appendSubSection(selectedDefinition)
            setPendingDefinitionChoices([])
          }}
          definitionChoices={pendingDefinitionChoices}
        />
      )}
      <RichTableEditor
        columns={tableColumns}
        data={value}
        onAdd={handleAdd}
        onDelete={handleDelete}
        itemLabel={label}
        editable={editable}
      />
    </>
  )
}
