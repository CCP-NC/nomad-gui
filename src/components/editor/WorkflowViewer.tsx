import Workflow from '../../legacy/components/entry/properties/Workflow'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

export type Workflow = AbstractItem & {
  type: 'workflow'
}

export default function WorkflowViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty('')

  if (loading) return null

  // @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code
  return <Workflow archive={archive as object} resolveRef={resolveRef} />
}
