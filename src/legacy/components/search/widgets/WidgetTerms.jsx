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
import clsx from 'clsx'
import PropTypes from 'prop-types'
import React, {useState, useCallback, useMemo, useLayoutEffect} from 'react'
import {useResizeDetector} from 'react-resize-detector'

import {ActionSelect} from '../../Actions'
import {scales} from '../../plotting/common'
import {useSearchContext} from '../SearchContext'
import {inputItemHeight} from '../input/InputItem'
import InputTerms from '../input/InputTerms'
import {Widget} from './Widget'

/**
 * Displays a terms widget.
 */
const headerHeight = 48
const paginationHeight = 38
export const WidgetTerms = React.memo(
  ({
    id,
    title,
    description,
    search_quantity,
    scale,
    show_input,
    query_mode,
    className
  }) => {
    const {useSetWidget} = useSearchContext()
    const {height, ref} = useResizeDetector()
    const [validHeight, setValidHeight] = useState()
    const setWidget = useSetWidget(id)

    // The latest valid size is stored and used, since upon the changing route,
    // the size of the component goes to zero causing unwanted flickering.
    useLayoutEffect(() => {
      if (height) {
        setValidHeight(height)
      }
    }, [height])

    // Determine the number of items that fit into the widget
    const nOptions = useMemo(
      () =>
        Math.max(
          Math.floor(
            (validHeight - headerHeight - paginationHeight) / inputItemHeight,
          ),
          1,
        ),
      [validHeight],
    )

    const handleEdit = useCallback(() => {
      setWidget((old) => {
        return {...old, editing: true}
      })
    }, [setWidget])

    const handleChangeScale = useCallback(
      (value) => {
        setWidget((old) => {
          return {...old, scale: value}
        })
      },
      [setWidget],
    )

    return (
      <Widget
        id={id}
        quantity={search_quantity}
        title={title}
        description={description}
        onEdit={handleEdit}
        className={clsx(className)}
        actions={
          <ActionSelect
            value={scale}
            options={scales}
            tooltip='Statistics scaling'
            onChange={handleChangeScale}
          />
        }
      >
        <Box
          ref={ref}
          sx={{height: '100%', overflowY: 'auto', paddingRight: '0.5rem'}}
        >
          {validHeight && (
            <InputTerms
              searchQuantity={search_quantity}
              options={nOptions}
              showInput={show_input}
              showHeader={false}
              visible={true}
              queryMode={query_mode}
            />
          )}
        </Box>
      </Widget>
    )
  },
)

WidgetTerms.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string,
  description: PropTypes.string,
  search_quantity: PropTypes.string,
  nbins: PropTypes.number,
  scale: PropTypes.string,
  autorange: PropTypes.bool,
  show_input: PropTypes.bool,
  query_mode: PropTypes.string,
  className: PropTypes.string,
}
