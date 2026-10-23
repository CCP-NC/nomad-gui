import {useCallback} from 'react'

import useSelect from '../../components/navigation/useSelect'
import {usePermissions} from '../../hooks/usePermissions'
import {PermissionsData} from '../../utils/permissions'
import useEntry from './EntryContext'

/**
 * Whether the archive of the current entry can be edited, shared by the
 * archive page and the archive tree.
 *
 * An entry is only editable if the user has the permissions to write to it and
 * the data comes from an ArchiveParser. NOTE: Another alternative would be to
 * recursively check if any of the subsections contains quantities with ELN
 * annotations, but we don't do this here may not have all the full definitions
 * (e.g. YAML schemas), and a recursive check can become expensive.
 */
export default function useArchiveEditable() {
  const {isPage} = useSelect()
  const {index, preview} = useEntry()
  const {canWrite} = usePermissions(index as unknown as PermissionsData)
  const writable = canWrite && isPage && index.parser_name === 'parsers/archive'

  /** Whether the section at the given archive path is editable: only `data`. */
  const isEditable = useCallback(
    (archivePath: string) =>
      (archivePath === 'data' || archivePath.startsWith('data/')) &&
      writable &&
      !preview,
    [writable, preview],
  )

  return {writable, preview, isEditable}
}
