/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {Box, Chip, Tooltip, Typography, alpha} from '@mui/material'
import {makeStyles, useTheme} from '@mui/styles'
import clsx from 'clsx'
import {isEmpty, isNil, isPlainObject} from 'lodash-es'
import PropTypes from 'prop-types'
import React, {useCallback, useMemo} from 'react'

import {
  ApiIcon,
  ClearIcon,
  CodeIcon,
  LockIcon,
  ReplayIcon,
} from '../../../components/misc/icons'
import useUnitContext from '../../../components/units/useUnitContext'
import {Action, Actions} from '../Actions'
import {
  SourceApiCall,
  SourceApiDialogButton,
} from '../../../components/buttons/SourceDialogButton'
import Ellipsis from '../visualization/Ellipsis'
import {MetainfoTitle} from './MetainfoTitle'
import {useSearchContext} from './SearchContext'

/**
 * Thin wrapper for MUI Chip that is used for displaying (and possibly removing)
 * query values.
 */
export const QueryChip = React.memo(
  ({label, onDelete, onEdit, locked}) => {
    const editable = onEdit && !locked
    const labelContent = <Ellipsis tooltip={label}>{label}</Ellipsis>
    // Only the label itself (not the delete icon) is clickable/hoverable for
    // editing, so the "click to edit" affordance never overlaps the delete
    // icon's own hover/click target.
    const chipLabel = editable ? (
      <Tooltip title='Click to edit'>
        <Box
          component='span'
          onClick={onEdit}
          sx={{
            display: 'block',
            cursor: 'pointer',
            borderRadius: 1,
            '&:hover': {
              textDecoration: 'underline',
            },
          }}
        >
          {labelContent}
        </Box>
      </Tooltip>
    ) : (
      labelContent
    )
    return (
      <Box sx={{maxWidth: '100%', display: 'flex', alignItems: 'center'}}>
        <Chip
          label={chipLabel}
          onDelete={locked ? undefined : onDelete}
          color={locked ? undefined : 'primary'}
          icon={locked ? <LockIcon /> : undefined}
          sx={(theme) => ({
            '& root': {
              width: '100%',
              maxWidth: '100%',
            },
            '& label': {
              minWidth: '1rem',
              maxWidth: '25rem',
            },
            backgroundColor: theme.palette.primary.backgroundText,
            color: theme.palette.common.white,
            '& .MuiChip-icon': {
              color: theme.palette.common.white,
            },
            '& .MuiChip-deleteIcon': {
              color: alpha(theme.palette.common.white, 0.7),
              '&:hover': {
                color: theme.palette.common.white,
              },
            },
          })}
        />
      </Box>
    )
  },
)

QueryChip.propTypes = {
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onDelete: PropTypes.func,
  onEdit: PropTypes.func,
  className: PropTypes.string,
  locked: PropTypes.bool,
}

/**
 * Used to group several related query chips inside one container.
 */
export const queryTitleHeight = 2.5
export const chipHeight = 4
export const queryGroupHeight = chipHeight + queryTitleHeight
export const queryGroupSpacing = 0.5
const useQueryChipGroupStyles = makeStyles((theme) => ({
  root: {
    position: 'relative',
    marginLeft: theme.spacing(queryGroupSpacing),
    marginRight: theme.spacing(queryGroupSpacing),
  },
  chips: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.palette.primary.backgroundText,
    borderRadius: theme.spacing(1),
  },
}))
export const QueryChipGroup = React.memo(({quantity, className, children}) => {
  const theme = useTheme()
  const styles = useQueryChipGroupStyles()
  return (
    <div className={clsx(className, styles.root)}>
      <MetainfoTitle
        quantity={quantity}
        variant='caption'
        sx={{
          // Block so the height applies (inline would use the parent line-height).
          display: 'block',
          fontSize: '0.8rem',
          height: theme.spacing(queryTitleHeight),
        }}
        disableUnit
      />
      <div className={styles.chips}>{children}</div>
    </div>
  )
})

QueryChipGroup.propTypes = {
  quantity: PropTypes.string,
  className: PropTypes.string,
  children: PropTypes.node,
}

/**
 * Operators between query chips.
 */
const useQueryOpStyles = makeStyles((theme) => ({
  root: {
    cursor: 'default',
    height: theme.spacing(chipHeight),
    display: 'flex',
    alignItems: 'center',
  },
  inside: {
    fontSize: '0.6rem',
    marginLeft: '0.2rem',
    color: 'white',
  },
  outside: {
    fontSize: '1.5rem',
  },
}))
export const QueryOp = React.memo(
  ({className, children, tooltip, variant = 'inside'}) => {
    const styles = useQueryOpStyles()
    return (
      <Tooltip title={tooltip || ''}>
        <Typography
          variant='caption'
          className={clsx(className, styles.root, styles[variant])}
        >
          {children}
        </Typography>
      </Tooltip>
    )
  },
)

