import {isPlainObject} from 'lodash-es'
import React from 'react'

import {
  EnumType,
  Pattern,
  Quantity,
  QuantityAnnotations,
  Section,
  Type,
  hdf5DataTypePackage,
  metainfoDataTypePackage,
  quantityMDef,
} from '../../../utils/metainfo'
import {JSONObject, JSONValue} from '../../../utils/types'
import {assert} from '../../../utils/utils'
import {DynamicActionProps} from '../actions/Action'
import CopyToClipboardAction, {
  DynamicCopyToClipboardActionProps,
} from '../actions/CopyToClipboardAction'
import EditToggle from '../actions/EditToggle'
import Help, {DynamicHelpProps} from '../actions/Help'
import ContainerProps from '../containers/ContainerProps'
import List, {DynamicListProps} from '../containers/List'
import Matrix, {DynamicMatrixProps} from '../containers/Matrix'
import Value, {DynamicValueProps} from '../containers/Value'
import ActionButton, {
  DynamicActionButtonProps,
} from '../primitives/ActionButton'
import Author, {AuthorProps} from '../primitives/Author'
import Autocomplete, {AutocompleteProps} from '../primitives/Autocomplete'
import Boolean, {DynamicBooleanProps} from '../primitives/Boolean'
import Datetime, {DynamicDatetimeProps} from '../primitives/Datetime'
import EnumRadio, {DynamicEnumProps} from '../primitives/EnumRadio'
import EnumSelect, {DynamicEnumSelectProps} from '../primitives/EnumSelect'
import FileReference, {
  DynamicFileReferenceProps,
} from '../primitives/FileReference'
import HDF5Reference, {
  DynamicHDF5ReferenceProps,
} from '../primitives/HDF5Reference'
import Id, {DynamicIdProps} from '../primitives/Id'
import JsonData, {DynamicJsonDataProps} from '../primitives/JsonData'
import Link, {DynamicLinkProps} from '../primitives/Link'
import Numeral, {DynamicNumeralProps} from '../primitives/Numeral'
import QuantityReference, {
  DynamicQuantityReferenceProps,
} from '../primitives/QuantityReference'
import QueryEditQuantity from '../primitives/QueryEditQuantity'
import {getCreateDefinition} from '../primitives/Reference.utils'
import RelativeTime, {
  DynamicRelativeTimeProps,
} from '../primitives/RelativeTime'
import type {DynamicRichTextProps} from '../primitives/RichText'
import SectionReference, {
  DynamicSectionReferenceProps,
} from '../primitives/SectionReference'
import Slider, {DynamicSliderProps} from '../primitives/Slider'
import Text, {DynamicTextProps} from '../primitives/Text'

const LazyRichText = React.lazy(() => import('../primitives/RichText'))

function RichTextWithSuspense(
  props: React.ComponentProps<typeof LazyRichText>,
) {
  return React.createElement(
    React.Suspense,
    {fallback: null},
    React.createElement(LazyRichText, props),
  )
}

export type ELNComponent =
  | 'ActionEditQuantity'
  | 'ReferenceEditQuantity'
  | 'StringEditQuantity'
  | 'URLEditQuantity'
  | 'EnumEditQuantity'
  | 'RadioEnumEditQuantity'
  | 'SliderEditQuantity'
  | 'FileEditQuantity'
  | 'BoolEditQuantity'
  | 'NumberEditQuantity'
  | 'DateTimeEditQuantity'
  | 'DateEditQuantity'
  | 'TimeEditQuantity'
  | 'RichTextEditQuantity'
  | 'AuthorEditQuantity'
  | 'AutocompleteEditQuantity'
  | 'QueryEditQuantity'

export type ValidateFunction<Value> = Required<
  ContainerProps<Value>
>['validate']

export function getElnProperty<T>(
  annotations: QuantityAnnotations | undefined,
  property: string,
): T | undefined {
  if (!annotations || typeof annotations !== 'object') return undefined

  // There can be multiple ELN annotations, we only consider the first one. TODO: Are
  // there cases where multiple annotations need to be considered?
  const eln = annotations.eln?.[0]

  if (!eln || typeof eln !== 'object' || Array.isArray(eln)) return undefined

  if (property in eln) {
    return eln[property as keyof typeof eln] as T | undefined
  }

  const props = eln.props
  if (
    props &&
    typeof props === 'object' &&
    !Array.isArray(props) &&
    property in props
  ) {
    return props[property as keyof typeof props] as T | undefined
  }

  return undefined
}

