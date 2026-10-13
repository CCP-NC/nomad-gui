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
import {Box, Paper, TextFieldProps, Tooltip} from '@mui/material'
import {has, isEmpty, isEqual, isNil, isPlainObject} from 'lodash-es'
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react'

import {MetainfoSuggestion} from '../../legacy/components/search/MetainfoSuggestion'
import {
  SearchSuggestion,
  SuggestionType,
} from '../../legacy/components/search/SearchSuggestion'
import {
  type SearchSyntaxKey,
  SearchSyntaxes,
  getIncludedSearchSyntaxKeys,
} from '../../legacy/components/search/SearchSyntaxes'
import {ListboxMetainfo} from '../../legacy/components/search/input/InputSearchQuantity'
import {InputText} from '../../legacy/components/search/input/InputText'
import {useSuggestions} from '../../legacy/hooks'
import {SxProps} from '../../utils/types'
import HelpButton from '../buttons/HelpButton'
import {SearchIcon} from '../misc/icons'
import {quantityNameSearch} from './FilterRegistry'
import SearchBarHelpContent from './SearchBarHelpContent'
import {useSearchContext} from './SearchContext'

// Types and casts for the untyped legacy JS modules at the migration boundary.
// See UnitInput.tsx for the same pattern.

/** A suggestion returned by the metainfo suggestion API. */
interface MetainfoSuggestionResult {
  category: string
  value: {quantity: string; description?: string}
}
const useMetainfoSuggestions = useSuggestions as unknown as (
  query: {input: string},
  appPath?: string,
) => [MetainfoSuggestionResult[], boolean]

interface InputTextProps {
  value?: string | null
  suggestions?: string[]
  loading?: boolean
  autoHighlight?: boolean
  disableAcceptOnBlur?: boolean
  onChange?: (value: string) => void
  onSelect?: (value: string) => void
  onAccept?: (value: string) => void
  onHighlight?: (value: string, reason: string) => void
  getOptionLabel?: (option: string) => string
  filterOptions?: (options: string[]) => string[]
  renderOption?: (
    props: React.HTMLAttributes<HTMLLIElement> & {key: React.Key},
    option: string,
  ) => React.ReactNode
  ListboxComponent?: React.ElementType
  TextFieldProps?: Partial<TextFieldProps>
  InputProps?: {
    startAdornment?: React.ReactNode
    endAdornment?: React.ReactNode
    inputRef?: React.RefObject<HTMLInputElement | null>
  }
  open?: boolean
  onOpenChange?: (open: boolean) => void
}
const TypedInputText =
  InputText as unknown as React.ComponentType<InputTextProps>

interface MetainfoSuggestionProps {
  type?: string
  input?: string
  description?: string
  history?: boolean
  disableType?: boolean
  onDelete?: () => void
  onEdit?: () => void
}
const TypedMetainfoSuggestion =
  MetainfoSuggestion as unknown as React.ComponentType<MetainfoSuggestionProps>

/** The subset of the search context that this component uses. */
interface SearchBarSearchContext {
  useUpdateFilter: () => (
    filter: [string, unknown | ((old: unknown) => unknown)],
  ) => void
  useParseQuery: () => (
    target: string,
    value: unknown,
  ) => Promise<{value: unknown; definition: {multiple?: boolean}}>
  useSearchSuggestions: (input: string) => SearchSuggestion[]
  usePushSearchSuggestion: () => (suggestion: SearchSuggestion) => void
  useRemoveSearchSuggestion: () => (key: string) => void
  useSetPagination: () => (
    update: (old: Record<string, unknown>) => Record<string, unknown>,
  ) => void
  useEditQuery: () => string | undefined
  useSetEditQuery: () => (value: string | undefined) => void
  searchSyntaxes?: {exclude?: string[]}
  id?: string
}

// For a "multiple"-valued quantity, parseQuery returns `value` as a Set
// (even for a single value) rather than a scalar - see handleAccept's own
// `...(value as Iterable<unknown>)` spread below. Normalize it to an
// iterable of the value(s) being checked/removed, whether `value` itself
// is a collection or a single scalar.
function asValues(value: unknown): unknown[] {
  if (value instanceof Set) return Array.from(value)
  if (Array.isArray(value)) return value
  return [value]
}

// Used by handleEdit below to figure out whether a history suggestion's
// text corresponds to a currently active filter value, so it can be
// removed before the same text is re-submitted as an edit. This has to
// re-derive the value from parsed suggestion text (rather than removing an
// already-known exact value, as Query.jsx's chip-edit does) because a
// history suggestion only carries free text, not a reference to a specific
// active filter entry.

