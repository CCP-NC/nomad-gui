import {Box, Skeleton, Stack} from '@mui/material'
import {ReactNode, useCallback} from 'react'

import {Quantity as QuantityDefinition} from '../../utils/metainfo'
import {JSONValue} from '../../utils/types'
import QuantityValue from '../archive/QuantityValue'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {LayoutItem} from '../layout/Layout'
import VisibleOnHover from '../misc/VisibleOnHover'
import {DynamicContainerProps} from '../values/containers/ContainerProps'
import {DynamicComponentSpec} from '../values/utils/dynamicComponents'
import NoData from './NoData'
import {AbstractProperty, getPropertyLabel} from './PropertyEditor'
import {useActionEditQuantitySave} from './useActionEditQuantity'

const quantityHeight = 48

type FullStorageValue = {
  m_value: JSONValue | undefined
  m_unit?: string
  m_original_unit?: string
  m_attributes?: Record<string, JSONValue>
}

function getFullStorageEntries(value: unknown): [string, FullStorageValue][] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return []
  }

  return Object.entries(value).filter(
    (entry): entry is [string, FullStorageValue] => {
      const [name, storedValue] = entry
      return (
        name !== 'm_def' &&
        storedValue !== null &&
        typeof storedValue === 'object' &&
        !Array.isArray(storedValue) &&
        'm_value' in storedValue
      )
    },
  )
}

export type Quantity = AbstractProperty & {
  type: 'quantity'

  /**
   * A dynamic value component specification that defines how the value should be
   * displayed and edited. If not provided, a default value specification will be
   * generated from the quantity. The given specification can also be partial and it
   * wil be merged with the default one.
   */
  component?: DynamicComponentSpec
} & Partial<
    Pick<
      DynamicContainerProps,
      | 'label'
      | 'helperText'
      | 'placeholder'
      | 'editable'
      | 'displayUnit'
      | 'displayUnitLocked'
      | 'direction'
    >
  >

function ActionQuantityValue({
  change,
  ...props
}: {
  change: (
    action: 'upsert',
    newValue: unknown,
    index?: number,
    skipChangeStack?: boolean,
  ) => void
} & React.ComponentProps<typeof QuantityValue>) {
  const saveAction = useActionEditQuantitySave()

  const handleChange = useCallback(
    (newValue: unknown) => {
      change('upsert', newValue, undefined, true)

      saveAction().catch(() => {
        // Error is handled by showError in the hook
      })
    },
    [change, saveAction],
  )

  return <QuantityValue {...props} onChange={handleChange} />
}

/**
 * Renders a field with respect to the given quantity layout item. It provides the value
 * and handles the on change events in the context of an SectionEditor.
 */
export default function QuantityEditor({
  layout,
  containerActions,
}: {
  layout: LayoutItem
  /**
   * Actions for the quantity value as a whole, e.g. a link to the schema. See
   * `containerActions` of the value containers.
   */
  containerActions?: ReactNode
}) {
  const quantity = layout as Quantity
  const {
    type,
    property,
    label,
    technicalView,
    placeholder,
    direction,
    component: componentOrUndefined,
    ...containerProps
  } = quantity
  const path = useSubSectionPath(property)
  const {change, getDefinition, value, loading} = useArchiveProperty<
    unknown,
    QuantityDefinition
  >(path)

  const handleChange = useCallback(
    (newValue: unknown) => {
      change('upsert', newValue)
    },
    [change],
  )

  // The definition is not available if the data is not filled. Because of this
  // we will need to show a 'no data' placeholder.
  let definition
  try {
    definition = getDefinition()
  } catch {
    definition = undefined
  }

  const isActionEditQuantity =
    definition?.m_annotations?.eln?.[0]?.component === 'ActionEditQuantity'
  const fullStorageEntries = definition?.variable
    ? getFullStorageEntries(value)
    : []

  // The quantity definition is not available until the data (which holds the
  // m_def) is loaded. This means we cannot create a default component spec here
  // to compute the right skeleton height and have to render with a standard size.
  if (loading) {
    return (
      <Skeleton
        variant='rounded'
        component='div'
        width={'100%'}
        height={quantityHeight}
      />
    )
  }

  let content
  if (definition) {
    if (fullStorageEntries.length > 0) {
      content = (
        <Stack spacing={1}>
          {fullStorageEntries.map(([name, storedValue]) => (
            <QuantityValue
              key={name}
              label={
                label
                  ? `${label}: ${name}`
                  : getPropertyLabel(name, undefined, technicalView)
              }
              technicalView={technicalView}
              definition={{
                ...definition,
                name,
                unit: storedValue.m_unit || definition.unit,
              }}
              value={storedValue.m_value}
              placeholder={placeholder || 'no value'}
              direction={direction}
              {...containerProps}
              editable={false}
              containerActions={containerActions}
            />
          ))}
        </Stack>
      )
    } else if (isActionEditQuantity) {
      content = (
        <ActionQuantityValue
          label={label}
          technicalView={technicalView}
          definition={definition}
          value={value as JSONValue}
          placeholder={placeholder || 'no value'}
          change={change}
          direction={direction}
          {...containerProps}
          containerActions={containerActions}
        />
      )
    } else {
      content = (
        <QuantityValue
          label={label}
          technicalView={technicalView}
          definition={definition}
          value={value as JSONValue}
          placeholder={placeholder || 'no value'}
          onChange={handleChange}
          direction={direction}
          {...containerProps}
          containerActions={containerActions}
        />
      )
    }
  } else {
    content = (
      <VisibleOnHover container>
        <Box
          sx={{
            width: '100%',
            height: quantityHeight,
            display: 'flex',
            alignItems: 'flex-start',
          }}
        >
          <NoData sx={{justifyContent: 'flex-start', flexGrow: 1}} />
          {containerActions}
        </Box>
      </VisibleOnHover>
    )
  }

  return content
}
