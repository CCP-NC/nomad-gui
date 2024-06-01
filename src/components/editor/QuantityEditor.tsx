import {Skeleton} from '@mui/material'
import React from 'react'

import {LayoutItem} from '../layout/Layout'
import CopyToClipboard from '../values/Actions/CopyToClipboard/CopyToClipboard'
import Field, {FieldProps} from '../values/Field/Field'
import DateTime from '../values/Formats/DateTime/DateTime'
import Id from '../values/Formats/Id/Id'
import Text from '../values/Formats/Text/Text'
import List from '../values/List/List'
import Matrix from '../values/Matrix/Matrix'
import Value from '../values/Value/Value'
import {ValueType} from '../values/utils'
import {AbstractProperty, getLabel} from './PropertyEditor'
import {useProperty} from './useSection'

export type Quantity = AbstractProperty & {
  type: 'quantity'
  props?: FieldProps
  formatComponent?: keyof typeof formatComponents
  layoutComponent?: keyof typeof layoutComponents
  copyToClipboard?: boolean
}

const formatComponents = {
  Id: Id,
  Text: Text,
  Number: Number,
  DateTime: DateTime,
}

const layoutComponents = {
  List: List,
  Matrix: Matrix,
}

/**
 * Renders a field with respect to the given quantity layout item.
 * It provides the value and handles the on change events in the
 * context of an SectionEditor.
 */
export default function QuantityEditor({layout}: {layout: LayoutItem}) {
  const quantity = layout as Quantity
  const {
    property,
    props: {sx: fieldSx = {}, ...fieldProps} = {},
    formatComponent = 'Text',
    layoutComponent,
    copyToClipboard = false,
  } = quantity
  const {value, loading, onChange} = useProperty<ValueType>(property)
  const label = getLabel(quantity)

  let element: React.ReactNode = React.createElement(
    formatComponents[formatComponent],
    {},
  )
  if (layoutComponent) {
    element = React.createElement(
      layoutComponents[layoutComponent],
      {},
      element,
    )
  }

  fieldProps.children = (
    <Value sx={fieldSx}>
      {element}
      {copyToClipboard && <CopyToClipboard />}
    </Value>
  )

  const fieldElement = (
    <Field
      fullWidth
      label={label}
      {...fieldProps}
      value={value || ''} // TODO Field have no way to handle undefined, default values, etc.
      onChange={(value) => onChange(value)}
    />
  )
  if (loading) {
    return (
      <Skeleton component='div' width={'100%'}>
        {fieldElement}
      </Skeleton>
    )
  }
  return fieldElement
}
