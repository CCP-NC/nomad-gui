import {Skeleton} from '@mui/material'
import React from 'react'
import {JSX} from 'react/jsx-runtime'

import {EntryResponse, UploadResponse} from '../../models/responseModels'
import {assert} from '../../utils/utils'
import ProcessStatus, {ProcessStatusType} from '../ProcessStatus'
import Visibility from '../Visibility'
import {AbstractItem, LayoutItem} from '../layout/Layout'
import Field from '../values/Field/Field'
import List from '../values/List/List'
import {AbstractProperty} from './PropertyEditor'
import useSection, {usePropertyConditional} from './useSection'

export type CustomComponentComponent<
  Data = never,
  Value = never,
> = React.ComponentType<
  {
    value?: Value
    onChange?: (value: Value) => void
    data: Data
  } & JSX.IntrinsicAttributes
>

const customComponents: {[key: string]: CustomComponentComponent} = {
  ProcessStatus: ({
    data,
    ...props
  }: {data: UploadResponse | EntryResponse} & JSX.IntrinsicAttributes) => (
    <ProcessStatus
      status={data.process_status as ProcessStatusType}
      {...props}
    />
  ),
  Visibility: ({
    data,
    ...props
  }: {data: UploadResponse} & JSX.IntrinsicAttributes) => (
    <Visibility
      status={data.published || data.with_embargo ? 'everyone' : 'only you'}
      {...props}
    />
  ),
  UploadAuthors: ({
    data,
    ...props
  }: {data: UploadResponse} & JSX.IntrinsicAttributes) => {
    assert(data.main_author !== undefined, 'upload main_author is required')
    assert(data.coauthors !== undefined, 'upload coauthors are required')
    const authors = [data.main_author, ...data.coauthors]
    // TODO: It might be better to use a special comma separated list layout
    // instead of a custom component. Especially, if this should be editable
    // as some point.
    return (
      <Field
        label='authors'
        {...props}
        value={authors.map((author) => author.name).join(', ')}
      />
    )
  },
  EntryDatasets: ({
    value,
    ...props
  }: {value?: {dataset_name: string}[]} & JSX.IntrinsicAttributes) => {
    assert(value !== undefined, 'datasets are required')
    // TODO: It might be better to implement this with a special format
    // component instead of a custom component. Especially, if this should
    // editable at some point.
    const datasetNames = value.map((dataset) => dataset.dataset_name)
    return (
      <Field label='datasets' {...props} value={datasetNames}>
        <List />
      </Field>
    )
  },
}

export type CustomComponent = AbstractItem & {
  type: 'custom'
  props?: JSX.IntrinsicAttributes
  component: string
} & Partial<Pick<AbstractProperty, 'property'>>

export default function CustomComponentItem({layout}: {layout: LayoutItem}) {
  const {props, component, property} = layout as CustomComponent
  const {data, loading} = useSection()
  const {value} = usePropertyConditional(property)

  assert(
    component in customComponents,
    `Unknown custom component: ${component}`,
  )

  const customComponent = customComponents[
    component as keyof typeof customComponents
  ] as CustomComponentComponent<unknown, unknown>
  const element = React.createElement(customComponent, {
    value,
    data,
    ...(props || {}),
  })

  if (loading) {
    return <Skeleton width={'100%'}>{element}</Skeleton>
  }
  return element
}
