import {Skeleton} from '@mui/material'
import {useRef} from 'react'

import {LayoutItem} from '../layout/Layout'
import Editor, {RichTextEditorProps} from '../richText/RichTextEditor'
import {AbstractQuantity} from './QuantityEditor'
import {useProperty} from './useSection'

export type RichText = AbstractQuantity & {
  type: 'richText'
  props?: RichTextEditorProps
}

export default function RichTextEditor({layout}: {layout: LayoutItem}) {
  const {quantity, props = {}} = layout as RichText
  const {value, loading, onChange} = useProperty<string>(quantity)
  const initialValueRef = useRef<string | undefined>(undefined)

  if (!initialValueRef.current && value) {
    initialValueRef.current = value
  }

  const richtTextElement = (
    <Editor
      initialValue={initialValueRef.current}
      placeholder={`Enter a ${quantity} ...`}
      onChange={onChange}
      {...props}
    />
  )
  if (loading) {
    return <Skeleton width={'100%'}>{richtTextElement}</Skeleton>
  }
  return richtTextElement
}
