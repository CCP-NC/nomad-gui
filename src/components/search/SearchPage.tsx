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
  SxProps as MuiSxProps,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import React, {useCallback, useState} from 'react'

import QueryRaw from '../../legacy/components/search/Query'
import SearchMenuRaw from '../../legacy/components/search/SearchMenu'
import SearchMenuDrawerRaw from '../../legacy/components/search/SearchMenuDrawer'
import {EntryResponse} from '../../models/graphResponseModels'
import {FilterListIcon} from '../misc/icons'
import {RowLink} from '../table/useRowNavigation'
import Dashboard from './Dashboard'
import SearchBar from './SearchBar'
import {useSearchContext} from './SearchContext'
import {SearchResults} from './SearchResults'

// Casts for legacy untyped JS components at the migration boundary.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LegacyComponent = React.ComponentType<any>
const Query = QueryRaw as LegacyComponent
const SearchMenu = SearchMenuRaw as LegacyComponent
const SearchMenuDrawer = SearchMenuDrawerRaw as LegacyComponent

export type SearchPageProps = {
  variant?: 'default' | 'condensed'
  header?: React.ReactNode
  headerBoxSx?: MuiSxProps
  /**
   * Overrides the link that a result row navigates to. Needed when the search is
   * embedded in a route that does not have the entries as its children, as the
   * default row links are relative.
   */
  getRowLink?: (row: EntryResponse) => RowLink | undefined
  /** Returns why a result row is disabled, or undefined if it is enabled. */
  getRowDisabledReason?: (row: EntryResponse) => string | undefined
  projectId?: string
  /** Whether to show a column marking entries included from other projects. */
  showIncluded?: boolean
}

type SearchPageSearchContext = {
  useSetIsMenuOpen: () => (open: boolean) => void
  useIsCollapsed: () => boolean
  useSetIsCollapsed: () => (collapsed: boolean) => void
}

/**
 * The primary search interface that is reused throughout the application in
 * different contexts. Displays a menu of filters, a search bar, a list of
 * results and optionally a customizable header above the search bar.
 */
const SearchPage = React.memo<SearchPageProps>(
  ({
    variant = 'default',
    header,
    headerBoxSx,
    getRowLink,
    getRowDisabledReason,
    projectId,
    showIncluded,
  }) => {
    'use no memo'
    const {useSetIsMenuOpen, useIsCollapsed, useSetIsCollapsed} =
      useSearchContext() as SearchPageSearchContext
    const setIsMenuOpen = useSetIsMenuOpen()
    const isCollapsed = useIsCollapsed()
    const setIsCollapsed = useSetIsCollapsed()
    const theme = useTheme()
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'))
    const [isFiltersDrawerOpen, setIsFiltersDrawerOpen] = useState(false)

    const showSidebar =
      variant !== 'condensed' && !isSmallScreen && !isCollapsed
    const showFilterButton =
      variant !== 'condensed' && (isSmallScreen || isCollapsed)
    const showDrawerTrigger = variant !== 'condensed' && isSmallScreen

    const handleOpenDrawer = useCallback(() => setIsFiltersDrawerOpen(true), [])
    const handleCloseDrawer = useCallback(
      () => setIsFiltersDrawerOpen(false),
      [],
    )
    const handleFilterButtonClick = useCallback(() => {
      if (isSmallScreen) {
        handleOpenDrawer()
      } else {
        setIsCollapsed(false)
      }
    }, [isSmallScreen, handleOpenDrawer, setIsCollapsed])

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          flexGrow: 1,
          height: '100%',
          overflow: 'hidden',
          width: '100%',
        }}
      >
        {showSidebar && (
          <Box
            data-tour-id='search-menu'
            sx={{
              flexShrink: 0,
              flexGrow: 0,
              height: '100%',
              // Needs to be above the zIndex that the search results table header has (defaults
              // to 2). Otherwise the table header will overlap.
              zIndex: 3,
              paddingTop: 2,
              paddingLeft: 2,
              paddingBottom: 2,
              marginRight: 0,
            }}
          >
            <SearchMenu />
          </Box>
        )}
        <Box
          sx={{
            flexGrow: 1,
            height: '100%',
            width: '100%',
            paddingLeft: variant === 'condensed' ? 'unset' : 2.5,
            overflowY: variant === 'condensed' ? 'unset' : 'scroll',
            overflowX: 'hidden',
          }}
          onClick={() => setIsMenuOpen(false)}
        >
          <Box
            sx={{
              marginRight: variant === 'condensed' ? 'unset' : 2.5,
              paddingBottom: 3,
              paddingTop: 1,
            }}
          >
            {header && (
              <Box sx={{marginBottom: 2, ...headerBoxSx}}>{header}</Box>
            )}
            <Box sx={{mb: 0, mt: 1}}>
              <Box sx={{display: 'flex', alignItems: 'flex-start', gap: 1}}>
                {showFilterButton && (
                  <Tooltip title='Filters'>
                    <Button
                      variant='outlined'
                      color='primary'
                      aria-label='Open filters'
                      // Shares the tour anchor with the sidebar: exactly one
                      // of the two is in the DOM at a time.
                      data-tour-id='search-menu'
                      onClick={(event: React.MouseEvent) => {
                        event.stopPropagation()
                        handleFilterButtonClick()
                      }}
                      sx={{width: 55, height: 55}}
                    >
                      <FilterListIcon />
                    </Button>
                  </Tooltip>
                )}
                <Box sx={{flexGrow: 1, minWidth: 0}} data-tour-id='search-bar'>
                  <SearchBar />
                </Box>
              </Box>
              <Query />
            </Box>
            <Box
              sx={{marginBottom: 1, zIndex: 0}}
              data-tour-id='search-widgets'
            >
              <Dashboard />
            </Box>
            <Box sx={{zIndex: 1}} data-tour-id='search-results'>
              <SearchResults
                projectId={projectId}
                showIncluded={showIncluded}
                getRowLink={getRowLink}
                getRowDisabledReason={getRowDisabledReason}
              />
            </Box>
          </Box>
        </Box>
        {showDrawerTrigger && (
          <SearchMenuDrawer
            open={isFiltersDrawerOpen}
            onClose={handleCloseDrawer}
          />
        )}
      </Box>
    )
  },
)
SearchPage.displayName = 'SearchPage'

export default SearchPage