export function isQuantityRequired(quantity?: Quantity): boolean {
  return getQuantityTags(quantity).includes('required')
}

export function getQuantityTags(
  quantity?: Quantity,
): Array<'required' | 'recommended'> {
  if (!quantity) return []

  const tags: Array<'required' | 'recommended'> = []
  for (const tag of ['required', 'recommended'] as const) {
    if (
      quantity[tag] === true ||
      quantity.more?.[tag] === true ||
      getElnProperty<boolean>(quantity.m_annotations, tag) === true
    ) {
      tags.push(tag)
    }
  }
  return tags
}

function getElnComponentProps(
  annotations?: QuantityAnnotations,
): Record<string, unknown> {
  const eln = annotations?.eln?.[0]
  if (!eln || typeof eln !== 'object' || Array.isArray(eln)) {
    return {}
  }

  const {component: _component, props, ...rest} = eln
  const resolvedProps =
    props && typeof props === 'object' && !Array.isArray(props) ? props : {}

  return {
    ...rest,
    ...resolvedProps,
  }
}

/**
 * Returns the unit to display the value in.
 * @param definition
 */
export function getDisplayUnit(definition: Quantity): string | undefined {
  const unit = definition.unit
  const defaultDisplayUnit = getElnProperty<string>(
    definition.m_annotations,
    'defaultDisplayUnit',
  )
  const displayUnit = definition.m_annotations?.display?.[0]?.unit as
    | string
    | undefined
  return displayUnit || defaultDisplayUnit || unit || undefined
}

export function identityValidator<Value>(): ValidateFunction<Value> {
  return (value) => ({value})
}

export function createEnumValidate<Value>(
  quantity?: Quantity,
): ValidateFunction<Value> {
  const suggestions = getElnProperty<string[]>(
    quantity?.m_annotations,
    'suggestions',
  )
  if (!suggestions) return (value) => ({value, values: undefined}) // Ensure values exist in return type

  return (value) => {
    if (!Array.isArray(suggestions)) {
      return {
        error: "Invalid configuration: 'suggestions' must be an array",
        values: undefined,
      }
    }
    if (quantity?.type?.type_kind === 'enum') {
      if (!suggestions.includes(value as string)) {
        return {
          error: `Invalid value. Allowed values: ${suggestions.join(', ')}`,
          values: suggestions,
        }
      }
    }
    return {value, values: suggestions}
  }
}

export function createStringValidate<Value>(
  quantity?: Quantity,
): ValidateFunction<Value> {
  const pattern = getElnProperty<Pattern>(quantity?.m_annotations, 'pattern')

  return (value: Value) => {
    const strValue = String(value)

    if (pattern) {
      const regex = new RegExp(pattern.regex, pattern.flags)
      if (!regex.test(strValue)) {
        return {
          error:
            pattern.message || `Value must match pattern: ${pattern.regex}`,
        }
      }
    }

    return {value: strValue as Value}
  }
}

export function createNumberValidate<Value>(
  quantity?: Quantity,
): ValidateFunction<Value> {
  const minValue = getElnProperty<number>(quantity?.m_annotations, 'minValue')
  const maxValue = getElnProperty<number>(quantity?.m_annotations, 'maxValue')
  const unit = quantity?.unit
  const type = quantity?.type

  const isInteger = type?.type_data === 'int'

  return (value: Value) => {
    if (value === null || value === undefined) {
      return {value: undefined as Value}
    }

    const numValue = Number(value)

    if (isNaN(numValue)) return {error: 'Value must be a number'}

    if (isInteger && !Number.isInteger(numValue)) {
      return {error: 'Value must be an integer'}
    }

    if (minValue !== undefined && numValue < minValue) {
      return unit
        ? {error: `Value must be at least ${minValue} ${unit}`}
        : {error: `Value must be at least ${minValue}`}
    }

    if (maxValue !== undefined && numValue > maxValue) {
      return unit
        ? {error: `Value must be at most ${maxValue} ${unit}`}
        : {error: `Value must be at most ${maxValue}`}
    }

    return {value: numValue as Value}
  }
}

