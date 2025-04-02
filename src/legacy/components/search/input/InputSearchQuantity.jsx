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
import {List, ListSubheader} from '@mui/material'
import {makeStyles} from '@mui/styles'
import PropTypes from 'prop-types'
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react'
import {VariableSizeList} from 'react-window'

import {useSuggestions} from '../../../hooks'
import {parseJMESPath} from '../../../utils'
import {MetainfoSuggestion} from '../MetainfoSuggestion'
import {useSearchContext} from '../SearchContext'
import {SuggestionType} from '../SearchSuggestion'
import {InputText} from './InputText'

/**
 * Wrapper around InputText that is specialized in showing search quantity
 * options.
 */
export const InputSearchQuantity = React.memo(
  ({
    label,
    value = '',
    error,
    validate,
    onChange,
    onSelect,
    onAccept,
    onBlur,
    onError,
    optional,
    TextFieldProps,
    InputProps,
    PaperComponent,
    loading,
    disableValidation,
    disableValidateOnSelect,
    aggregatable,
    dtype,
  }) => {
    const query = useMemo(
      () => ({
        input: value,
        aggregatable: aggregatable,
        dtype: dtype,
      }),
      [value, aggregatable, dtype],
    )
    const {id} = useSearchContext()
    const [suggestions, loadingMetainfo] = useSuggestions(query, id)
    const options = useMemo(() => {
      return Object.fromEntries(
        suggestions.map((s) => [s.value.quantity, s.value]),
      )
    }, [suggestions])
    const textProps = useMemo(() => {
      return {
        label,
        ...TextFieldProps,
      }
    }, [label, TextFieldProps])

    // Used to validate the input and raise errors
    const validateFinal = useCallback(
      (value) => {
        if (disableValidation) {
          return {valid: true, error: undefined}
        }
        const empty = !value || value.length === 0
        if (optional && empty) {
          return {valid: true, error: undefined}
        } else if (empty) {
          return {valid: false, error: 'Please specify a value.'}
        }
        if (validate) {
          return validate(value)
        }
        return {valid: true, error: undefined}
      },
      [validate, optional, disableValidation],
    )

    // Handles the selectance of a suggested value
    const handleSelect = useCallback(
      (key) => {
        onSelect?.(key, options[key])
      },
      [onSelect, options],
    )

    return (
      <InputText
        value={value || null}
        error={error}
        onChange={onChange}
        onSelect={handleSelect}
        onAccept={onAccept}
        onBlur={onBlur}
        onError={onError}
        suggestions={Object.keys(options)}
        ListboxComponent={ListboxMetainfo}
        TextFieldProps={textProps}
        PaperComponent={PaperComponent}
        InputProps={InputProps}
        getOptionLabel={(option) => option}
        loading={loading || loadingMetainfo}
        renderOption={(props, id) => {
          return (
            <li {...props} key={props.key}>
              <MetainfoSuggestion
                type={SuggestionType.Name}
                input={options[id].quantity}
                description={options[id].description}
                disableType
              />
            </li>
          )
        }}
        validate={validateFinal}
        disableValidateOnSelect={disableValidateOnSelect}
      />
    )
  },
)

InputSearchQuantity.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
  options: PropTypes.objectOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired, // The value used for matching
      definition: PropTypes.object, // The definition for the metainfo.
      primary: PropTypes.string, // The value shown as primary text, defaults to key.
      secondary: PropTypes.string, // Optional secondary text. Defaults to data type + schema read from definition.
      description: PropTypes.string, // Optional description shown as hover. Defaults to desription read from definition.
      schema: PropTypes.string, // Schema name. Defaults to schema read from searchQuantities.
      dtype: PropTypes.string, // Data type. Defaults to data type read from definition.
      group: PropTypes.string, // Optional group information
    }),
  ),
  error: PropTypes.string,
  validate: PropTypes.func, // Optional custom validation function
  onChange: PropTypes.func,
  onSelect: PropTypes.func,
  onAccept: PropTypes.func,
  onError: PropTypes.func,
  onBlur: PropTypes.func,
  optional: PropTypes.bool, // Set to true if field can be empty
  group: PropTypes.bool, // Set to true if group should be shown
  TextFieldProps: PropTypes.object,
  InputProps: PropTypes.object,
  PaperComponent: PropTypes.any,
  loading: PropTypes.bool,
  disableValidation: PropTypes.bool,
  disableValidateOnSelect: PropTypes.bool,
}

