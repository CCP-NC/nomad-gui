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
import {Box, Paper, Tooltip} from '@mui/material'
import {makeStyles} from '@mui/styles'
import clsx from 'clsx'
import {has, isNil} from 'lodash-es'
import PropTypes from 'prop-types'
import React, {useCallback, useMemo, useRef, useState} from 'react'

import {SearchIcon} from '../../../components/misc/icons'
import {HelpButton} from '../../components/Help'
import {useSuggestions} from '../../hooks'
import {quantityNameSearch} from '../../../components/search/FilterRegistry'
import {MetainfoSuggestion} from './MetainfoSuggestion'
import {useSearchContext} from './SearchContext'
import {SearchSuggestion, SuggestionType} from './SearchSuggestion'
import {SearchSyntaxes} from './SearchSyntaxes'
import {ListboxMetainfo} from './input/InputSearchQuantity'
import {InputText} from './input/InputText'

const queryControlsHeight = 5.5
export const useStyles = makeStyles((theme) => ({
  root: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  paper: {
    width: '100%',
    border: 'none'
  },
  offset: {
    height: theme.spacing(queryControlsHeight),
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  queryContainer: {
    minHeight: theme.spacing(queryControlsHeight),
    marginTop: theme.spacing(0.5),
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
}))

/**
 * This component shows a search bar with autocomplete functionality.
 */
const SearchBar = React.memo(({className}) => {
  const styles = useStyles()
  const {
    useUpdateFilter,
    useParseQuery,
    useSearchSuggestions,
    usePushSearchSuggestion,
    useRemoveSearchSuggestion,
    useSetPagination,
    searchSyntaxes,
    id,
  } = useSearchContext()

  // Memoize the list of supported formats and their readme
  const [includedFormats, formatReadmeList] = useMemo(() => {
    const includedFormats = Object.keys(SearchSyntaxes).filter(
      (key) => !searchSyntaxes?.exclude?.includes(key),
    )
    const formatReadmeList = includedFormats
      .map((key) => {
        const examples = SearchSyntaxes[key]?.examples
          ?.map((example) => `   ${example}`)
          .join('\n')
        return ` - **${SearchSyntaxes[key]?.label}**: ${SearchSyntaxes[key]?.readme} For example:\n\n   \`\`\`\n${examples}\n   \`\`\`\n`
      })
      .join('\n')
    return [includedFormats, formatReadmeList]
  }, [searchSyntaxes])

  const [inputValue, setInputValue] = useState('')
  const [suggestionInput, setSuggestionInput] = useState('')
  const [error, setError] = useState(false)
  const setPagination = useSetPagination()
  const updateFilter = useUpdateFilter()
  const parseQuery = useParseQuery()
  const inputRef = useRef()
  const [suggestionsMatch, setSuggestionsMatch] = useState([])
  const pushSuggestion = usePushSearchSuggestion()
  const removeSuggestion = useRemoveSearchSuggestion()
  const suggestionsHistory = useSearchSuggestions(inputValue)
  const query = useMemo(() => ({input: suggestionInput}), [suggestionInput])
  const [suggestionsMetainfo, loading] = useSuggestions(query, id)

  // Construct the final set of suggestions from all sources
  const [suggestions, keys] = useMemo(() => {
    const suggestions = {}

    for (const suggestion of suggestionsMatch) {
      suggestions[suggestion.key] = suggestion
    }
    for (const suggestion of suggestionsHistory) {
      suggestions[suggestion.key] = suggestion
    }

    for (const suggestion of suggestionsMetainfo) {
      let input, type
      if (suggestion.category === quantityNameSearch) {
        type = SuggestionType.Name
        input = suggestion.value.quantity
      } else {
        type = SuggestionType.Equality
        input = `${suggestion.category} = ${suggestion.value.quantity}`
      }
      const suggestionObject = new SearchSuggestion({
        input,
        type,
        description: suggestion.value.description,
      })
      const key = suggestionObject.key
      if (!has(suggestions, key)) {
        suggestions[key] = suggestionObject
      }
    }
    return [suggestions, Object.keys(suggestions)]
  }, [suggestionsMatch, suggestionsHistory, suggestionsMetainfo])

  const clearSuggestions = useCallback(() => {
    setSuggestionInput('')
    setSuggestionsMatch([])
  }, [])

  const clearInput = useCallback(() => {
    setError((error) => (error ? undefined : null))
    setInputValue('')
    setSuggestionInput('')
  }, [])

  // Get suggestions based on the current input and the supported query syntaxes
  const getSuggestionsMatch = useCallback(
    (input) => {
      input = input?.trim()
      if (!input?.length) {
        return []
      }
      const suggestions = []
      for (const key of includedFormats) {
        // regex.test() is significantly faster than string.match()
        const match = SearchSyntaxes[key].regex.test(input)
        if (match) {
          suggestions.push(new SearchSuggestion({input, type: key}))
        }
      }
      return suggestions
    },
    [includedFormats],
  )

  // Triggered when the user selects a highlighted item with mouse or with
  // keyboard.
  const handleAccept = useCallback(
    async (key) => {
      const suggestion = suggestions[key] || suggestions[keys[0]]
      if (!suggestion) {
        setError('Unsupported query')
        return
      }
      if (suggestion.type === SuggestionType.Name) {
        setInputValue(suggestion.input)
        return
      }

      // Parse the suggestion using the matched format
      const format = SearchSyntaxes[suggestion.type]
      const {
        target,
        value: valueTmp,
        inputNormalized,
      } = format.parse(suggestion.input)

      // Check that targeted metainfo is ok, and attempt to parse the query
      let value, errorQuery, definition
      try {
        const parsedQuery = await parseQuery(target, valueTmp)
        value = parsedQuery.value
        definition = parsedQuery.definition
      } catch (err) {
        console.log(err)
        errorQuery = `Invalid value for the metainfo ${target}. Please check your syntax.`
      }

      // Catch any errors and raise them
      if (errorQuery) {
        setError(errorQuery)
        return
      }

      // The pagination is explicitly set to be done by descending relevance
      // score if a free-text query is performed
      if (suggestion.type === SuggestionType.Freetext) {
        setPagination((old) => {
          return {...old, order_by: '_score', order: 'desc'}
        })
      }

      // Update the search filter
      updateFilter([
        target,
        (old) => {
          const multiple = definition.multiple
          return format?.label === SuggestionType.RangeHalfBounded ||
            suggestion.type === SuggestionType.RangeBounded ||
            isNil(old) ||
            !multiple
            ? value
            : new Set([...old, ...value])
        },
      ])

      // We need to create a copy here, since Recoil won't allow mutating object
      // stored in a state.
      const normalizedSuggestion = new SearchSuggestion(suggestion)
      normalizedSuggestion.input = inputNormalized

      pushSuggestion(normalizedSuggestion)
      clearSuggestions()
      clearInput()
    },
    [
      clearInput,
      clearSuggestions,
      keys,
      parseQuery,
      pushSuggestion,
      suggestions,
      updateFilter,
      setPagination,
    ],
  )

  // When a suggestion is highlighted with keyboard (not mouse), the text field
  // is changed to that suggestion value. Note that this should not trigger the
  // suggestions etc. and this is why we don't set inputValue.
  const handleHighlight = useCallback(
    (key, reason) => {
      if (reason === 'keyboard') {
        const suggestion = suggestions[key]?.input
        if (suggestion) {
          inputRef.current.value = suggestion
        }
      }
    },
    [suggestions],
  )

  // Handle typing events
  const handleInputChange = useCallback(
    (input) => {
      setError((error) => (error ? undefined : null))
      setInputValue(input)
      input = input?.trim()
      if (!input) {
        clearSuggestions()
        return
      }

      // Get suggestions for making specific queries
      setSuggestionsMatch(getSuggestionsMatch(input))

      // Start getting suggestions from ES
      // const split = input.split('=', 2)
      // let quantitySet = quantitiesSuggestable
      // if (split.length === 2) {
      //   const quantityName = split[0].trim()
      //   const quantityFullname = filterFullnames[quantityName]
      //   if (quantitiesSuggestable.has(quantityName)) {
      //     quantitySet = new Set([quantityName])
      //     input = split[1].trim()
      //   } else if (quantitiesSuggestable.has(quantityFullname)) {
      //     quantitySet = new Set([quantityFullname])
      //     input = split[1].trim()
      //   }
      // }
      // setSuggestionNames(quantitySet)
      setSuggestionInput(input)
    },
    [getSuggestionsMatch, clearSuggestions],
  )

  return (
    <Box className={clsx(className, styles.root)}>
      <Paper className={styles.paper}>
        <InputText
          value={inputValue || null}
          onChange={handleInputChange}
          onSelect={handleAccept}
          onAccept={handleAccept}
          onHighlight={handleHighlight}
          suggestions={keys}
          disableAcceptOnBlur
          autoHighlight={
            inputValue?.trim() === suggestions[keys[0]]?.input?.trim()
          }
          ListboxComponent={ListboxMetainfo}
          TextFieldProps={{
            variant: 'outlined',
            placeholder: 'Type your query or keyword here',
            label: error || undefined,
            error: !!error,
            InputLabelProps: {shrink: true},
            size: 'medium',
            // sx: {
            //   '& .MuiOutlinedInput-root': {
            //     '& fieldset': {
            //       border: 'none',
            //     },
            //   },
            // }
          }}
          InputProps={{
            startAdornment: <SearchIcon color='action' sx={{mx: 1}} />,
            endAdornment: (
              <Tooltip title='Search bar syntax help'>
          <HelpButton
            IconProps={{fontSize: 'small'}}
            maxWidth='md'
            size='small'
            heading='Search bar help'
            text={`
        The search bar provides a fast way to start formulating queries.
        Once you start typing a keyword or a query, suggestions for queries
        and metainfo names are given based on your search history and the
        available data. This search bar supports the following syntaxes:

        ${formatReadmeList}`}
          />
              </Tooltip>
            ),
            inputRef: inputRef,
          }}
          getOptionLabel={(option) => option}
          filterOptions={(options) => options}
          loading={loading}
          renderOption={(props, id) => {
            return (
              <li {...props} key={props.key}>
                <MetainfoSuggestion
                  type={suggestions[id].type}
                  input={suggestions[id].input}
                  history={suggestions[id].history}
                  description={suggestions[id].description}
                  onDelete={() => removeSuggestion(suggestions[id].key)}
                />
              </li>
            )
          }}
        />
      </Paper>
    </Box>
  )
})

SearchBar.propTypes = {
  className: PropTypes.string,
}

export default SearchBar
