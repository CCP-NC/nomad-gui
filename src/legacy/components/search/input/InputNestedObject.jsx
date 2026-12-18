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
import {
  Box,
  Button,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material'
import {makeStyles, useTheme} from '@mui/styles'
import clsx from 'clsx'
import PropTypes from 'prop-types'
import React, {createContext, useCallback, useEffect, useMemo, useState} from 'react'

import {
  AddIcon,
  ClearIcon,
  DeleteIcon,
  ExpandLessIcon,
  ExpandMoreIcon,
} from '../../../../components/misc/icons'
import {NmrSiteElementPicker} from '../../../../components/search/nmr/NmrSiteElementPicker'
import {NMR_SITES_PATH} from '../../../../components/search/nmr/nmrSiteMatcher'
import {useSearchContext} from '../SearchContext'
import {InputGrid} from './InputGrid'
import InputHeader from './InputHeader'
import InputTooltip from './InputTooltip'

/**
 * InputSection can be used to group together quantities that should be searched
 * together as an ES nested query:
 * https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-nested-query.html
 *
 * By wrapping search components in InputSection, the API calls will be
 * automatically performed as a nested query, and the visuals will change to
 * indicate the grouping.
 *
 * When the target section is repeatable (`repeats: true`), renders an
 * always-visible header with "+ Add Site" and collapsible site cards so users
 * select a site and expand its submenu of site-specific parameters.
 */
export const inputSectionContext = createContext()
const useStyles = makeStyles((theme) => ({
  root: {
    width: '100%',
  },
  grid: {
    marginTop: theme.spacing(1),
  },
}))

function summarizeGroup(groupObj) {
  if (!groupObj || typeof groupObj !== 'object') {
    return {element: null, paramCount: 0}
  }
  let element = null
  let paramCount = 0
  for (const [k, v] of Object.entries(groupObj)) {
    if (v === null || v === undefined) continue
    if (v instanceof Set && v.size === 0) continue
    if (Array.isArray(v) && v.length === 0) continue
    if (k === 'element') {
      element = v instanceof Set ? Array.from(v)[0] : Array.isArray(v) ? v[0] : v
    } else {
      paramCount += 1
    }
  }
  return {element: element ? String(element) : null, paramCount}
}

const InputNestedObject = React.memo(
  ({
    title,
    path,
    description,
    className,
    showHeader = true,
    classes,
    children,
    visible = true,
    'data-testid': testID,
  }) => {
    const theme = useTheme()
    const styles = useStyles({classes: classes, theme: theme})
    const {filterData, useQuery, useUpdateFilter} = useSearchContext()
    const query = useQuery()
    const updateFilter = useUpdateFilter()

    // Determine the description and units
    const def = filterData[path]
    const nested = def?.nested
    const repeats = def?.repeats
    const descFinal = description || def?.description || ''
    const labelFinal = title || def?.label
    const isNmrSites = path === NMR_SITES_PATH

    const rawSectionVal = query?.[path]
    const groupValues = useMemo(() => {
      if (Array.isArray(rawSectionVal)) return rawSectionVal
      if (rawSectionVal && typeof rawSectionVal === 'object') return [rawSectionVal]
      return [{}]
    }, [rawSectionVal])

    const [groupCount, setGroupCount] = useState(Math.max(1, groupValues.length))
    const [expandedIndex, setExpandedIndex] = useState(0)

    useEffect(() => {
      if (groupValues.length > groupCount) {
        setGroupCount(groupValues.length)
      }
    }, [groupValues.length, groupCount])

    const handleAddGroup = useCallback(() => {
      setGroupCount((c) => {
        const nextCount = c + 1
        setExpandedIndex(nextCount - 1)
        return nextCount
      })
    }, [])

    const handleClearGroup = useCallback(
      (idx) => {
        if (Array.isArray(rawSectionVal)) {
          const next = rawSectionVal.map((g, i) => (i === idx ? {} : g))
          const nonEmpty = next.filter((g) => g && Object.keys(g).length > 0)
          if (nonEmpty.length === 0) {
            updateFilter([path, undefined])
          } else if (nonEmpty.length === 1) {
            updateFilter([path, nonEmpty[0]])
          } else {
            updateFilter([path, next])
          }
        } else if (idx === 0) {
          updateFilter([path, undefined])
        }
      },
      [path, rawSectionVal, updateFilter],
    )

    const handleRemoveGroup = useCallback(
      (idx) => {
        if (Array.isArray(rawSectionVal)) {
          const next = rawSectionVal.filter((_, i) => i !== idx)
          if (next.length === 0) {
            updateFilter([path, undefined])
          } else if (next.length === 1) {
            updateFilter([path, next[0]])
          } else {
            updateFilter([path, next])
          }
        } else if (idx === 0) {
          updateFilter([path, undefined])
        }
        setGroupCount((c) => {
          const nextCount = Math.max(1, c - 1)
          setExpandedIndex((prev) =>
            prev >= nextCount ? nextCount - 1 : prev === idx ? 0 : prev > idx ? prev - 1 : prev,
          )
          return nextCount
        })
      },
      [path, rawSectionVal, updateFilter],
    )

    // For NMR sites, replace the multi-checkbox Element child with our single-select chip picker
    const filteredChildren = useMemo(() => {
      if (!isNmrSites) return children
      return React.Children.toArray(children).filter((child) => {
        if (!React.isValidElement(child)) return true
        const inner = child.props?.children
        if (
          React.isValidElement(inner) &&
          inner.props?.searchQuantity === `${NMR_SITES_PATH}.element`
        ) {
          return false
        }
        return true
      })
    }, [children, isNmrSites])

    if (!repeats) {
      return (
        <InputTooltip>
          <div className={clsx(className, styles.root)} data-testid={testID}>
            {showHeader && (
              <InputHeader
                quantity={path}
                label={labelFinal}
                description={descFinal}
                disableWidget
                disableStatistics
              />
            )}
            <inputSectionContext.Provider
              value={{
                section: path,
                nested: nested,
                repeats: repeats,
                groupIndex: 0,
              }}
            >
              <InputGrid disablePadding className={styles.grid}>
                {children}
              </InputGrid>
            </inputSectionContext.Provider>
          </div>
        </InputTooltip>
      )
    }

    const groups = Array.from({length: groupCount}, (_, i) => i)

    return (
      <InputTooltip>
        <div className={clsx(className, styles.root)} data-testid={testID}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              mb: 1,
            }}
          >
            {showHeader && (
              <Box sx={{flexGrow: 1, minWidth: 0}}>
                <InputHeader
                  quantity={path}
                  label={labelFinal}
                  description={descFinal}
                  disableWidget
                  disableStatistics
                />
              </Box>
            )}
            <Button
              size='small'
              variant='contained'
              startIcon={<AddIcon />}
              onClick={handleAddGroup}
              sx={{flexShrink: 0, textTransform: 'none'}}
            >
              Add {labelFinal || 'Site'}
            </Button>
          </Box>

          <Box sx={{display: 'flex', flexDirection: 'column', gap: 1}}>
            {groups.map((groupIndex) => {
              const isExpanded = expandedIndex === groupIndex
              const summary = summarizeGroup(groupValues[groupIndex])
              const hasFilters = Boolean(summary.element || summary.paramCount > 0)

              return (
                <Box
                  key={groupIndex}
                  sx={{
                    border: '1px solid',
                    borderColor: isExpanded ? 'primary.main' : 'divider',
                    borderRadius: 1,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    role='button'
                    tabIndex={0}
                    onClick={() =>
                      setExpandedIndex(isExpanded ? -1 : groupIndex)
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setExpandedIndex(isExpanded ? -1 : groupIndex)
                      }
                    }}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      px: 1.25,
                      py: 0.75,
                      cursor: 'pointer',
                      backgroundColor: isExpanded
                        ? 'action.selected'
                        : 'background.paper',
                      '&:hover': {backgroundColor: 'action.hover'},
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.75,
                        minWidth: 0,
                      }}
                    >
                      {isExpanded ? (
                        <ExpandLessIcon fontSize='small' color='primary' />
                      ) : (
                        <ExpandMoreIcon fontSize='small' />
                      )}
                      <Typography
                        variant='subtitle2'
                        sx={{
                          fontWeight: 600,
                          color: isExpanded ? 'primary.main' : 'text.primary',
                        }}
                      >
                        {labelFinal || 'Site'} {groupIndex + 1}
                      </Typography>
                      {summary.element ? (
                        <Chip
                          size='small'
                          color='primary'
                          label={summary.element}
                          sx={{height: 20, fontSize: '0.72rem'}}
                        />
                      ) : (
                        <Typography variant='caption' color='text.secondary'>
                          Any element
                        </Typography>
                      )}
                      {summary.paramCount > 0 && (
                        <Chip
                          size='small'
                          variant='outlined'
                          label={`${summary.paramCount} filter${summary.paramCount === 1 ? '' : 's'}`}
                          sx={{height: 20, fontSize: '0.7rem'}}
                        />
                      )}
                    </Box>

                    <Box
                      sx={{display: 'flex', alignItems: 'center'}}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {hasFilters && (
                        <Tooltip title='Clear site filters'>
                          <IconButton
                            size='small'
                            onClick={() => handleClearGroup(groupIndex)}
                            aria-label={`Clear ${labelFinal || 'Site'} ${groupIndex + 1}`}
                          >
                            <ClearIcon fontSize='small' />
                          </IconButton>
                        </Tooltip>
                      )}
                      {groups.length > 1 && (
                        <Tooltip title={`Remove ${labelFinal || 'Site'} ${groupIndex + 1}`}>
                          <IconButton
                            size='small'
                            onClick={() => handleRemoveGroup(groupIndex)}
                            aria-label={`Remove ${labelFinal || 'Site'} ${groupIndex + 1}`}
                          >
                            <DeleteIcon fontSize='small' />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </Box>

                  {isExpanded && (
                    <Box
                      sx={{
                        p: 1.25,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <inputSectionContext.Provider
                        value={{
                          section: path,
                          nested: nested,
                          repeats: repeats,
                          groupIndex: groupIndex,
                        }}
                      >
                        {isNmrSites && (
                          <NmrSiteElementPicker
                            quantity={`${NMR_SITES_PATH}.element`}
                            visible={visible}
                          />
                        )}
                        <InputGrid disablePadding className={styles.grid}>
                          {filteredChildren}
                        </InputGrid>
                      </inputSectionContext.Provider>
                    </Box>
                  )}
                </Box>
              )
            })}
          </Box>
        </div>
      </InputTooltip>
    )
  },
)

InputNestedObject.propTypes = {
  title: PropTypes.string,
  path: PropTypes.string.isRequired,
  description: PropTypes.string,
  showHeader: PropTypes.bool,
  className: PropTypes.string,
  classes: PropTypes.object,
  children: PropTypes.node,
  visible: PropTypes.bool,
  'data-testid': PropTypes.string,
}

export default InputNestedObject
