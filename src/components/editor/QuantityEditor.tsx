import {Skeleton} from '@mui/material'
import React from 'react'

import {AbstractItem, LayoutItem} from '../layout/Layout'
import CopyToClipboard from '../values/Actions/CopyToClipboard/CopyToClipboard'
import Field, {FieldProps} from '../values/Field/Field'
import DateTime from '../values/Formats/DateTime/DateTime'
import Id from '../values/Formats/Id/Id'
import Text from '../values/Formats/Text/Text'
import Value from '../values/Value/Value'
import {ValueType} from '../values/utils'
import {useProperty} from './useSection'

export type AbstractQuantity = AbstractItem & {
  quantity: string
  props?: FieldProps
}

export type Quantity = AbstractQuantity & {
  type: 'quantity'
  format?: 'text' | 'number' | 'dateTime' | 'id'
  copyToClipboard?: boolean
}

const formatComponents = {
  id: Id,
  text: Text,
  number: Number,
  dateTime: DateTime,
}

/**
 * Renders a field with respect to the given quantity layout item.
 * It provides the value and handles the on change events in the
 * context of an SectionEditor.
 */
export default function QuantityEditor({layout}: {layout: LayoutItem}) {
  const {
    quantity,
    props,
    format = 'text',
    copyToClipboard = false,
  } = layout as Quantity
  const {value, loading, onChange} = useProperty<ValueType>(quantity)
  const fieldProps: FieldProps = {
    ...props,
  }

  const formatComponent = formatComponents[format]
  const element = React.createElement(formatComponent, {})

  fieldProps.children = (
    <Value>
      {element}
      {copyToClipboard && <CopyToClipboard />}
    </Value>
  )

  const fieldElement = (
    <Field
      fullWidth
      label={quantity}
      {...fieldProps}
      value={value || ''} // TODO Field have no way to handle undefined, default values, etc.
      onChange={(value) => onChange(value)}
    />
  )
  if (loading) {
    return <Skeleton width={'100%'}>{fieldElement}</Skeleton>
  }
  return fieldElement
}
