import {UploadResponse} from '../../models/graphResponseModels'

/**
 * Entries are detected before their archives are written. Opening an entry of a
 * project that is still processing fails, so links to them are disabled until
 * processing has finished.
 */
export const entryLinkProcessingMessage =
  'This project is still processing. Entries can be opened once processing has finished.'

export function isEntryLinkDisabled(
  project?: Pick<UploadResponse, 'process_running'>,
) {
  return !!project?.process_running
}