export function createBooleanValidate<Value>(
  quantity?: Quantity,
): ValidateFunction<Value> {
  const labels = getElnProperty<Record<string, string>>(
    quantity?.m_annotations,
    'boolean_labels',
  )
  if (!labels) return identityValidator<Value>()

  const allowedValues = Object.keys(labels)
  const values = Object.values(labels)

  return (value: Value) => {
    let strValue: string
    if (value === undefined) {
      strValue = 'undefined'
    } else if (typeof value === 'boolean') {
      strValue = value ? 'true' : 'false'
    } else {
      return {error: 'Invalid type, expected boolean or undefined'}
    }
    if (!allowedValues.includes(strValue)) {
      return {
        error: `Invalid value. Allowed values: ${allowedValues.join(', ')}`,
        values,
      }
    }
    return {value, values}
  }
}

function getDynamicEnumMapping(
  type?: Quantity['type'],
  props?: Record<string, unknown>,
): Primitives | undefined {
  if (type && type.type_kind === 'enum') {
    return type.type_data.length <= 8
      ? {
          EnumRadio: {
            row: type.type_data.length <= 3,
            values: type.type_data,
            ...props,
          },
        }
      : {
          EnumSelect: {
            values: type.type_data,
            ...props,
          },
        }
  }
  return undefined
}

const elnComponentMapping: Record<
  ELNComponent,
  (
    type?: Quantity['type'],
    props?: Record<string, unknown>,
  ) => Primitives | PrimitiveKey
> = {
  ActionEditQuantity: (type, props) => ({
    ActionButton: {
      buttonLabel: props?.label as string,
      helpDescription: props?.description as string,
    },
  }),
  ReferenceEditQuantity: (type) => {
    if (type?.type_kind === 'reference') {
      const rawReferencedDefinition = (
        type as unknown as {
          _referencedDefinition?: {
            m_def?: string
            _section?: Section
          } & Section
          type_data: Section
        }
      )._referencedDefinition
      const resolvedReferencedDefinition =
        rawReferencedDefinition?.m_def === quantityMDef
          ? rawReferencedDefinition?._section
          : rawReferencedDefinition
      const referencedDefinition =
        resolvedReferencedDefinition || type.type_data
      return {
        SectionReference: {
          sectionDefinition: getCreateDefinition(referencedDefinition),
          referencedDefinition,
        },
      }
    }
    if (type?.type_kind === 'quantity_reference') {
      return {
        QuantityReference: {
          quantityDefinition: type.type_data,
        },
      }
    }
    return 'Text'
  },
  StringEditQuantity: () => 'Text',
  URLEditQuantity: () => 'Text',
  FileEditQuantity: () => 'FileReference',
  RichTextEditQuantity: () => 'RichText',
  EnumEditQuantity: (type, props) => {
    const enumMapping = getDynamicEnumMapping(type, props)
    if (enumMapping) {
      return enumMapping
    }
    const suggestions = props?.suggestions as string[] | undefined
    if (suggestions && Array.isArray(suggestions)) {
      return {
        Autocomplete: {
          values: suggestions,
          allowCustom: true,
          ...props,
        },
      }
    }
    return 'Text'
  },
  RadioEnumEditQuantity: (type, props) => ({
    EnumRadio: {
      row: (type as EnumType)?.type_data.length <= 3,
      values: type?.type_data as string[],
      ...props,
    },
  }),
  SliderEditQuantity: (_type, props) => {
    const {minValue, maxValue, ...rest} = props ?? {}
    return {
      Slider: {
        min: Number(minValue ?? 0),
        max: Number(maxValue ?? 100),
        ...rest,
      },
    }
  },
  BoolEditQuantity: (_, props) => {
    if (props?.variant === 'checkbox') {
      return {Boolean: {variant: 'checkbox'}}
    }
    return 'Boolean'
  },
  NumberEditQuantity: () => 'Numeral',
  DateTimeEditQuantity: (_, props) => ({
    Datetime: {variant: 'datetime', ...props},
  }),
  DateEditQuantity: (_, props) => ({Datetime: {variant: 'datetime', ...props}}),
  TimeEditQuantity: (_, props) => ({Datetime: {variant: 'datetime', ...props}}),
  AuthorEditQuantity: (type, props) => {
    const asReference = type?.type_kind === 'reference'
    return {
      Author: {
        layout: type?.type_kind === 'Author' ? 'Author' : 'User',
        ...(asReference ? {asReference: true} : {}),
        ...props,
      },
    }
  },
  AutocompleteEditQuantity: (type, props) => ({
    Autocomplete: {
      values: (type?.type_kind === 'enum' ? type.type_data : []) as string[],
      ...props,
    },
  }),
  QueryEditQuantity: (_type, props) => ({
    QueryEditQuantity: {
      storeInArchive: props?.storeInArchive as boolean | undefined,
      maxData: props?.maxData as number | undefined,
    },
  }),
}

