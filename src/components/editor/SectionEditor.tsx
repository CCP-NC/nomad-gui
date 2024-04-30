import {MSectionResponse} from '../../models/responseModels'
import {LayoutItem} from '../layout/Item'
import {Layout} from '../layout/Layout'
import {createSectionContext} from './useSection'

export type SectionEditorProps = {
  data?: MSectionResponse
  loading: boolean
  layout: LayoutItem
}

export default function SectionEditor({
  data,
  layout,
  loading,
}: SectionEditorProps) {
  return createSectionContext(data || {}, loading, <Layout layout={layout} />)
}
