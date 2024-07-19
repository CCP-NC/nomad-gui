import React from 'react'

import {assert} from '../../../utils/utils'
import {DynamicActionProps} from '../actions/Action'
import CopyToClipboard, {
  DynamicCopyToClipboardProps,
} from '../actions/CopyToClipboard'
import EditToggle from '../actions/EditToggle'
import Help, {DynamicHelpProps} from '../actions/Help'
import {DynamicContainerProps} from '../containers/ContainerProps'
import List, {DynamicListProps} from '../containers/List'
import Matrix, {DynamicMatrixProps} from '../containers/Matrix'
import Value, {DynamicValueProps, ValueProps} from '../containers/Value'
import Boolean, {DynamicBooleanProps} from '../primitives/Boolean'
import Datetime, {DynamicDatetimeProps} from '../primitives/Datetime'
import EnumRadio, {DynamicEnumProps} from '../primitives/EnumRadio'
import EnumSelect, {DynamicEnumSelectProps} from '../primitives/EnumSelect'
import FileReference, {
  DynamicFileReferenceProps,
} from '../primitives/FileReference'
import Id, {DynamicIdProps} from '../primitives/Id'
import JsonData, {DynamicJsonDataProps} from '../primitives/JsonData'
import Link, {DynamicLinkProps} from '../primitives/Link'
import Numeral, {DynamicNumeralProps} from '../primitives/Numeral'
import RelativeTime, {
  DynamicRelativeTimeProps,
} from '../primitives/RelativeTime'
import SectionReference, {
  DynamicSectionReferenceProps,
} from '../primitives/SectionReference'
import Text, {DynamicTextProps} from '../primitives/Text'

const primitiveComponents = {
  Text,
  Link,
  Numeral,
  Boolean,
  EnumRadio,
  EnumSelect,
  Datetime,
  RelativeTime,
  Id,
  JsonData,
  FileReference,
  SectionReference,
}

export type PrimitiveKey = keyof typeof primitiveComponents

const actionComponents = {
  CopyToClipboard,
  EditToggle,
  Help,
}

export type ActionKey = keyof typeof actionComponents

const containerComponents = {
  Value,
  List,
  Matrix,
}

export type ContainerKey = keyof typeof containerComponents

export type Actions = Partial<{
  CopyToClipboard: DynamicCopyToClipboardProps
  EditToggle: DynamicActionProps
  Help: DynamicHelpProps
}>

export type Primitives = Partial<{
  Text: DynamicTextProps & DynamicValueProps
  Numeral: DynamicNumeralProps & DynamicValueProps
  Boolean: DynamicBooleanProps & DynamicValueProps
  EnumRadio: DynamicEnumProps & DynamicValueProps
  EnumSelect: DynamicEnumSelectProps & DynamicValueProps
  Id: DynamicIdProps & DynamicValueProps
  Datetime: DynamicDatetimeProps & DynamicValueProps
  RelativeTime: DynamicRelativeTimeProps & DynamicValueProps
  Link: DynamicLinkProps & DynamicValueProps
  JsonData: DynamicJsonDataProps & DynamicValueProps
  FileReference: DynamicFileReferenceProps & DynamicValueProps
  SectionReference: DynamicSectionReferenceProps & DynamicValueProps
}>

export type Containers = Partial<{
  Value: DynamicValueProps
  List: DynamicListProps
  Matrix: DynamicMatrixProps
}>

export type ValueSpec = {
  component?: Containers | Primitives | PrimitiveKey | ContainerKey
} & DynamicContainerProps

export type CreateValueArgs<Value = unknown> = ValueSpec & {value?: Value}

function createElement<Value = unknown>(
  component:
    | Primitives
    | PrimitiveKey
    | Containers
    | ContainerKey
    | Actions
    | ActionKey
    | React.ReactNode,
  props?: DynamicContainerProps & {
    value?: Value
  },
): [React.ReactNode[], boolean] {
  // TODO: Is there a way to dynamically validate the props?
  let hasContainer = false
  if (React.isValidElement(component)) {
    return [[component], hasContainer]
  }
  if (typeof component === 'string') {
    component = {[component]: {}} as Primitives | Containers | Actions
  }
  component = component as Primitives | Containers | Actions

  const elements = Object.entries(component).map(
    ([name, {...componentProps}], index) => {
      const component =
        primitiveComponents[name as PrimitiveKey] ||
        actionComponents[name as ActionKey] ||
        containerComponents[name as ContainerKey]
      const {actions} = componentProps
      if (actions !== undefined) {
        componentProps.actions = Array.isArray(actions)
          ? actions.map((action) => createElement(action))
          : createElement(actions)
      }
      const {labelActions} = componentProps
      if (labelActions !== undefined) {
        componentProps.labelActions = Array.isArray(labelActions)
          ? labelActions.map((action) => createElement(action))
          : createElement(labelActions)
      }
      assert(component !== undefined, `Unknown component: ${name}`)
      const isContainer = !!containerComponents[name as ContainerKey]
      let finalProps
      if (isContainer) {
        const {
          emptyValue,
          valueComponent = 'Text',
          ...currentProps
        } = componentProps
        finalProps = {
          key: index,
          ...currentProps,
          ...props,
          ...(emptyValue !== undefined
            ? {createEmptyValue: () => emptyValue}
            : {}),
          renderValue: () => createElement(valueComponent),
        }
        hasContainer = true
      } else {
        finalProps = {
          key: index,
          ...componentProps,
        }
      }
      return React.createElement(
        component as React.ComponentType<typeof finalProps>,
        finalProps,
      )
    },
  )

  return [elements, hasContainer]
}

/**
 * A function that dynamically creates a value from a JSON specification.
 * A sub-set of primitive and container props are supported. The
 * subset is defined by the `Dynamic<ValueComponent>Props` types.
 */
export default function createValue<Value = unknown>({
  component = 'Text',
  ...props
}: CreateValueArgs<Value>): React.ReactNode[] | React.ReactNode {
  if (typeof component === 'string') {
    component = {[component]: {}} as Primitives | Containers
  }

  const [element, hasContainer] = createElement(component, props)

  if (hasContainer) {
    return element
  }

  return React.createElement(Value<Value>, props as ValueProps<Value>, element)
}