/** Whether `value` is (all of) the currently active value(s) for a filter. */
function isValueActive(current: unknown, value: unknown): boolean {
  if (current instanceof Set) {
    return asValues(value).every((v) => current.has(v))
  }
  if (Array.isArray(current)) {
    return asValues(value).every((v) =>
      current.some((c) => isEqual(c, v)),
    )
  }
  if (isPlainObject(current) && isPlainObject(value)) {
    return Object.entries(value as Record<string, unknown>).every(
      ([k, v]) => isEqual((current as Record<string, unknown>)[k], v),
    )
  }
  return isEqual(current, value)
}

/** Computes the filter value that results from removing `value` from `current`. */
function removeActiveValue(current: unknown, value: unknown): unknown {
  if (current instanceof Set) {
    const next = new Set(current)
    for (const v of asValues(value)) next.delete(v)
    return next
  }
  if (Array.isArray(current)) {
    const values = asValues(value)
    return current.filter((c) => !values.some((v) => isEqual(c, v)))
  }
  if (isPlainObject(current) && isPlainObject(value)) {
    const next = {...(current as Record<string, unknown>)}
    for (const k of Object.keys(value as Record<string, unknown>)) {
      delete next[k]
    }
    return isEmpty(next) ? undefined : next
  }
  return undefined
}

export type SearchBarProps = SxProps & {
  'aria-label'?: string
}

/**
 * This component shows a search bar with autocomplete functionality.
 */
