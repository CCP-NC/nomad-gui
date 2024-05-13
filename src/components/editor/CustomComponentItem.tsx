import {Skeleton} from '@mui/material'
import React from 'react'
import {JSX} from 'react/jsx-runtime'

import {EntryResponse, UploadResponse} from '../../models/responseModels'
import {assert} from '../../utils/utils'
import ProcessStatus, {ProcessStatusType} from '../ProcessStatus'
import Visibility from '../Visibility'
import {AbstractItem, LayoutItem} from '../layout/Layout'
import useSection from './useSection'

const customComponents = {
  ProcessStatus: ({
    data,
    ...props
  }: {data: EntryResponse} & JSX.IntrinsicAttributes) => (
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
}

export type CustomComponent = AbstractItem & {
  type: 'custom'
  props?: JSX.IntrinsicAttributes
  component: string
}

export default function CustomComponentItem({layout}: {layout: LayoutItem}) {
  const {props, component} = layout as CustomComponent
  const {data, loading} = useSection()

  assert(
    component in customComponents,
    `Unknown custom component: ${component}`,
  )

  const customComponent =
    customComponents[component as keyof typeof customComponents]
  const element = React.createElement(customComponent, {
    data,
    ...(props || {}),
  })

  if (loading) {
    return <Skeleton width={'100%'}>{element}</Skeleton>
  }
  return element
}
