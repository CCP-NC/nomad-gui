import {Box, IconButton, Skeleton, Typography} from '@mui/material'
import {MouseEventHandler, useCallback, useMemo, useState} from 'react'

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
import {AddIcon, RemoveIcon} from '../misc/icons'
import NavItem from '../navigation/NavItem'
import {routesEqual} from '../routing/normalizeRoute'
import useRoute from '../routing/useRoute'
import {AbstractProperty, getLabel} from './PropertyEditor'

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
  const {url, fullMatch} = useRoute()
  const {value, getDefinition, change, path} = property
  const definition = useMemo(() => getDefinition(), [getDefinition])
  const repeats = definition?.repeats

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

  // TODO implement remove and add
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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

  // TODO implement remove and add
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleAdd = useCallback<MouseEventHandler<HTMLSpanElement>>(
    (event) => {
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
    },
    [repeats, change, value, getDefinition],
  )

  const [expanded, setExpanded] = useState(false)
  const handleExpand = useCallback(() => {
    setExpanded((expanded) => !expanded)
  }, [])

  if (repeats) {
    assert(value === undefined || Array.isArray(value))
    const subSections = value || []
    return (
      <NavItem
        label={label}
        variant='wide'
        expandable
        expanded={forceExpand || expanded}
        onToggle={handleExpand}
        onSelect={handleExpand}
        actions={
          editable && (
            <IconButton
              component='span'
              size='small'
              onClick={handleAdd}
              aria-label='add'
              title='add'
            >
              <AddIcon />
            </IconButton>
          )
        }
        sx={{
          margin: -1,
          '& .NavItem-button': {
            paddingX: 1.5,
          },
        }}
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
            {subSections.length === 0 ? (
              <Typography
                sx={(theme) => ({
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
                        component='span'
                        size='small'
                        onClick={(event) => handleRemove(event, index)}
                        aria-label='remove'
                        title='remove'
                      >
                        <RemoveIcon />
                      </IconButton>
                    )
                  }
                  sx={{
                    margin: -1,
                    '& .NavItem-button': {
                      paddingLeft: 6,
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
      to={url({path: `${archivePath}/${path}`})}
      variant='wide'
      sx={{
        margin: -1,
        '& .NavItem-button': {
          paddingX: 1.5,
        },
      }}
      actions={
        editable &&
        (value !== undefined ? (
          <IconButton
            component='span'
            size='small'
            onClick={handleRemove}
            aria-label='remove'
            title='remove'
          >
            <RemoveIcon />
          </IconButton>
        ) : (
          <IconButton
            component='span'
            size='small'
            onClick={handleAdd}
            aria-label='add'
            title='add'
            sx={{pointerEvents: 'auto'}}
          >
            <AddIcon />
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