const SearchBar = React.memo<SearchBarProps>(({sx, 'aria-label': ariaLabel = 'Search entries'}) => {
  const {
    useUpdateFilter,
    useParseQuery,
    useSearchSuggestions,
    usePushSearchSuggestion,
    useRemoveSearchSuggestion,
    useSetPagination,
    useEditQuery,
    useSetEditQuery,
    searchSyntaxes,
    id,
  } = useSearchContext() as SearchBarSearchContext

  const includedFormats = useMemo(
    () => getIncludedSearchSyntaxKeys(searchSyntaxes?.exclude),
    [searchSyntaxes],
  )

  const helpItems = useMemo(
    () =>
      includedFormats.map((key) => {
        const {label, badge, readme, examples} = SearchSyntaxes[key]
        return {key, label, badge, readme, examples}
      }),
    [includedFormats],
  )

  const [inputValue, setInputValue] = useState('')
  const [suggestionInput, setSuggestionInput] = useState('')
  const [error, setError] = useState<string | undefined>(undefined)
  const setPagination = useSetPagination()
  const updateFilter = useUpdateFilter()
  const parseQuery = useParseQuery()
  const editQuery = useEditQuery()
  const setEditQuery = useSetEditQuery()
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [suggestionsMatch, setSuggestionsMatch] = useState<SearchSuggestion[]>(
    [],
  )
  const pushSuggestion = usePushSearchSuggestion()
  const removeSuggestion = useRemoveSearchSuggestion()
  const suggestionsHistory = useSearchSuggestions(inputValue)
  const query = useMemo(() => ({input: suggestionInput}), [suggestionInput])
  const [suggestionsMetainfo, loading] = useMetainfoSuggestions(query, id)

  // Construct the final set of suggestions from all sources
  const [suggestions, keys] = useMemo(() => {
    const suggestions: Record<string, SearchSuggestion> = {}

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
    setError(undefined)
    setInputValue('')
    setSuggestionInput('')
  }, [])

  // Loads a query string into the input as if the user had typed it,
  // closing the suggestions dropdown and refocusing the field. Shared by
  // both the history-suggestion edit action and the cross-component
  // editQuery signal below.
  const loadIntoInput = useCallback((text: string) => {
    setInputValue(text)
    setOpen(false)
    inputRef.current?.focus()
  }, [])

  // Get suggestions based on the current input and the supported query syntaxes
  const getSuggestionsMatch = useCallback(
    (input: string) => {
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
    async (key: string) => {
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
      const format =
        suggestion.type in SearchSyntaxes
          ? SearchSyntaxes[suggestion.type as SearchSyntaxKey]
          : undefined
      if (!format) {
        setError('Unsupported query')
        return
      }
      const {
        target,
        value: valueTmp,
        inputNormalized,
      } = format.parse(suggestion.input)

      // Check that targeted metainfo is ok, and attempt to parse the query
      let value: unknown
      let errorQuery: string | undefined
      let definition: {multiple?: boolean} | undefined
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
        (old: unknown) => {
          const multiple = definition?.multiple
          return format.label === SuggestionType.RangeHalfBounded ||
            suggestion.type === SuggestionType.RangeBounded ||
            isNil(old) ||
            !multiple
            ? value
            : new Set([
                ...(old as Iterable<unknown>),
                ...(value as Iterable<unknown>),
              ])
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

  // Triggered when the user clicks the "Edit query" action on a history
  // suggestion: closes the suggestions list and fills the input with the
  // suggestion's query so it can be edited and re-submitted. If that exact
  // query is currently an active filter, it is also removed from the
  // active filters — otherwise editing it and resubmitting would just add
  // a redundant duplicate value alongside the one being edited.
  const handleEdit = useCallback(
    (key: string) => {
      const suggestion = suggestions[key]
      if (!suggestion) return
      loadIntoInput(suggestion.input)

      if (suggestion.type === SuggestionType.Name) return
      const format = SearchSyntaxes[suggestion.type as SearchSyntaxKey]
      if (!format) return
      // The active-filter check requires the same parsing/validation as
      // accepting a suggestion, which is async. Run it after the
      // synchronous UI update above so filling the input stays instant.
      void (async () => {
        try {
          const {target, value: valueTmp} = format.parse(suggestion.input)
          const {value} = await parseQuery(target, valueTmp)
          // Functional update: removal must act on whatever the filter's
          // value is when this resolves, not a snapshot taken before the
          // await, otherwise a filter change that lands while this parse
          // is in flight gets silently overwritten.
          updateFilter([
            target,
            (old: unknown) =>
              !isNil(old) && isValueActive(old, value)
                ? removeActiveValue(old, value)
                : old,
          ])
        } catch {
          // Ignore: editing the query text is still useful even when we
          // can't tell whether it is currently active.
        }
      })()
    },
    [suggestions, loadIntoInput, parseQuery, updateFilter],
  )

  // Reacts to a query sent here for editing from elsewhere (e.g. an active
  // filter badge): loads it into the input, closes the suggestions
  // dropdown and focuses the field. The sender is responsible for removing
  // the corresponding active filter itself; this only consumes the signal
  // so it fires once per edit request.
  useEffect(() => {
    if (isNil(editQuery)) return
    loadIntoInput(editQuery)
    setEditQuery(undefined)
  }, [editQuery, setEditQuery, loadIntoInput])

  // When a suggestion is highlighted with keyboard (not mouse), the text field
  // is changed to that suggestion value. Note that this should not trigger the
  // suggestions etc. and this is why we don't set inputValue.
  const handleHighlight = useCallback(
    (key: string, reason: string) => {
      if (reason === 'keyboard') {
        const suggestion = suggestions[key]?.input
        if (suggestion && inputRef.current) {
          inputRef.current.value = suggestion
        }
      }
    },
    [suggestions],
  )

  // Handle typing events
  const handleInputChange = useCallback(
    (input: string) => {
      setError(undefined)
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
    <Box sx={{width: '100%', display: 'flex', flexDirection: 'column', ...sx}}>
      <Paper sx={{width: '100%', border: 'none'}}>
        <TypedInputText
          open={open}
          onOpenChange={setOpen}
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
          ListboxComponent={ListboxMetainfo as React.ElementType}
          TextFieldProps={{
            variant: 'outlined',
            placeholder: 'Type your query or keyword here',
            label: error || undefined,
            error: !!error,
            InputLabelProps: {shrink: true},
            size: 'medium',
            inputProps: {
              'aria-label': ariaLabel,
            },
          }}
          InputProps={{
            startAdornment: <SearchIcon color='action' sx={{mx: 1}} />,
            endAdornment: (
              <Tooltip title='Search bar syntax help'>
                <HelpButton
                  IconProps={{fontSize: 'small'}}
                  maxWidth='md'
                  fullWidth
                  size='small'
                  heading='Search bar help'
                  content={<SearchBarHelpContent items={helpItems} />}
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
                <TypedMetainfoSuggestion
                  type={suggestions[id].type}
                  input={suggestions[id].input}
                  history={suggestions[id].history}
                  description={suggestions[id].description}
                  onDelete={() => removeSuggestion(suggestions[id].key)}
                  onEdit={() => handleEdit(id)}
                />
              </li>
            )
          }}
        />
      </Paper>
    </Box>
  )
})
SearchBar.displayName = 'SearchBar'

export default SearchBar
