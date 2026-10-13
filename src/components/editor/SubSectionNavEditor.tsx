import {Box, IconButton, Skeleton, Tooltip} from '@mui/material'
import {useQueryClient} from '@tanstack/react-query'
import {Link, useNavigate, useParams} from '@tanstack/react-router'
import {atom, useAtom, useSetAtom} from 'jotai'
import {useCallback, useContext, useMemo, useRef, useState} from 'react'

import {ApiContext} from '../../api/ApiContext'
import {createArchiveRequest, getArchiveOptions} from '../../api/queries'
import useRender from '../../hooks/useRender'
import {MSectionRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import useEntry from '../../pages/entry/EntryContext'
import {SubSection as SubSectionDefinition} from '../../utils/metainfo'
import {useSchemaDrawer} from '../archive/SchemaDrawerContext'
import useArchive from '../archive/useArchive'
import {ArchiveProperty, useArchiveProperty} from '../archive/useArchive'
import useArchivePrefetch from '../archive/useArchivePrefetch'
import useSubSectionPath from '../archive/useSubSectionPath'
import {showArchiveProperty} from '../archive/utils'
import {LayoutItem} from '../layout/Layout'
import {AddCircleIcon, RemoveIcon, SchemaIcon} from '../misc/icons'
import NavItem, {isNavItemActionTarget} from '../navigation/NavItem'
import {AbstractProperty, getLabel} from './PropertyEditor'
import SubsectionList from './SubSectionListEditor'
import {pendingSectionCreationFocusAtom} from './sectionCreationFocus'
import {addSubSection, removeSubSection} from './subSectionChanges'

const expandedSectionsState = atom(new Set<string>())

function SubSectionNavComponent({
  label,
  property,
  editable,
  forceExpand,
}: {
  label: string
  property: ArchiveProperty<SubSectionData, SubSectionDefinition>
  editable?: boolean
  forceExpand?: boolean
}) {
  const api = useContext(ApiContext)
  const queryClient = useQueryClient()
  const archive = useArchive()
  const navigate = useNavigate()
  const {appPath, projectId, entryId} = useParams({strict: false})
  const {index} = useEntry()
  const contextEntryId = index.entry_id as string | undefined
  const contextProjectId = index.upload_id as string | undefined
  const archiveEntryId = contextEntryId || entryId
  const archiveProjectId = contextProjectId || projectId
  const isReferencedEntry = Boolean(
    contextEntryId && contextEntryId !== entryId,
  )
  const {value, getDefinition, change, path} = property
  const definition = useMemo(() => getDefinition(), [getDefinition])
  const repeats = definition?.repeats
  const [expandedSections, setExpandedSections] = useAtom(expandedSectionsState)
  const requestSectionCreationFocus = useSetAtom(
    pendingSectionCreationFocusAtom,
  )
  const pendingSectionRequests = useRef(new Set<string>())
  const render = useRender()
  const sectionPath = path
  const archiveBasePath =
    appPath && !isReferencedEntry
      ? `/apps/${appPath}/${archiveEntryId}/archive`
      : `/projects/${archiveProjectId}/entries/${archiveEntryId}/archive`
  const getArchiveRoute = useCallback(
    (archivePath: string) =>
      archivePath ? `${archiveBasePath}/${archivePath}` : archiveBasePath,
    [archiveBasePath],
  )
  const expanded = expandedSections.has(sectionPath)
  const [hovered, setHovered] = useState(false)
  const schemaDrawer = useSchemaDrawer()
  const {cancelArchivePrefetch, prefetchArchive} =
    useArchivePrefetch(archiveEntryId)

  const fetchExpandedSectionData = useCallback(
    async (archivePath: string) => {
      if (!api || !archiveEntryId) {
        return
      }
      const request = createArchiveRequest(archivePath)
      const sectionRequest = request.archive as MSectionRequest
      // A parent archive request can include shallow repeated-section items. The
      // structural coverage check cannot tell whether those items contain their
      // label quantities, so only an exact completed request is sufficient here.
      if (
        archive.hasRequestBeenMade(sectionRequest) ||
        pendingSectionRequests.current.has(archivePath)
      ) {
        return
      }
      pendingSectionRequests.current.add(archivePath)
      try {
        await queryClient.ensureQueryData(
          getArchiveOptions(api, archiveEntryId, archivePath),
        )
        // Deep archive updates notify their exact paths. Refresh this parent
        // subsection list so newly hydrated item labels become visible.
        render()
      } catch {
        // Ignore fetch errors
      }
      pendingSectionRequests.current.delete(archivePath)
    },
    [api, archive, archiveEntryId, queryClient, render],
  )

  const handleRemove = useCallback(
    (event: React.MouseEvent<HTMLSpanElement>, index?: number) => {
      event.stopPropagation()
      event.nativeEvent.stopImmediatePropagation()
      event.preventDefault()
      removeSubSection(change, repeats, value, index)
    },
    [repeats, change, value],
  )

  const createSubSection = useCallback(
    (path: string) => {
      addSubSection(change, repeats, value)
      requestSectionCreationFocus(path)
      navigate({to: getArchiveRoute(path)})
    },
    [
      repeats,
      change,
      value,
      navigate,
      getArchiveRoute,
      requestSectionCreationFocus,
    ],
  )

  const handleAdd = useCallback(
    (event: React.MouseEvent<HTMLElement>, path: string) => {
      // TODO the definition might not be available. With an improved
      // useArchive implementation, it might still be just a references and
      // we might still need to explicitly fetch to actual definition.
      // I.e., getDefinition() might need to be async.
      event.stopPropagation()
      event.nativeEvent.stopImmediatePropagation()
      event.preventDefault()
      const subSectionDefinition = definition?.sub_section
      if (!subSectionDefinition) {
        return
      }
      createSubSection(path)
    },
    [createSubSection, definition],
  )

  const handleExpand = useCallback(() => {
    if (!expanded) {
      void fetchExpandedSectionData(sectionPath)
    }
    setExpandedSections((old) => {
      if (expanded) {
        const newSet = new Set(old)
        newSet.delete(sectionPath)
        return newSet
      } else {
        return new Set(old).add(sectionPath)
      }
    })
  }, [expanded, fetchExpandedSectionData, sectionPath, setExpandedSections])

  const schemaButton =
    schemaDrawer && definition ? (
      <Tooltip title='View subsection schema'>
        <IconButton
          size='small'
          sx={{
            opacity: hovered ? 1 : 0,
            '&:focus-visible': {opacity: 1},
          }}
          aria-label='View subsection schema'
          tabIndex={0}
          onClick={() => schemaDrawer.openSchemaDrawer(definition)}
        >
          <SchemaIcon fontSize='small' />
        </IconButton>
      </Tooltip>
    ) : null

  if (repeats) {
    return (
      <SubsectionList
        forceExpand={forceExpand}
        editable={editable}
        label={label}
        sectionPath={sectionPath}
        getArchiveRoute={getArchiveRoute}
        schemaButton={schemaButton}
        handleAdd={handleAdd}
        handleRemove={handleRemove}
        expanded={expanded}
        setHovered={setHovered}
        property={property}
        handleExpand={handleExpand}
        cancelArchivePrefetch={cancelArchivePrefetch}
        prefetchArchive={prefetchArchive}
      />
    )
  }

  return (
    <Box
      onMouseEnter={(event: React.MouseEvent<HTMLElement>) => {
        setHovered(true)
        if (value !== undefined && !isNavItemActionTarget(event)) {
          prefetchArchive(path)
        }
      }}
      onMouseLeave={(event: React.MouseEvent<HTMLElement>) => {
        setHovered(false)
        if (value !== undefined && !isNavItemActionTarget(event)) {
          cancelArchivePrefetch(path)
        }
      }}
      onFocus={(event: React.FocusEvent<HTMLElement>) => {
        setHovered(true)
        if (value !== undefined && !isNavItemActionTarget(event)) {
          prefetchArchive(path)
        }
      }}
      onBlur={(event: React.FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setHovered(false)
        }
        if (value !== undefined && !isNavItemActionTarget(event)) {
          cancelArchivePrefetch(path)
        }
      }}
    >
      <NavItem
        disabled={value === undefined}
        label={label}
        expandable={false}
        expanded={false}
        component={Link}
        to={getArchiveRoute(path)}
        variant='wide'
        actions={
          <>
            {schemaButton}
            {editable &&
              (value !== undefined ? (
                <IconButton
                  size='small'
                  onClick={handleRemove}
                  aria-label={`Remove ${label} subsection`}
                  tabIndex={0}
                >
                  <RemoveIcon />
                </IconButton>
              ) : (
                <IconButton
                  size='small'
                  onClick={(event: React.MouseEvent<HTMLButtonElement>) =>
                    handleAdd(event, sectionPath)
                  }
                  aria-label={`Add ${label} subsection`}
                  tabIndex={0}
                >
                  <AddCircleIcon />
                </IconButton>
              ))}
          </>
        }
      />
    </Box>
  )
}
export type SubSectionNav = AbstractProperty & {
  type: 'subSectionNav'
}

export type SubSectionData = MSectionResponse | MSectionResponse[] | undefined

/**
 * Renders all sections in a sub section including actions to modify
 * the sub section. Uses SectionEditor to render each sub section.
 */
export default function SubSectionNavEditor({
  layout,
  forceExpand,
}: {
  layout: LayoutItem
  forceExpand?: boolean
}) {
  const subSection = layout as SubSectionNav
  const {property: propertyName, editable, disableUnavailable} = subSection
  const label = getLabel(subSection)
  const path = useSubSectionPath(propertyName)

  const property = useArchiveProperty<SubSectionData, SubSectionDefinition>(
    path,
  )
  const {loading, value} = property

  if (loading) {
    return (
      <Skeleton>
        <NavItem
          label='loading'
          variant='treeNode'
          sx={{
            margin: -1,
          }}
        />
      </Skeleton>
    )
  }

  if (!showArchiveProperty(editable, disableUnavailable, value)) {
    return null
  }

  return (
    <SubSectionNavComponent
      label={label}
      property={property}
      editable={editable}
      forceExpand={forceExpand}
    />
  )
}
