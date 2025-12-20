import {useParams} from '@tanstack/react-router'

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
  const {projectId} = useParams({strict: false})

  const selectOptions = {
    entity: 'file',
    filePattern,
  } satisfies FileSelectOptions

  // TODO: Directory path should be somehow resolved
  const directoryPath = ''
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
