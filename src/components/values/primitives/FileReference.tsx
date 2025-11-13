import useEntryRouteData from '../../../pages/entry/useEntryRouteData'
import {assert} from '../../../utils/utils'
import {FileSelectOptions} from '../../navigation/useSelect'
import Reference, {DynamicReferenceProps, ReferenceProps} from './Reference'

export type FileReferenceProps = ReferenceProps &
  Omit<FileSelectOptions, 'entity'>

export type DynamicFileReferenceProps = DynamicReferenceProps &
  Omit<FileSelectOptions, 'entity'>

/**
 * A primitive for displaying and editing references to files.
 */
export default function FileReference({
  filePattern,
  ...referenceProps
}: FileReferenceProps) {
  const {upload_id: projectId, mainfile_path} = useEntryRouteData()
  assert(mainfile_path, 'mainfile_path is required')

  const selectOptions = {
    entity: 'file',
    filePattern,
  } satisfies FileSelectOptions

  const directoryPath = mainfile_path.replace(/[^/]+$/, '').replace(/^\/?/, '')
  const initialPath = `/projects/${projectId}/files/${directoryPath}`.replace(
    /\/$/,
    '',
  )

  return (
    <Reference
      {...referenceProps}
      selectOptions={selectOptions}
      initialPath={initialPath}
    />
  )
}
