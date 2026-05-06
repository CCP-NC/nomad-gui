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
import {Checkbox, FormControlLabel, MenuItem, TextField} from '@mui/material'
import PropTypes from 'prop-types'
import React, {useCallback, useMemo, useState} from 'react'
import {bool, string} from 'yup'

import {DType} from '../../../utils'
import {scales} from '../../plotting/common'
import {useSearchContext} from '../SearchContext'
import {InputSearchQuantity} from '../input/InputSearchQuantity'
import {InputTextField} from '../input/InputText'
import {schemaWidget} from './Widget'
import {WidgetEditDialog, WidgetEditGroup, WidgetEditOption} from './WidgetEdit'

// Predefined in order to not break memoization
const dtypes = new Set([DType.String, DType.Enum])
const queryModes = {
  'and': 'and',
  'or': 'or'
}

/**
 * A dialog that is used to configure a scatter plot widget.
 */
export const WidgetTermsEdit = React.memo((props) => {
  const {id, editing, visible} = props
  const {useSetWidget} = useSearchContext()
  const [settings, setSettings] = useState(props)
  const [errors, setErrors] = useState({})
  const setWidget = useSetWidget(id)
  const hasError = useMemo(() => {
    return (
      Object.values(errors).some((d) => !!d) ||
      !schemaWidgetTerms.isValidSync(settings)
    )
  }, [errors, settings])

  const handleSubmit = useCallback(
    (settings) => {
      setWidget((old) => ({...old, ...settings}))
    },
    [setWidget],
  )

  const handleChange = useCallback(
    (key, value) => {
      setSettings((old) => ({...old, [key]: value}))
    },
    [setSettings],
  )

  const handleError = useCallback(
    (key, value) => {
      setErrors((old) => ({...old, [key]: value}))
    },
    [setErrors],
  )

  const handleClose = useCallback(() => {
    setWidget((old) => ({...old, editing: false}))
  }, [setWidget])

  const handleAccept = useCallback(
    (key, value) => {
      try {
        schemaWidgetTerms.validateSyncAt(key, {[key]: value})
      } catch (e) {
        handleError(key, e.message)
        return
      }
      setErrors((old) => ({...old, [key]: undefined}))
      setSettings((old) => ({...old, [key]: value}))
    },
    [handleError, setSettings],
  )

  const handleEditAccept = useCallback(() => {
    handleSubmit({...settings, editing: false, visible: true})
  }, [handleSubmit, settings])

  return (
    <WidgetEditDialog
      id={id}
      open={editing}
      visible={visible}
      title='Edit terms widget'
      onClose={handleClose}
      onAccept={handleEditAccept}
      error={hasError}
    >
      <WidgetEditGroup title='x axis'>
        <WidgetEditOption>
          <InputSearchQuantity
            label='Search quantity'
            value={settings.search_quantity}
            error={errors.search_quantity}
            onChange={(value) => handleChange('search_quantity', value)}
            onSelect={(value) => handleAccept('search_quantity', value)}
            onError={(value) => handleError('search_quantity', value)}
            dtype={dtypes}
            aggregatable
          />
        </WidgetEditOption>
        <WidgetEditOption>
          <TextField
            select
            fullWidth
            label='Statistics scaling'
            variant='filled'
            value={settings.scale}
            onChange={(event) => {
              handleChange('scale', event.target.value)
            }}
          >
            {Object.keys(scales).map((key) => (
              <MenuItem value={key} key={key}>
                {key}
              </MenuItem>
            ))}
          </TextField>
        </WidgetEditOption>
      </WidgetEditGroup>
      <WidgetEditGroup title='general'>
        <WidgetEditOption>
          <InputTextField
            label='Title'
            fullWidth
            value={settings?.title}
            onChange={(event) => handleChange('title', event.target.value)}
          />
        </WidgetEditOption>
        <WidgetEditOption>
          <TextField
            select
            fullWidth
            label="Query mode"
            variant="filled"
            value={settings.query_mode}
            onChange={(event) => { handleChange('query_mode', event.target.value) }}
          >
            {Object.keys(queryModes).map((key) =>
              <MenuItem value={key} key={key}>{key}</MenuItem>
            )}
          </TextField>
        </WidgetEditOption>
        <WidgetEditOption>
          <FormControlLabel
            control={
              <Checkbox
                checked={settings.show_input}
                onChange={(event, value) => handleChange('show_input', value)}
              />
            }
            label='Show input field'
          />
        </WidgetEditOption>
      </WidgetEditGroup>
    </WidgetEditDialog>
  )
})

WidgetTermsEdit.propTypes = {
  id: PropTypes.string.isRequired,
  editing: PropTypes.bool,
  visible: PropTypes.bool,
  search_quantity: PropTypes.string,
  scale: PropTypes.string,
  nbins: PropTypes.number,
  autorange: PropTypes.bool,
  show_input: PropTypes.bool,
  query_mode: PropTypes.string,
  onClose: PropTypes.func,
}

export const schemaWidgetTerms = schemaWidget.shape({
  search_quantity: string().required('Search quantity is required.'),
  scale: string().required('Scale is required.'),
  show_input: bool(),
  query_mode: string().nullable()
})