const pythonPrimitiveMapping: Record<string, PrimitiveKey> = {
  str: 'Text',
  int: 'Numeral',
  float: 'Numeral',
  bool: 'Boolean',
}

function getPrimitiveOrPrimitiveKey(
  type: Quantity['type'],
  annotations: Quantity['m_annotations'],
): Primitives | PrimitiveKey {
  const eln = annotations?.eln?.[0]
  const annotationCompSpec =
    typeof eln === 'object' && eln !== null && 'component' in eln
      ? (eln.component as ELNComponent)
      : undefined
  const props = getElnComponentProps(annotations)
  // Prioritizing user specified component types to that of the api response
  if (annotationCompSpec && elnComponentMapping[annotationCompSpec]) {
    return elnComponentMapping[annotationCompSpec](type, props)
  }
  if (annotationCompSpec) {
    // eslint-disable-next-line no-console
    console.warn(`Unsupported ELN component annotation: ${annotationCompSpec}`)
    return {
      Text: {
        editable: false,
      },
      // dummy to satisfy fallback; normalized in getContainer below
    } as Primitives
  }

  if (type.type_kind === 'python') {
    if (pythonPrimitiveMapping?.[type.type_data]) {
      return pythonPrimitiveMapping[type.type_data]
    }
    throw new Error(`Unknown quantity python type ${type.type_data}`)
  }
  if (type.type_kind === 'numpy') {
    return 'Numeral'
  }
  if (type.type_kind === 'custom') {
    if (type.type_data === `${metainfoDataTypePackage}.Datetime`) {
      return {
        Datetime: {
          variant: 'datetime',
        },
      }
    }
    if (type.type_data === `${metainfoDataTypePackage}.URL`) {
      return 'Link'
    }
    if (type.type_data === `${metainfoDataTypePackage}.File`) {
      return 'FileReference'
    }
    if (
      type.type_data === `${hdf5DataTypePackage}.HDF5Reference` ||
      type.type_data === `${hdf5DataTypePackage}.HDF5Dataset`
    ) {
      return 'HDF5Reference'
    }
    if (type.type_data === `${metainfoDataTypePackage}.Capitalized`) {
      // TODO
      return 'Text'
    }
    if (type.type_data === `${metainfoDataTypePackage}.Bytes`) {
      // TODO
      return 'Text'
    }
    if (type.type_data === `${metainfoDataTypePackage}.JSON`) {
      return 'JsonData'
    }
    if (type.type_data === `${metainfoDataTypePackage}.Unit`) {
      // TODO
      return 'Text'
    }
    if (type.type_data === `${metainfoDataTypePackage}.Dimension`) {
      // TODO
      return 'Text'
    }
    // Generic fallback: a custom type that carries an underlying primitive dtype
    // (e.g. the nomad-simulations bounded numeric types serialize `type_dtype`)
    // renders by that dtype, so the GUI needs no per-type entry.
    if (type.type_dtype) {
      if (pythonPrimitiveMapping[type.type_dtype]) {
        return pythonPrimitiveMapping[type.type_dtype]
      }
      if (/^(u?int|float|complex)\d*$/.test(type.type_dtype)) {
        return 'Numeral'
      }
      throw new Error(`Unknown quantity custom type_dtype ${type.type_dtype}`)
    }
    throw new Error(`Unknown quantity custom type ${type.type_data}`)
  }
  if (type.type_kind === 'enum') {
    return getDynamicEnumMapping(type)!
  }
  if (type.type_kind === 'reference') {
    return {
      SectionReference: {
        sectionDefinition: type.type_data.m_def,
        referencedDefinition: type.type_data,
      },
    }
  }
  if (type.type_kind === 'quantity_reference') {
    return {
      QuantityReference: {
        quantityDefinition: type.type_data,
      },
    }
  }
  if (type.type_kind === 'Author') {
    return 'Author'
  }
  if (type.type_kind === 'User') {
    return {
      Author: {
        layout: 'User',
      },
    }
  }

  throw new Error(`Unknown quantity type kind ${(type as Type).type_kind}`)
}