/**
 * Wrapper around InputText which accepts JMESPath syntax for quantities. The
 * allowed quantities are uncontrolled: they are specified by the current
 * SearchContext.
 */
export const InputJMESPath = React.memo(
  React.forwardRef((props, ref) => {
    const {filterData} = useSearchContext()

    // Used to validate the JMESPath input. TODO: This validation may not
    // currently work if filterData does not contain the definitions.
    const validate = useCallback(
      (value) => {
        const {
          quantity,
          path,
          extras,
          error: errorParse,
          schema,
        } = parseJMESPath(value)
        if (errorParse) {
          return {
            valid: false,
            error: 'Invalid JMESPath query, please check your syntax.',
          }
        }
        for (const extra of extras) {
          if (!filterData[extra]) {
            return {
              valid: false,
              error: `The quantity "${extra}" is not available.`,
            }
          }
        }
        if (
          filterData[quantity]?.repeats_section &&
          quantity === path + schema
        ) {
          return {
            valid: false,
            error: `The quantity "${quantity}" is contained in at least one repeatable section. Please use JMESPath syntax to select one or more target sections.`,
          }
        }
        return {valid: true, error: undefined}
      },
      [filterData],
    )

    return (
      <InputSearchQuantity
        validate={validate}
        disableValidateOnSelect
        ref={ref}
        {...props}
      />
    )
  }),
)

/**
 * Custom virtualized list component for displaying metainfo values.
 */
export const ListboxMetainfo = React.forwardRef((props, ref) => {
  const {children, ...other} = props
  const itemSize = 48
  const headerSize = 40
  const itemData = React.Children.toArray(children)
  const itemCount = itemData.length

  // Calculate size of child element.
  const getChildSize = (child) => {
    return React.isValidElement(child) && child.type === ListSubheader
      ? headerSize
      : itemSize
  }

  // Calculates the height of the suggestion box
  const getHeight = () => {
    return itemCount > 8
      ? 8 * itemSize
      : itemData.map(getChildSize).reduce((a, b) => a + b, 0)
  }

  const gridRef = useResetCache(itemCount)

  return (
    <div ref={ref}>
      <OuterElementContext.Provider value={other}>
        <List disablePadding>
          <VariableSizeList
            itemData={itemData}
            height={getHeight() + 2 * LISTBOX_PADDING}
            width='100%'
            ref={gridRef}
            outerElementType={OuterElementType}
            innerElementType='ul'
            itemSize={(index) => getChildSize(itemData[index])}
            overscanCount={5}
            itemCount={itemCount}
          >
            {renderRow}
          </VariableSizeList>
        </List>
      </OuterElementContext.Provider>
    </div>
  )
})

ListboxMetainfo.propTypes = {
  children: PropTypes.node,
}

export const LISTBOX_PADDING = 8
const OuterElementContext = createContext({})

export const OuterElementType = React.forwardRef((props, ref) => {
  const outerProps = useContext(OuterElementContext)
  return <div ref={ref} {...props} {...outerProps} />
})

export const renderGroup = (params) => [
  <ListSubheader key={params.key} component='div'>
    {`${params.group} suggestions`}
  </ListSubheader>,
  params.children,
]

export function useResetCache(data) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current != null) {
      ref.current.resetAfterIndex(0, true)
    }
  }, [data])
  return ref
}

export function renderRow({data, index, style}) {
  return React.cloneElement(data[index], {
    style: {
      ...style,
      top: style.top + LISTBOX_PADDING,
    },
  })
}
