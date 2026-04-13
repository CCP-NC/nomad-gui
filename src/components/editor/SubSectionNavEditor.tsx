import {
  Box,
  IconButton,
  Skeleton,
  Theme,
  Tooltip,
  Typography,
} from '@mui/material'
import {Link, useNavigate, useParams} from '@tanstack/react-router'
import {useCallback, useContext, useMemo, useState} from 'react'
import {atom, useRecoilState} from 'recoil'

import {ApiContext} from '../../api/ApiContext'
import {createArchiveRequest, getArchiveQuery} from '../../api/queries'
import {MSectionRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section, SubSection as SubSectionDefinition} from '../../utils/metainfo'
import {assert, splice} from '../../utils/utils'
import {useSchemaDrawer} from '../archive/SchemaDrawerContext'
import useArchive from '../archive/useArchive'
import {ArchiveProperty, useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {showArchiveProperty} from '../archive/utils'
import {LayoutItem} from '../layout/Layout'
import {AddCircleIcon, RemoveIcon, SchemaIcon} from '../misc/icons'
import NavItem from '../navigation/NavItem'
import {AbstractProperty, getLabel} from './PropertyEditor'

const expandedSectionsState = atom({
  key: `expandedSections`,
  default: new Set<string>(),
})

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
  const archive = useArchive()
  const navigate = useNavigate()
  const {appPath, projectId, entryId} = useParams({strict: false})
  const {value, getDefinition, change, path} = property
  const definition = useMemo(() => getDefinition(), [getDefinition])
  const repeats = definition?.repeats
  const [expandedSections, setExpandedSections] = useRecoilState(
    expandedSectionsState,
  )
  const sectionPath = path
  const archiveBasePath = appPath
    ? `/apps/${appPath}/${entryId}/archive`
    : `/projects/${projectId}/entries/${entryId}/archive`
  const getArchiveRoute = useCallback(
    (archivePath: string) =>
      archivePath ? `${archiveBasePath}/${archivePath}` : archiveBasePath,
    [archiveBasePath],
  )
  const expanded = expandedSections.has(sectionPath)
  const [hovered, setHovered] = useState(false)
  const schemaDrawer = useSchemaDrawer()

  const fetchExpandedSectionData = useCallback(
    async (archivePath: string) => {
      if (!api || !entryId) {
        return
      }
      const request = createArchiveRequest(archivePath)
      const sectionRequest = request.archive as MSectionRequest
      if (
        archive.hasRequestBeenMade(sectionRequest) ||
        archive.hasDataForRequest(sectionRequest)
      ) {
        return
      }
      await getArchiveQuery(api, entryId, archivePath).queryFn()
    },
    [api, archive, entryId],
  )

  const handleRemove = useCallback(
    (event: React.MouseEvent<HTMLSpanElement>, index?: number) => {
      event.stopPropagation()
      event.nativeEvent.stopImmediatePropagation()
      event.preventDefault()
      if (repeats) {
        assert(
          index !== undefined,
          'Update operation on repeating sub section without index',
        )
        change(
          'remove',
          splice((value || []) as MSectionResponse[], index, 1),
          index,
        )
      } else {
        change('remove', undefined)
      }
    },
    [repeats, change, value],
  )

  const createSubSection = useCallback(
    (path: string, definition: Section) => {
      const newSubSectionData = {
        m_def: definition,
      } as MSectionResponse
      if (repeats) {
        assert(value === undefined || Array.isArray(value))
        change(
          'upsert',
          [...((value || []) as MSectionResponse[]), newSubSectionData],
          (value || []).length,
        )
      } else {
        change('upsert', newSubSectionData)
      }
      navigate({to: getArchiveRoute(path)})
    },
    [repeats, change, value, navigate, getArchiveRoute],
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
      createSubSection(path, definition?.sub_section)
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
          sx={{opacity: hovered ? 1 : 0}}
          onClick={() => schemaDrawer.openSchemaDrawer(definition)}
        >
          <SchemaIcon fontSize='small' />
        </IconButton>
      </Tooltip>
    ) : null

  if (repeats) {
    assert(value === undefined || Array.isArray(value))
    const subSections = value || []
    const newSectionPath = `${sectionPath}/${subSections.length}`
    const empty = subSections.length === 0

    return (
      <Box
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <NavItem
          disabled={empty}
          label={label}
          variant='wide'
          expandable
          expanded={empty ? false : forceExpand || expanded}
          onToggle={handleExpand}
          onSelect={
            subSections.length == 1
              ? () => {
                  navigate({to: getArchiveRoute(`${path}/0`)})
                }
              : handleExpand
          }
          actions={
            <>
              {schemaButton}
              {editable && (
                <IconButton
                  size='small'
                  onClick={(event: React.MouseEvent<HTMLElement>) =>
                    handleAdd(event, newSectionPath)
                  }
                >
                  <AddCircleIcon />
                </IconButton>
              )}
            </>
          }
        >
          {(forceExpand || expanded) && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 0,
                marginBottom: 0,
              }}
            >
              {empty ? (
                <Typography
                  sx={(theme: Theme) => ({
                    marginLeft: 6,
                    fontStyle: 'italic',
                    color: theme.palette.action.disabled,
                  })}
                >
                  empty
                </Typography>
              ) : (
                subSections.map((subSection, index) => (
                  <NavItem
                    key={index}
                    variant='wide'
                    label={(subSection.label as string) || `${index}`}
                    expandable={false}
                    expanded={false}
                    component={Link}
                    to={getArchiveRoute(`${path}/${index}`)}
                    actions={
                      editable && (
                        <IconButton
                          size='small'
                          onClick={(
                            event: React.MouseEvent<HTMLButtonElement>,
                          ) => handleRemove(event, index)}
                        >
                          <RemoveIcon />
                        </IconButton>
                      )
                    }
                    sx={{
                      '& .NavItem-button': {
                        paddingLeft: 5,
                      },
                    }}
                  />
                ))
              )}
            </Box>
          )}
        </NavItem>
      </Box>
    )
  }

  return (
    <Box
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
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
                <IconButton size='small' onClick={handleRemove}>
                  <RemoveIcon />
                </IconButton>
              ) : (
                <IconButton
                  size='small'
                  onClick={(event: React.MouseEvent<HTMLButtonElement>) =>
                    handleAdd(event, sectionPath)
                  }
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
