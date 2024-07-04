import {MSectionResponse} from '../../models/responseModels'
import {Layout, LayoutItem} from '../layout/Layout'
import {createSectionContext} from './useSection'

export type SectionEditorProps = {
  data?: MSectionResponse
  loading: boolean
  layout: LayoutItem
  containingQualifiedSubSection?: string
}

export default function SectionEditor({
  data,
  layout,
  loading,
  containingQualifiedSubSection,
}: SectionEditorProps) {
  return createSectionContext(
    data || {},
    loading,
    <Layout layout={layout} />,
    containingQualifiedSubSection,
  )
}
