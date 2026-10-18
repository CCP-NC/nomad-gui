import {IconButton} from '@mui/material'
import {useQueryClient} from '@tanstack/react-query'
import {useNavigate} from '@tanstack/react-router'
import {useCallback, useMemo} from 'react'

import {getArchiveOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {getVisibleProperties} from '../../components/archive/SubSectionValue'
import {
  ArchiveTreeItem,
  normalizeOutlinePath,
} from '../../components/archive/archiveOutline'
import {
  Archive,
  getArchive,
  tryGetDefinition,
} from '../../components/archive/useArchive'
import {
  SubSectionChange,
  SubSectionValue,
  addSubSection,
  removeSubSection,
} from '../../components/editor/subSectionChanges'
import {AddCircleIcon, RemoveIcon} from '../../components/misc/icons'

export type ArchiveTreeItemActionsProps = {
  item: ArchiveTreeItem
  entryId: string
  /** The archive path of the displayed section. */
  path: string
  /** The route of the archive root. */
  basePath: string
  /** Whether the sections of the entry can be written, see `useArchiveEditable`. */
  writable: boolean
  /** Whether the section at an archive path is editable, see `useArchiveEditable`. */
  isEditable: (archivePath: string) => boolean
}

const isIndex = (segment: string) => /^\d+$/.test(segment)

const parentPath = (path: string) => path.split('/').slice(0, -1).join('/')

/**
 * Whether the archive page offers to add and remove sections of the subsection
 * at the given path. The rules are those of the page showing the section that
 * contains the subsection: the section is editable, and the subsection is
 * visible according to the annotations of the section's definition.
 */
export function canEditSubSection(
  archive: Archive,
  subSectionPath: string,
  writable: boolean,
  isEditable: (archivePath: string) => boolean,
) {
  const editable = isEditable(parentPath(subSectionPath))
  if (!editable || !writable) return false
  // the raw archive knows the structure the tree shows, the processed archive
  // the sections that only exist locally
  const [definition, property] =
    tryGetDefinition(archive.sourceArchive, subSectionPath) ??
    tryGetDefinition(archive.archive, subSectionPath) ??
    []
  if (!definition || !property) return false
  return getVisibleProperties(definition, editable, writable).some(
    (visible) =>
      visible.definition.m_type === 'sub_section' &&
      visible.definition.name === property.name &&
      visible.editable,
  )
}

function stopEvent(event: React.MouseEvent<HTMLElement>) {
  event.stopPropagation()
  event.nativeEvent.stopImmediatePropagation()
  event.preventDefault()
}

const buttonSx = {width: '20px', height: '20px', '& svg': {fontSize: '1rem'}}

/**
 * The actions of an item of the archive tree: a repeating subsection offers to
 * add an item, a section to be removed. The only item of a repeating
 * subsection, shown in place of the list, offers both. They are the actions of
 * the subsection on the archive page, under the same conditions and with the
 * same changes.
 */
export default function ArchiveTreeItemActions({
  item,
  entryId,
  path,
  basePath,
  writable,
  isEditable,
}: ArchiveTreeItemActionsProps) {
  const api = useApi()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const archive = getArchive(entryId, {entry_id: entryId})

  const segments = item.id.split('/')
  // an item of a repeating subsection, or a section of a subsection
  const isListItem =
    item.kind === 'section' && isIndex(segments[segments.length - 1])
  const subSectionPath = isListItem ? parentPath(item.id) : item.id
  const sectionPath = parentPath(subSectionPath)

  const editable = useMemo(
    () => canEditSubSection(archive, subSectionPath, writable, isEditable),
    // `item` is created anew whenever the store changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [archive, item, subSectionPath, writable, isEditable],
  )

  const change = useCallback<SubSectionChange>(
    (action, value, index) =>
      archive.submitElementChange(subSectionPath, action, value, index),
    [archive, subSectionPath],
  )

  const toRoute = useCallback(
    (archivePath: string) =>
      archivePath ? `${basePath}/${archivePath}` : basePath,
    [basePath],
  )

  // The changes apply to the value of the subsection in the store. Like on the
  // archive page, it has to be loaded with all its sections first, and again
  // if it is outdated, e.g. after changes were saved.
  const loadValue = useCallback(
    async (archivePath: string) => {
      await queryClient.fetchQuery(
        getArchiveOptions(api, entryId, archivePath, {noLoading: true}),
      )
      return archive.getValue<SubSectionValue>(subSectionPath)
    },
    [queryClient, api, entryId, archive, subSectionPath],
  )

  const handleAdd = useCallback(
    async (event: React.MouseEvent<HTMLElement>) => {
      stopEvent(event)
      const value = await loadValue(subSectionPath)
      const index = addSubSection(change, true, value)
      navigate({to: toRoute(`${subSectionPath}/${index}`)})
    },
    [loadValue, subSectionPath, change, navigate, toRoute],
  )

  const handleRemove = useCallback(
    async (event: React.MouseEvent<HTMLElement>) => {
      stopEvent(event)
      const index = isListItem
        ? parseInt(segments[segments.length - 1])
        : undefined
      const value = await loadValue(isListItem ? subSectionPath : sectionPath)
      removeSubSection(change, isListItem, value, index)

      const displayed = normalizeOutlinePath(path)
      if (displayed === item.id || displayed.startsWith(`${item.id}/`)) {
        // the displayed section was removed
        navigate({to: toRoute(sectionPath)})
      } else if (index !== undefined) {
        // the items after the removed one moved up
        const rest = displayed.startsWith(`${subSectionPath}/`)
          ? displayed.slice(subSectionPath.length + 1).split('/')
          : []
        if (rest.length > 0 && isIndex(rest[0]) && parseInt(rest[0]) > index) {
          rest[0] = `${parseInt(rest[0]) - 1}`
          navigate({to: toRoute(`${subSectionPath}/${rest.join('/')}`)})
        }
      }
    },
    [
      isListItem,
      segments,
      loadValue,
      subSectionPath,
      sectionPath,
      change,
      path,
      item.id,
      navigate,
      toRoute,
    ],
  )

  if (!editable) return null

  const addButton = (
    <IconButton
      size='small'
      aria-label='Add section'
      sx={buttonSx}
      onClick={handleAdd}
      data-testid={`tree-${subSectionPath}-add-subsection-button`}
    >
      <AddCircleIcon />
    </IconButton>
  )
  const removeButton = (
    <IconButton
      size='small'
      aria-label='Remove section'
      sx={buttonSx}
      onClick={handleRemove}
      data-testid={`tree-${item.id}-remove-subsection-button`}
    >
      <RemoveIcon />
    </IconButton>
  )
  if (item.onlyItem) {
    return (
      <>
        {addButton}
        {removeButton}
      </>
    )
  }
  return item.kind === 'list' ? addButton : removeButton
}