QueryOp.propTypes = {
  className: PropTypes.string,
  tooltip: PropTypes.string,
  children: PropTypes.node,
  variant: PropTypes.string,
}

const QueryAnd = React.memo(() => {
  return <QueryOp>AND</QueryOp>
})
const QueryOr = React.memo(() => {
  return <QueryOp>OR</QueryOp>
})
const QueryCurlyBracketLeft = React.memo((props) => {
  return (
    <QueryOp tooltip='Starts a nested query' {...props}>
      {'{'}
    </QueryOp>
  )
})
const QueryCurlyBracketRight = React.memo((props) => {
  return (
    <QueryOp tooltip='Ends a nested query' {...props}>
      {'}'}
    </QueryOp>
  )
})

// Custom function for chip creation
const createChips = (name, filterValue, onDelete, filterData, units, queryModes, onEditQuery) => {
  if (isNil(filterValue)) return []

  const {serializerPretty: serializer, serializerExact, queryMode} = filterData[name]
  const finalQueryMode = queryModes?.[name] || queryMode
  const isArray = Array.isArray(filterValue)
  const isSet = filterValue instanceof Set
  const isObj = isPlainObject(filterValue)
  const op = finalQueryMode === "any" ? <QueryOr/> : <QueryAnd/>
  const chips = []

  const createChip = (label, onDelete, onEdit) => (
    <QueryChip key={label} label={label} onDelete={onDelete} onEdit={onEdit} />
  )
  // Builds the edit action for a chip: removes the value (same as deleting
  // it) and loads its query text into the search bar input for editing.
  // Uses the exact (non-pretty) serialization so the reconstructed text
  // parses back to the same value.
  const createOnEdit = (queryText, remove) =>
    onEditQuery &&
    (() => {
      remove()
      onEditQuery(queryText)
    })

  if (isArray || isSet) {
    Array.from(filterValue).forEach((value, index) => {
      const remove = () => {
        let newValue
        if (isSet) {
          newValue = new Set(filterValue)
          newValue.delete(value)
        } else {
          newValue = [...filterValue]
          newValue.splice(index, 1)
        }
        onDelete(newValue)
      }
      chips.push({
        comp: createChip(
          serializer(value, units),
          remove,
          createOnEdit(`${name} = ${serializerExact(value, units)}`, remove),
        ),
        op,
      })
    })
  } else if (isObj) {
    const createRangeChip = (label, comparison) => {
      if (!isNil(filterValue[label])) {
        const content = `${comparison} ${serializer(filterValue[label], units)}`
        const remove = () => {
          let newValue = {...filterValue}
          delete newValue[label]
          newValue = isEmpty(newValue) ? undefined : newValue
          onDelete(newValue)
        }
        const queryText = `${name} ${comparison} ${serializerExact(filterValue[label], units)}`
        chips.push({
          comp: createChip(content, remove, createOnEdit(queryText, remove)),
          op,
        })
      }
    }
    createRangeChip('gte', '>=')
    createRangeChip('gt', '>')
    createRangeChip('lte', '<=')
    createRangeChip('lt', '<')
  } else {
    const remove = () => onDelete(undefined)
    chips.push({
      comp: createChip(
        serializer(filterValue, units),
        remove,
        createOnEdit(`${name} = ${serializerExact(filterValue, units)}`, remove),
      ),
      op,
    })
  }

  return chips.length ? (
    <QueryChipGroup key={name} quantity={name}>
      {chips.map((chip, index) => (
        <React.Fragment key={index}>
          {chip.comp}
          {index < chips.length - 1 && chip.op}
        </React.Fragment>
      ))}
    </QueryChipGroup>
  ) : null
}

/*
 * Displays chips for the current query.
 */
