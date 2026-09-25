import {Chip} from '@mui/material'
import {Theme} from '@mui/material/styles'
import {ReactNode} from 'react'

import {Quantity} from '../../utils/metainfo'
import {JSONValue, SxProps} from '../../utils/types'
import {getPropertyLabel} from '../editor/PropertyEditor'
import DynamicValue from '../values/utils/DynamicValue'
import {
  createDynamicComponentSpec,
  getQuantityTags,
} from '../values/utils/dynamicComponents'

type QuantityProps = {
  value: JSONValue | undefined
  onChange?: (value: JSONValue) => void
  definition: Quantity
  editable?: boolean
  label?: string
  technicalView?: boolean
  placeholder?: string
  direction?: 'vertical' | 'horizontal'
  labelActions?: ReactNode | ReactNode[]
  /**
   * Actions for the quantity value as a whole, shown at the top right of the
   * value(s) when hovered, next to e.g. the action to copy all values.
   */
  containerActions?: ReactNode | ReactNode[]
} & SxProps

/**
 * Used to display a quantity from the archive. Handles the logic behind creating the
 * correct component and validation logic based on the data type, units, and annotations.
 * Does not handle the value loading or changing logic, that is expected to be handled
 * externally.
 */
export default function QuantityValue({
  definition,
  onChange,
  ...valueProps
}: QuantityProps) {
  const {
    component,
    validate,
    props: componentProps,
  } = createDynamicComponentSpec(definition)

  const props = {...valueProps, componentProps: componentProps}
  const tags = valueProps.editable ? getQuantityTags(definition) : []

  return (
    <DynamicValue
      component={component}
      placeholder={valueProps.placeholder || 'no value'}
      fullWidth
      onChange={onChange as ((value: unknown) => void) | undefined}
      validate={validate}
      {...props}
      labelActions={
        tags.length > 0
          ? [
              ...(valueProps.labelActions
                ? Array.isArray(valueProps.labelActions)
                  ? valueProps.labelActions
                  : [valueProps.labelActions]
                : []),
              ...tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag.toUpperCase()}
                  size='small'
                  sx={(theme: Theme) => {
                    return {
                      fontSize: '0.65rem',
                      height: 18,
                      color:
                        tag === 'required'
                          ? theme.palette.error.main
                          : theme.palette.warning.main,
                      backgroundColor:
                        tag === 'required'
                          ? theme.palette.error.background
                          : theme.palette.warning.background,
                    }
                  }}
                />
              )),
            ]
          : valueProps.labelActions
      }
      label={
        valueProps.label == undefined
          ? getPropertyLabel(
              definition.name,
              definition,
              valueProps.technicalView,
            )
          : valueProps.label
      }
    />
  )
}
