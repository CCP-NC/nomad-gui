import {Skeleton} from '@mui/material'
import {useCallback} from 'react'

import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {LayoutItem} from '../layout/Layout'
import RichText, {RichTextProps} from '../values/primitives/RichText'
import {AbstractProperty, getLabel} from './PropertyEditor'

export type RichText = AbstractProperty & {
  type: 'richText'
  props?: RichTextProps
}

export default function RichTextEditor({layout}: {layout: LayoutItem}) {
  const richText = layout as RichText
  const {property, props = {}} = richText
  const path = useSubSectionPath(property)
  const {value, loading, change} = useArchiveProperty<string | undefined>(path)

  const handleChange = useCallback(
    (newValue: string | undefined) => {
      change('upsert', newValue)
    },
    [change],
  )

  const richTextElement = (
    <RichText
      value={value}
      placeholder={`Enter a ${getLabel(richText)} ...`}
      onChange={handleChange}
      {...props}
    />
  )
  if (loading) {
    return <Skeleton width={'100%'}>{richTextElement}</Skeleton>
  }
  return richTextElement
}