function getPrimitive(
  type: Quantity['type'],
  annotations: Quantity['m_annotations'],
): Primitives {
  const primitive = getPrimitiveOrPrimitiveKey(type, annotations)
  if (typeof primitive === 'string') {
    return {
      [primitive]: {},
    }
  }
  return primitive
}

function getContainer(quantity: Quantity): Containers {
  const {type, shape = []} = quantity
  const annotations = quantity.m_annotations ?? undefined
  const componentAnnotation = getElnProperty<ELNComponent>(
    quantity.m_annotations,
    'component',
  )
  const unsupportedAnnotation =
    componentAnnotation && !elnComponentMapping[componentAnnotation]
  const primitive = getPrimitive(type, annotations)

  const isNumpy = type.type_kind === 'numpy'
  const forceMatrix = (isNumpy && shape.length >= 1) || shape.length >= 2
  const unitProps = {
    unit: quantity?.unit,
    displayUnit: getDisplayUnit(quantity),
  }

  // Displayed values copy themselves on click. The JSON viewer is interactive
  // and cannot be clicked to copy, it keeps an explicit copy action.
  Object.assign(
    primitive[Object.keys(primitive)[0] as PrimitiveKey] as object,
    primitive.JsonData ? {actions: {CopyToClipboard: {}}} : {copyable: true},
  )
  // Groups of values get an action to copy all values at once.
  const groupActions = (container: string): Actions => ({
    CopyToClipboard: {title: `Copy ${container} as JSON`},
  })

  if (forceMatrix) {
    if (primitive.Numeral) {
      primitive.Numeral['options'] = {
        notation: 'scientific',
      }
    }
    return {
      Matrix: {
        valueComponent: primitive,
        containerActions: groupActions('matrix'),
        ...unitProps,
      },
    }
  }

  if (shape.length >= 1) {
    return {
      List: {
        valueComponent: primitive,
        containerActions: groupActions('list'),
        direction: 'vertical',
        ...(unsupportedAnnotation
          ? {
              error: true,
              helperText: `Unsupported ELN component: ${componentAnnotation}`,
              placeholder: `Unsupported ELN component: ${componentAnnotation}`,
            }
          : {}),
        ...unitProps,
      },
    }
  }
  return {
    Value: {
      valueComponent: primitive,
      ...(unsupportedAnnotation
        ? {
            error: true,
            helperText: `Unsupported ELN component: ${componentAnnotation}`,
            placeholder: `Unsupported ELN component: ${componentAnnotation}`,
          }
        : {}),
      ...unitProps,
    },
  }
}

export function createDynamicComponentSpec(quantity: Quantity): {
  component: Containers
  validate: ValidateFunction<unknown>
  props?: object
} {
  const component = getContainer(quantity)
  const componentAnnotations = getElnProperty<ELNComponent>(
    quantity.m_annotations,
    'component',
  )
  const props = getElnProperty<object>(quantity.m_annotations, 'props')
  const validate = componentAnnotations
    ? getValidate(componentAnnotations, quantity)
    : identityValidator()
  return {component, validate, props}
}

/**
 * Returns a validation function based on the specified component type.
 *
 * @param component - The type of the component for which the validation function is needed.
 * @param annotations - Optional annotations that may contain additional validation rules.
 * @returns A validation function that validates the value based on the component type and annotations.
 */