const useStyles = makeStyles((theme) => ({
  root: {
    width: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    marginLeft: theme.spacing(-queryGroupSpacing),
    marginRight: theme.spacing(-queryGroupSpacing),
  },
  empty: {
    marginTop: theme.spacing(1.8),
  },
  chip: {
    padding: theme.spacing(0.5),
  },
}))
const QueryChips = React.memo(({className, classes}) => {
  const {filterData, useQuery, useUpdateFilter, useQueryModes, useSetEditQuery} =
    useSearchContext()
  const queryModes = useQueryModes()
  const query = useQuery()
  const updateFilter = useUpdateFilter()
  const setEditQuery = useSetEditQuery()
  const theme = useTheme()
  const {units} = useUnitContext()
  const styles = useStyles({classes, theme})

  // Sends the reconstructed query text to the search bar for editing.
  const onEditQuery = useCallback(
    (text) => setEditQuery(text),
    [setEditQuery],
  )

  const chips = useMemo(() => {
    const chips = []
    // The query chips are created in alphabetical order
    const keys = Object.keys(query)
    keys.sort()
    for (const quantity of keys) {
      const filterValue = query[quantity]
      // Each key in a section is mapped into a group
      const isSection = Boolean(
        filterData[quantity]?.section ||
          filterData[quantity]?.nested ||
          (Array.isArray(filterValue) && filterValue.some(isPlainObject)),
      )
      if (isSection) {
        const addChipsForSection = (data, groupIdx = null) => {
          const newChips = []
          Object.entries(data || {}).forEach(([key, value]) => {
            // Empty filters are skipped
            if (isEmpty(value)) return
            const onDelete = (newValue) => {
              const newSection = {...data, [key]: newValue}
              if (newValue === undefined) delete newSection[key]
              if (groupIdx !== null && Array.isArray(filterValue)) {
                const nextGroups = filterValue
                  .map((g, i) => (i === groupIdx ? newSection : g))
                  .filter((g) => g && Object.keys(g).length > 0)
                if (nextGroups.length === 0) {
                  updateFilter([quantity, undefined])
                } else if (nextGroups.length === 1) {
                  updateFilter([quantity, nextGroups[0]])
                } else {
                  updateFilter([quantity, nextGroups])
                }
              } else {
                updateFilter([quantity, newSection])
              }
            }
            newChips.push(
              <React.Fragment key={`${quantity}.${groupIdx ?? 0}.${key}`}>
                {createChips(
                  `${quantity}.${key}`,
                  value,
                  onDelete,
                  filterData,
                  units,
                  queryModes,
                  onEditQuery,
                )}
              </React.Fragment>,
            )
          })
          return newChips
        }
        if (Array.isArray(filterValue)) {
          let renderedGroups = 0
          filterValue.forEach((groupData, groupIdx) => {
            const groupChips = addChipsForSection(groupData, groupIdx)
            if (groupChips.length) {
              if (renderedGroups > 0) {
                chips.push(<QueryAnd key={`${quantity}.and.${groupIdx}`} />)
              }
              chips.push(
                <QueryCurlyBracketLeft
                  key={`${quantity}.l.${groupIdx}`}
                  variant='outside'
                />,
              )
              chips.push(groupChips)
              chips.push(
                <QueryCurlyBracketRight
                  key={`${quantity}.r.${groupIdx}`}
                  variant='outside'
                />,
              )
              renderedGroups += 1
            }
          })
        } else {
          const newChips = addChipsForSection(filterValue)
          if (newChips.length) {
            chips.push(<QueryCurlyBracketLeft variant='outside' />)
            chips.push(newChips)
            chips.push(<QueryCurlyBracketRight variant='outside' />)
          }
        }
        // Regular chips get their own group
      } else {
        const onDelete = (newValue) => updateFilter([quantity, newValue])
        chips.push(
          createChips(
            quantity,
            filterValue,
            onDelete,
            filterData,
            units,
            queryModes,
            onEditQuery,
          ),
        )
      }
    }

    return chips
  }, [query, filterData, units, updateFilter, queryModes, onEditQuery])

  return (
    <div className={clsx(className, styles.root)}>
      {chips.length ? (
        chips
      ) : (
        <Typography className={styles.empty}>
          <i>Your query will be shown here</i>
        </Typography>
      )}
    </div>
  )
})

QueryChips.propTypes = {
  className: PropTypes.string,
  classes: PropTypes.object,
}

const useQueryStyles = makeStyles((theme) => ({
  root: {
    // No maxHeight: many chips wrap onto extra rows, and a fixed height made
    // them overflow onto the widgets below.
    minHeight: theme.spacing(queryGroupHeight),
    margin: theme.spacing(0.8, 0.25, 1, 0.25),
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  offset: {
    height: theme.spacing(queryGroupHeight),
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    width: 'unset',
  },
}))

/**
 * Displays the current query and actions for it.
 */
const Query = React.memo(() => {
  const {useResetFilters, refresh, useApiData} = useSearchContext()
  const styles = useQueryStyles()
  const resetFilters = useResetFilters()
  const apiData = useApiData()

  return (
    <Box className={styles.root}>
      <QueryChips />
      <Actions className={styles.offset}>
        <Action tooltip='Clear query' onClick={() => resetFilters()}>
          <ClearIcon fontSize='small' />
        </Action>
        <Action tooltip='Refresh results' onClick={() => refresh()}>
          <ReplayIcon fontSize='small' />
        </Action>
        <Action
          tooltip=''
          ButtonComponent={SourceApiDialogButton}
          ButtonProps={{
            tooltip: 'View API call for the query',
            maxWidth: 'lg',
            fullWidth: true,
            icon: <ApiIcon fontSize='small' />,
            buttonProps: {
              size: 'small',
            },
          }}
        >
          <SourceApiCall {...apiData} />
        </Action>
      </Actions>
    </Box>
  )
})
Query.propTypes = {}

export default Query
