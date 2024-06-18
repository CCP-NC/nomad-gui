import React from 'react'

import {assert} from '../../../utils/utils'
import ContainerProps, {
  DynamicContainerProps,
} from '../containers/ContainerProps'
import List, {DynamicListProps} from '../containers/List'
import Matrix, {DynamicMatrixProps} from '../containers/Matrix'
import Value, {DynamicValueProps, ValueProps} from '../containers/Value'
import Datetime, {DynamicDatetimeProps} from '../primitives/Datetime'
import Id, {DynamicIdProps} from '../primitives/Id'
import Link, {DynamicLinkProps} from '../primitives/Link'
import Numeral, {DynamicNumeralProps} from '../primitives/Numeral'
import Text, {DynamicTextProps} from '../primitives/Text'
import CopyToClipboard, {DynamicCopyToClipboardProps} from './CopyToClipboard'
import Unit from './Unit'

type DynamicComponent<Name extends string, Props> = {
  [key in Name]?: Props
}

const primitiveComponents = {
  Text,
  Link,
  Numeral,
  Datetime,
  Id,
}

type PrimitiveKey = keyof typeof primitiveComponents

const actionComponents = {
  CopyToClipboard,
  Unit,
}

type ActionKey = keyof typeof actionComponents

const containerComponents = {
  Value,
  List,
  Matrix,
}

type ContainerKey = keyof typeof containerComponents

type DynamicPrimitiveComponent<
  Name extends PrimitiveKey,
  Props,
> = DynamicComponent<Name, Props>
type PrimitiveComponent = DynamicPrimitiveComponent<'Text', DynamicTextProps> &
  DynamicPrimitiveComponent<'Link', DynamicLinkProps> &
  DynamicPrimitiveComponent<'Numeral', DynamicNumeralProps> &
  DynamicPrimitiveComponent<'Datetime', DynamicDatetimeProps> &
  DynamicPrimitiveComponent<'Id', DynamicIdProps>

type DynamicActionComponent<Name extends ActionKey, Props> = DynamicComponent<
  Name,
  Props
>
type ActionComponent = DynamicActionComponent<
  'CopyToClipboard',
  DynamicCopyToClipboardProps
>

type WithValue<Props> = Props & {
  valueComponent?: (PrimitiveComponent & ActionComponent) | PrimitiveKey
}
type DynamicContainerComponent<
  Name extends ContainerKey,
  Props,
> = DynamicComponent<Name, Props>
type ContainerComponent = DynamicContainerComponent<
  'Value',
  WithValue<DynamicValueProps>
> &
  DynamicContainerComponent<
    'List',
    WithValue<DynamicListProps> & {emptyValue?: unknown}
  > &
  DynamicContainerComponent<'Matrix', WithValue<DynamicMatrixProps>>

function createElement<Value = unknown>(
  component:
    | (PrimitiveComponent & ActionComponent)
    | ContainerComponent
    | PrimitiveKey
    | ContainerKey,
  containerProps?: ContainerProps<Value>,
): [React.ReactNode[], boolean] {
  // TODO: Is there a way to dynamically validate the props?
  let hasContainer = false
  if (typeof component === 'string') {
    component = {[component]: {}}
  }
  const elements = Object.entries(component).map(
    ([name, componentProps], index) => {
      const component =
        primitiveComponents[name as PrimitiveKey] ||
        actionComponents[name as ActionKey] ||
        containerComponents[name as ContainerKey]
      assert(component !== undefined, `Unknown component: ${name}`)
      const isContainer = !!containerComponents[name as ContainerKey]
      let props
      if (isContainer) {
        const {
          emptyValue,
          valueComponent = 'Text',
          ...currentProps
        } = componentProps as WithValue<DynamicContainerProps> & {
          emptyValue?: unknown
        }
        props = {
          key: index,
          ...currentProps,
          ...containerProps,
          ...(emptyValue !== undefined
            ? {createEmptyValue: () => emptyValue}
            : {}),
          renderValue: () => createElement(valueComponent),
        }
        hasContainer = true
      } else {
        props = {
          key: index,
          ...componentProps,
        }
      }
      return React.createElement(
        component as React.ComponentType<typeof props>,
        props,
      )
    },
  )

  return [elements, hasContainer]
}

export type CreateValueArgs<Value = unknown> = {
  component?:
    | ContainerComponent
    | (PrimitiveComponent & ActionComponent)
    | ContainerKey
    | PrimitiveKey
  props: ContainerProps<Value>
}

/**
 * A function that dynamically creates a value from a JSON specification.
 * A sub-set of primitive and container props are supported. The
 * subset is defined by the `Dynamic<ValueComponent>Props` types.
 */
export default function createValue<Value = unknown>({
  component = 'Text',
  props,
}: CreateValueArgs<Value>): React.ReactNode[] | React.ReactNode {
  if (typeof component === 'string') {
    component = {[component]: {}}
  }

  const [element, hasContainer] = createElement(component, props)

  if (hasContainer) {
    return element
  }

  return React.createElement(Value<Value>, props as ValueProps<Value>, element)
}
