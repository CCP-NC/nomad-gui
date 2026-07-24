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
import {Box, List, ListItemText, ListSubheader} from '@mui/material'
import {isNil} from 'lodash-es'
import React, {
  createContext,
  HTMLAttributes,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react'
import {VariableSizeList} from 'react-window'

import {InputText} from '../../legacy/components/search/input/InputText'
import {parse} from '../../legacy/components/units/common'
import {getSuggestions} from '../../legacy/utils'
import {unitMap} from './units'

export interface UnitInputProps {
  value?: string
  error?: string
  label?: string
  dimension?: string | null
  options?: Record<string, {group?: unknown}>
  onChange?: (value: string) => void
  onAccept?: (value: string) => void
  onSelect?: (value: string) => void
  onBlur?: () => void
  onError?: (error?: string) => void
  disabled?: boolean
  disableGroup?: boolean
  optional?: boolean
}

interface FinalOption {
  key: string
  primary: string
  secondary?: string
  dimension?: string
  unit: unknown
}

interface InputTextProps {
  value?: string
  error?: string
  onChange?: (value: string) => void
  onAccept?: (value: string, data?: unknown) => void
  onSelect?: (value: string) => void
  onError?: (error?: string) => void
  TextFieldProps?: {
    label?: string
    disabled?: boolean
  }
  suggestions?: string[]
  ListboxComponent?: React.ElementType
  groupBy?: (option: string) => string | undefined
  renderGroup?: (params: {
    key?: React.Key
    group?: React.ReactNode
    children?: React.ReactNode
  }) => React.ReactNode
  getOptionLabel?: (option: string) => string
  filterOptions?: (
    options: string[],
    state: {inputValue: string},
  ) => string[]
  renderOption?: (
    props: HTMLAttributes<HTMLLIElement> & {key: React.Key},
    option: string,
  ) => React.ReactNode
  validate?: (value: string) => {
    valid: boolean
    error?: string
    data?: unknown
  }
  disableClearable?: boolean
  suggestAllOnFocus?: boolean
  showOpenSuggestions?: boolean
}

const TypedInputText = InputText as unknown as React.ComponentType<InputTextProps>

/**
 * Wrapper around InputText that is specialized in showing unit options.
 */
export const UnitInput: React.FC<UnitInputProps> = React.memo(
  function UnitInput({
    value,
    error,
    onChange,
    onAccept,
    onSelect,
    onError,
    dimension,
    options,
    disabled,
    label,
    disableGroup,
    optional,
  }) {
    // Predefine all option objects, all option paths and also pre-tokenize the
    // options for faster matching.
    const {keys, filter, finalOptions} = useMemo(() => {
      const finalOptions: Record<string, FinalOption> = {}
      Object.entries(unitMap)
        .filter(([, unit]) => (dimension ? unit.dimension === dimension : true))
        .forEach(([key, unit]) => {
          const unitAbbreviation = unit.abbreviation
            ? ` (${unit.abbreviation})`
            : ''
          finalOptions[key] = {
            key: key,
            primary: `${unit.label}${unitAbbreviation}`,
            secondary: unit.aliases?.slice(1).join(', '),
            dimension: unit.dimension,
            unit: unit,
          }
        })
      const keys = Object.keys(finalOptions)
      const {filter} = getSuggestions(keys, 0) as {
        filter: (input: string) => string[]
      }
      return {keys, filter, finalOptions}
    }, [dimension])

    const validate = useCallback(
      (val: string) => {
        if (isNil(val) || val?.trim?.() === '') {
          if (optional) {
            return {valid: true}
          } else {
            return {valid: false, error: 'Please specify a value'}
          }
        }
        const {error, unit} = parse(val, {dimension: dimension || undefined, requireUnit: true})
        return {valid: !error, error, data: unit}
      },
      [optional, dimension],
    )

    // Revalidate input when dimension changes
    useEffect(() => {
      if (!value) return
      const {error} = validate(value)
      if (error) {
        onError?.(error)
      }
    }, [dimension, value, validate, onError])

    // Used to filter the shown options based on input
    const filterOptions = useCallback(
      (_opt: string[], {inputValue}: {inputValue: string}) => {
        let filtered = filter(inputValue)
        if (!disableGroup && options) {
          filtered = filtered.sort((a: string, b: string) =>
            (options[a]?.group as unknown as string) > (options[b]?.group as unknown as string) ? 1 : -1,
          )
        }
        return filtered
      },
      [disableGroup, filter, options],
    )

    return (
      <TypedInputText
        value={value}
        TextFieldProps={{label, disabled}}
        error={error}
        onChange={onChange}
        onSelect={onSelect}
        onAccept={onAccept}
        onError={onError}
        validate={validate}
        disableClearable
        suggestAllOnFocus
        showOpenSuggestions
        suggestions={keys}
        ListboxComponent={ListboxUnit}
        groupBy={
          disableGroup ? undefined : (key: string) => finalOptions?.[key]?.dimension
        }
        renderGroup={disableGroup ? undefined : renderGroup}
        getOptionLabel={(option: string) => option}
        filterOptions={filterOptions}
        renderOption={(props, key) => {
          const option = finalOptions[key]
          return (
            <li {...props} key={props.key}>
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'stretch',
                }}
              >
                <ListItemText
                  primary={option?.primary || option?.key || key}
                  secondary={option?.secondary}
                  sx={{
                    flexGrow: 1,
                    overflowX: 'scroll',
                    '&::-webkit-scrollbar': {
                      display: 'none',
                    },
                    '-ms-overflow-style': 'none',
                    scrollbarWidth: 'none',
                  }}
                  primaryTypographyProps={{sx: {whiteSpace: 'nowrap'}}}
                  secondaryTypographyProps={{sx: {whiteSpace: 'nowrap'}}}
                />
              </Box>
            </li>
          )
        }}
      />
    )
  },
)

export default UnitInput

/**
 * Custom virtualized list component for displaying unit values.
 */
const ListboxUnit = React.forwardRef<HTMLDivElement, {children?: React.ReactNode}>(
  function ListboxUnit(props, ref) {
    const {children, ...other} = props
    const itemSize = 64
    const headerSize = 40
    const itemData = React.Children.toArray(children).filter(
      (child): child is React.ReactElement => React.isValidElement(child),
    )
    const itemCount = itemData.length

    // Calculate size of child element.
    const getChildSize = (child: React.ReactNode) => {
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
  },
)

const LISTBOX_PADDING = 8
const OuterElementContext = createContext({})

const OuterElementType = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function OuterElementType(props, ref) {
    const outerProps = useContext(OuterElementContext)
    return <div ref={ref} {...props} {...outerProps} />
  },
)

const renderGroup = (params: {key?: React.Key; group?: React.ReactNode; children?: React.ReactNode}) => [
  <ListSubheader key={params.key} component='div'>
    {params.group}
  </ListSubheader>,
  params.children,
]

function useResetCache(data: number) {
  const ref = useRef<VariableSizeList>(null)
  useEffect(() => {
    if (ref.current != null) {
      ref.current.resetAfterIndex(0, true)
    }
  }, [data])
  return ref
}

function renderRow({data, index, style}: {data: React.ReactElement[]; index: number; style: React.CSSProperties}) {
  return React.cloneElement(data[index], {
    style: {
      ...style,
      top: (style.top as number) + LISTBOX_PADDING,
    },
  })
}
