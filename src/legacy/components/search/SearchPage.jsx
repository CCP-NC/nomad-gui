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
import {Box} from '@mui/material'
import PropTypes from 'prop-types'
import React from 'react'

import Query from './Query'
import SearchBar from './SearchBar'
import {useSearchContext} from './SearchContext'
import SearchMenu from './SearchMenu'
import Dashboard from './widgets/Dashboard'
import {SearchResults} from "../../../components/search/SearchResults"

/**
 * The primary search interface that is reused throughout the application in
 * different contexts. Displays a menu of filters, a search bar, a list of
 * results and optionally a customizable header above the search bar.
 */
const SearchPage = React.memo(({variant, header}) => {
  const {useSetIsMenuOpen} = useSearchContext()
  const setIsMenuOpen = useSetIsMenuOpen()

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
      {variant !== 'condensed' && 
        <Box
          sx={{
            flexShrink: 0,
            flexGrow: 0,
            height: '100%',
            // Needs to be above the zIndex that the search results table header has (defaults
            // to 2). Otherwise the table header will overlap.
            zIndex: 3,
            paddingTop: 1,
            marginRight: 0
          }}
        >
          <SearchMenu />
        </Box>
      }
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
          {header && <Box sx={{marginBottom: 2}}>{header}</Box>}
          <Box sx={{marginBottom: 0}}>
            <SearchBar />
            <Query />
          </Box>
          <Box sx={{marginBottom: 1, zIndex: 0}}>
            <Dashboard />
          </Box>
          <Box sx={{zIndex: 1}}>
            <SearchResults />
          </Box>
        </Box>
      </Box>
    </Box>
  )
})

SearchPage.propTypes = {
  header: PropTypes.node,
  variant: PropTypes.oneOf(['default', 'condensed']),
}

SearchPage.defaultProps = {
  variant: 'default',
}

export default SearchPage