export function getValidate<Value>(
  component: ELNComponent,
  quantity?: Quantity,
): ValidateFunction<Value> {
  switch (component) {
    case 'StringEditQuantity':
      return createStringValidate(quantity)
    case 'EnumEditQuantity':
    case 'RadioEnumEditQuantity':
      return createEnumValidate(quantity)
    case 'NumberEditQuantity':
      return createNumberValidate(quantity)
    case 'BoolEditQuantity':
      return createBooleanValidate(quantity)
    default:
      return identityValidator()
  }
}

const primitiveComponents = {
  ActionButton,
  Text,
  RichText: RichTextWithSuspense,
  Link,
  Numeral,
  Boolean,
  EnumRadio,
  EnumSelect,
  Slider,
  Datetime,
  RelativeTime,
  Id,
  JsonData,
  FileReference,
  HDF5Reference,
  SectionReference,
  QuantityReference,
  Author,
  Autocomplete,
  QueryEditQuantity,
}

export type PrimitiveKey = keyof typeof primitiveComponents

const actionComponents = {
  CopyToClipboard: CopyToClipboardAction,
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
  CopyToClipboard: DynamicCopyToClipboardActionProps
  EditToggle: DynamicActionProps
  Help: DynamicHelpProps
}>

export type Primitives = Partial<{
  ActionButton: DynamicActionButtonProps & DynamicValueProps
  Text: DynamicTextProps & DynamicValueProps
  Numeral: DynamicNumeralProps & DynamicValueProps
  Boolean: DynamicBooleanProps & DynamicValueProps
  EnumRadio: DynamicEnumProps & DynamicValueProps
  EnumSelect: DynamicEnumSelectProps & DynamicValueProps
  Slider: DynamicSliderProps & DynamicValueProps
  RichText: DynamicRichTextProps & DynamicValueProps
  Id: DynamicIdProps & DynamicValueProps
  Datetime: DynamicDatetimeProps & DynamicValueProps
  RelativeTime: DynamicRelativeTimeProps & DynamicValueProps
  Link: DynamicLinkProps & DynamicValueProps
  JsonData: DynamicJsonDataProps & DynamicValueProps
  FileReference: DynamicFileReferenceProps & DynamicValueProps
  HDF5Reference: DynamicHDF5ReferenceProps & DynamicValueProps
  SectionReference: DynamicSectionReferenceProps & DynamicValueProps
  QuantityReference: DynamicQuantityReferenceProps & DynamicValueProps
  Author: AuthorProps & DynamicValueProps
  Autocomplete: AutocompleteProps & DynamicValueProps
  QueryEditQuantity: {
    storeInArchive?: boolean
    maxData?: number
  } & DynamicValueProps
}>

export type Containers = Partial<{
  Value: DynamicValueProps
  List: DynamicListProps
  Matrix: DynamicMatrixProps
}>

export type DynamicComponentSpec =
  | Containers
  | ContainerKey
  | Primitives
  | PrimitiveKey

function mergeActions(
  first: React.ReactNode | React.ReactNode[] | undefined,
  second: React.ReactNode | React.ReactNode[] | undefined,
) {
  if (first && second) {
    return React.createElement(React.Fragment, null, first, second)
  }
  return first || second
}

export function createElement<Value = unknown>(
  component: Primitives | Containers | Actions | React.ReactNode,
  props: ContainerProps<Value> = {},
  isParent: boolean = false,
): React.ReactNode {
  if (React.isValidElement(component)) {
    return component
  }
  component = component as Primitives | Containers | Actions

  const elements = Object.entries(component).map(
    ([name, {...componentProps}], index) => {
      const component =
        primitiveComponents[name as PrimitiveKey] ||
        actionComponents[name as ActionKey] ||
        containerComponents[name as ContainerKey]
      const {actions, labelActions, containerActions} = componentProps

      if (actions !== undefined) {
        componentProps.actions = createElement(actions)
      }

      if (labelActions !== undefined) {
        componentProps.labelActions = createElement(labelActions)
      }

      if (containerActions !== undefined) {
        componentProps.containerActions = createElement(containerActions)
      }

      const isContainer = !!containerComponents[name as ContainerKey]
      let finalProps
      if (isContainer) {
        const {
          emptyValue,
          valueComponent = {
            Text: {},
          },
          ...currentProps
        } = componentProps
        finalProps = {
          key: index,
          ...currentProps,
          ...props,
          // Actions from the spec (e.g. copying all values of a list) are
          // combined with those given by the caller (e.g. tags or a link to
          // the schema) instead of being overridden by them.
          labelActions: mergeActions(
            props.labelActions,
            currentProps.labelActions,
          ),
          containerActions: mergeActions(
            currentProps.containerActions,
            props.containerActions,
          ),
          ...(emptyValue !== undefined
            ? {createEmptyValue: () => emptyValue}
            : {}),
          renderValue: () => createElement(valueComponent),
        }
      } else {
        finalProps = {
          key: index,
          ...(isParent ? props : {}),
          ...componentProps,
        }
      }

      return React.createElement(
        component as React.ComponentType<typeof finalProps>,
        finalProps,
      )
    },
  )

  return elements
}

