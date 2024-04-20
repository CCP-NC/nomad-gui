import {Skeleton} from '@mui/material'

import Editor from '../richText/RichTextEditor'
import {ValueType} from '../values/utils'
import {LayoutItem} from './Item'
import {AbstractQuantity} from './QuantityItem'
import {useLayoutData} from './useLayoutData'

export type RichText = AbstractQuantity & {
  type: 'richText'
}

export default function RichTextItem({element}: {element: LayoutItem}) {
  const {value, loading} = useLayoutData<ValueType>()
  const richText = element as RichText
  const richtTextElement = (
    <Editor initialValue={value(richText.quantity) as string} />
  )
  if (loading) {
    return <Skeleton width={'100%'}>{richtTextElement}</Skeleton>
  }
  return richtTextElement
}
