import {Skeleton} from '@mui/material'

import {LayoutItem} from '../layout/Item'
import Editor from '../richText/RichTextEditor'
import {ValueType} from '../values/utils'
import {AbstractQuantity} from './QuantityEditor'
import useSection from './useSection'

export type RichText = AbstractQuantity & {
  type: 'richText'
}

export default function RichTextEditor({layout}: {layout: LayoutItem}) {
  const {value, loading} = useSection<ValueType>()
  const richText = layout as RichText
  const richtTextElement = (
    <Editor initialValue={value(richText.quantity) as string} />
  )
  if (loading) {
    return <Skeleton width={'100%'}>{richtTextElement}</Skeleton>
  }
  return richtTextElement
}
