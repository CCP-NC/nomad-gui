import {Box, IconButton, Skeleton, Theme, Typography} from '@mui/material'
import {useCallback, useMemo} from 'react'
import {atom, useRecoilState} from 'recoil'

import Link from '../../components/routing/Link'
import {MSectionResponse} from '../../models/graphResponseModels'
import {appEntryRoute} from '../../pages/apps/appsRoute'
import entryRoute from '../../pages/entry/entryRoute'
import {SubSection as SubSectionDefinition} from '../../utils/metainfo'
import {assert, splice} from '../../utils/utils'
import {ArchiveProperty, useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {showArchiveProperty} from '../archive/utils'
import {LayoutItem} from '../layout/Layout'
import {AddCircleIcon, RemoveIcon} from '../misc/icons'
import NavItem from '../navigation/NavItem'
import {routesEqual} from '../routing/normalizeRoute'
import useRoute from '../routing/useRoute'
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
  const {url, navigate, fullMatch} = useRoute()
  const {value, getDefinition, change, path} = property
  const definition = useMemo(() => getDefinition(), [getDefinition])
  const repeats = definition?.repeats
  const [expandedSections, setExpandedSections] = useRecoilState(
    expandedSectionsState,
  )

  const entryRouteIndex = useMemo(() => {
    const entryRouteIndex = fullMatch.findIndex((part) =>
      routesEqual(part.route, entryRoute),
    )
    const appEntryRouteIndex = fullMatch.findIndex((part) =>
      routesEqual(part.route, appEntryRoute),
    )
    return entryRouteIndex === -1 ? appEntryRouteIndex : entryRouteIndex
  }, [fullMatch])

  const archivePath =
    fullMatch
      .filter((part, index) => index <= entryRouteIndex)
      .map((part) => part.path)
      .join('/') + '/archive'
  const sectionPath = `${archivePath}/${path}`
  const expanded = expandedSections.has(sectionPath)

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

  const handleAdd = useCallback(
    (event: React.MouseEvent<HTMLElement>, path: string) => {
      // TODO the definition might not be available. With an improved
      // useArchive implementation, it might still be just a references and
      // we might still need to explicitly fetch to actual definition.
      // I.e., getDefinition() might need to be async.
      event.stopPropagation()
      event.nativeEvent.stopImmediatePropagation()
      event.preventDefault()
      const newSubSectionData = {
        m_def: getDefinition()?.sub_section,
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
      navigate({path: path})
    },
    [repeats, change, value, getDefinition, navigate],
  )

  const handleExpand = useCallback(() => {
    setExpandedSections((old) => {
      if (expanded) {
        const newSet = new Set(old)
        newSet.delete(sectionPath)
        return newSet
      } else {
        return new Set(old).add(sectionPath)
      }
    })
  }, [expanded, sectionPath, setExpandedSections])

  if (repeats) {
    assert(value === undefined || Array.isArray(value))
    const subSections = value || []
    const newSectionPath = `${sectionPath}/${subSections.length}`
    const empty = subSections.length === 0

    return (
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
                navigate({path: `${sectionPath}/0`})
              }
            : handleExpand
        }
        actions={
          editable && (
            <IconButton
              size='small'
              onClick={(event: React.MouseEvent<HTMLElement>) =>
                handleAdd(event, newSectionPath)
              }
            >
              <AddCircleIcon />
            </IconButton>
          )
        }
        sx={{my: -1}}
      >
        {(forceExpand || expanded) && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              marginBottom: 1,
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
                  label={`${index}`}
                  expandable={false}
                  expanded={false}
                  component={Link}
                  to={url({path: `${archivePath}/${path}/${index}`})}
                  actions={
                    editable && (
                      <IconButton
                        size='small'
                        onClick={(event: React.MouseEvent<HTMLButtonElement>) =>
                          handleRemove(event, index)
                        }
                      >
                        <RemoveIcon />
                      </IconButton>
                    )
                  }
                  sx={{
                    my: -1,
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
    )
  }

  return (
    <NavItem
      disabled={value === undefined}
      label={label}
      expandable={false}
      expanded={false}
      component={Link}
      to={url({path: sectionPath})}
      variant='wide'
      sx={{my: -1}}
      actions={
        editable &&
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
        ))
      }
    />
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