/**
 * Normalizes a dynamic component spec. More specifically this replaces
 * `string` and `string[]` short hand notation for the `componentSpec` itself
 * and children keys `valueComponent`, `labelActions`, and `actions`.
 *
 */
export function normalizeComponentSpec(
  componentSpec: DynamicComponentSpec,
): Containers {
  function normalizeActionsComponentSpec(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    componentSpec: any,
  ): Actions | undefined {
    if (typeof componentSpec === 'string') {
      assert(
        actionComponents[componentSpec as keyof Actions] !== undefined,
        `Unknown component: ${componentSpec}`,
      )
      return {
        [componentSpec]: {},
      }
    }

    if (Array.isArray(componentSpec)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return componentSpec.reduce<any>((actions, actionKey) => {
        assert(typeof actionKey === 'string', 'Action must be a string.')
        assert(
          actionComponents[actionKey as keyof Actions],
          `Unknown component: ${actionKey}`,
        )
        actions[actionKey as ActionKey] = {}
        return actions
      }, {})
    }

    // Usually we only support dynamic components here. This is an exception
    // for some build-in components using react elements as actions so that
    // we do not have to wrap exotic components into dynamic components.
    if (React.isValidElement(componentSpec)) {
      return componentSpec as Actions
    }

    assert(
      isPlainObject(componentSpec),
      'JSON component must be string or an object.',
    )
    Object.keys(componentSpec).forEach((componentKey) => {
      assert(
        actionComponents[componentKey as keyof Actions] !== undefined,
        `Unknown component: ${componentKey}`,
      )
      assert(
        isPlainObject(componentSpec[componentKey]),
        'Component must be an object.',
      )
    })
    return componentSpec as Actions
  }

  function normalizePrimitiveComponentSpec(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    componentSpec: any,
  ): Primitives {
    assert(componentSpec !== undefined, 'A value component must be specified.')
    if (typeof componentSpec === 'string') {
      assert(
        primitiveComponents[componentSpec as keyof Primitives] !== undefined,
        `Unknown component: ${componentSpec}`,
      )
      return {
        [componentSpec]: {},
      }
    }

    assert(
      isPlainObject(componentSpec),
      'JSON component must be string or an object.',
    )
    assert(
      Object.keys(componentSpec).length === 1,
      'JSON component must have exactly one key.',
    )
    const componentKey = Object.keys(componentSpec)[0] as keyof Primitives

    assert(
      primitiveComponents[componentKey] !== undefined,
      `Unknown component: ${componentKey}`,
    )
    assert(
      isPlainObject(componentSpec[componentKey]),
      'Component must be an object.',
    )
    const componentValue = componentSpec[componentKey]

    const component = {...componentValue} as Primitives[keyof Primitives]
    assert(component, 'Typescript assertion')
    if (componentValue.actions) {
      component.actions = normalizeActionsComponentSpec(componentValue.actions)
    }
    if (componentValue.labelActions) {
      component.labelActions = normalizeActionsComponentSpec(
        componentValue.labelActions,
      )
    }

    return {
      [componentKey]: component,
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function normalizeContainerComponentSpec(componentSpec: any): Containers {
    if (typeof componentSpec === 'string') {
      const isPrimitive =
        primitiveComponents[componentSpec as PrimitiveKey] !== undefined
      if (isPrimitive) {
        return {
          Value: {
            valueComponent: normalizePrimitiveComponentSpec(componentSpec),
          },
        }
      }

      assert(
        containerComponents[componentSpec as keyof Containers] !== undefined,
        `Unknown component: ${componentSpec}`,
      )
      return {
        Value: {
          valueComponent: {[componentSpec]: {}},
        },
      }
    }
    assert(
      isPlainObject(componentSpec),
      'JSON component must be string or an object.',
    )
    componentSpec = componentSpec as Record<string, JSONValue>

    assert(
      Object.keys(componentSpec as object).length === 1,
      'JSON component must have exactly one key.',
    )
    const componentKey = Object.keys(componentSpec)[0] as
      | ContainerKey
      | PrimitiveKey

    const isPrimitive =
      primitiveComponents[componentKey as PrimitiveKey] !== undefined
    if (isPrimitive) {
      return {
        Value: {
          valueComponent: normalizePrimitiveComponentSpec(componentSpec),
        },
      }
    }

    assert(
      containerComponents[componentKey as ContainerKey] !== undefined,
      `Unknown component: ${componentKey}`,
    )
    assert(
      isPlainObject(componentSpec[componentKey]),
      'Component must be an object.',
    )
    const componentValue = componentSpec[componentKey] as JSONObject

    const component = {...componentValue} as Containers[keyof Containers]
    assert(component, 'Typescript assertion')
    component.valueComponent = normalizePrimitiveComponentSpec(
      componentValue.valueComponent,
    )
    if (componentValue.containerActions) {
      component.containerActions = normalizeActionsComponentSpec(
        componentValue.containerActions,
      )
    }
    if (componentValue.labelActions) {
      component.labelActions = normalizeActionsComponentSpec(
        componentValue.labelActions,
      )
    }
    if (componentValue.actions) {
      component.actions = normalizeActionsComponentSpec(componentValue.actions)
    }

    return {
      [componentKey]: component,
    }
  }

  return normalizeContainerComponentSpec(componentSpec)
}

/**
 * Overwrites the first key of the target with the first key of the source.
 * If they match the props are merged giving the source priority.
 */
function mergeFirstKey(
  target: JSONObject,
  source: JSONObject,
  additional?: (target: JSONObject, source: JSONObject) => JSONObject,
) {
  const sourceKey = Object.keys(source)[0]
  const targetKey = Object.keys(target)[0]
  const sourceComponent = source[sourceKey] as JSONObject
  const targetComponent = target[targetKey] as JSONObject

  if (targetKey !== sourceKey) {
    return {
      [sourceKey]: {
        ...sourceComponent,
        ...(targetComponent.actions &&
          !Object.keys(sourceComponent).includes('actions') && {
            actions: targetComponent.actions,
          }),
        ...(additional?.(targetComponent, sourceComponent) ?? {}),
      },
    }
  } else {
    return {
      [targetKey]: {
        ...targetComponent,
        ...sourceComponent,
        ...(additional?.(targetComponent, sourceComponent) ?? {}),
      },
    }
  }
}

function mergePrimitiveComponentSpecs(
  component: Primitives,
  defaultComponent: Primitives,
) {
  // We prioritize the component to allow users to overwrite the default
  // primitive.
  return mergeFirstKey(defaultComponent as JSONObject, component as JSONObject)
}

/**
 * Merges the given `defaultComponent` spec with the `component` spec.
 * This will be used to take a user provided component spec fill it with
 * information from default generated component specs to reduce the need
 * for versbose component specs.
 */
export function mergeComponentSpecs(
  component: Containers,
  defaultComponent: Containers | undefined,
): Containers {
  if (!defaultComponent) {
    return component
  }
  // If they do not match, we assume that the user did not specify a container
  // and use the additional container.
  // TODO what if the user wants to override a List with a Matix?! Ideally we
  // would know what happened during normalization.
  return mergeFirstKey(
    component as JSONObject,
    defaultComponent as JSONObject,
    (target, source) =>
      ({
        valueComponent: mergePrimitiveComponentSpecs(
          target.valueComponent as Primitives,
          source.valueComponent as Primitives,
        ),
      }) as unknown as JSONObject,
  )
}
