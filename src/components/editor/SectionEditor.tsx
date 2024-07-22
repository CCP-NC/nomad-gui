import {MSectionResponse} from '../../models/responseModels'
import {Layout, LayoutItem} from '../layout/Layout'
import SectionProvider from './SectionProvider'

export type SectionEditorProps = {
  data?: MSectionResponse
  loading: boolean
  layout: LayoutItem
  containingQualifiedSubSection?: string
}

export default function SectionEditor({
  data,
  layout,
  ...sectionProviderProps
}: SectionEditorProps) {
  return (
    <SectionProvider data={data || {}} {...sectionProviderProps}>
      <Layout layout={layout} />
    </SectionProvider>
  )
}
