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
import {Chip, IconButton, Tooltip, Typography} from '@mui/material'
import {makeStyles} from '@mui/styles'
import PropTypes from 'prop-types'

import {CloseIcon, EditIcon, HistoryIcon} from '../../../components/misc/icons'
import {getLabel, getSchemaAbbreviation, parseQuantityName} from '../../utils'
import {MetainfoDescription} from './MetainfoDescription'
import {SuggestionType} from './SearchSuggestion'
import {SearchSyntaxes} from './SearchSyntaxes'

/**
 * Displays a suggestion for a metainfo quantity.
 */
export const useSuggestionStyles = makeStyles((theme) => ({
  root: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    '& > *': {
      marginRight: theme.spacing(1),
    },
    '& > *:last-child': {
      marginRight: 0,
    },
    // The delete/edit icons are hidden until the item is hovered. They are
    // not removed from the document with "display: none" in order for the
    // hover to not change the layout which may cause other elements to
    // shift around.
    '& .delete, & .edit': {
      visibility: 'hidden',
    },
    '&:hover .delete, &:hover .edit': {
      visibility: 'visible',
    },
  },
  primary: {
    flexGrow: 1,
    whiteSpace: 'nowrap',
    overflowX: 'scroll',
    '&::-webkit-scrollbar': {
      display: 'none',
    },
    '-ms-overflow-style': 'none',
    scrollbarWidth: 'none',
  },
}))
export const MetainfoSuggestion = ({
  type,
  input,
  description,
  history,
  disableType,
  onDelete,
  onEdit,
}) => {
  const typeTooltip =
    (type === SuggestionType.Name
      ? 'Suggested name for an available filter in this app'
      : SearchSyntaxes[type]?.readme) || ''
  const label =
    (type === SuggestionType.Name
      ? 'name'
      : SearchSyntaxes[type]?.labelShort) || ''
  let primary, schema, descriptionContent
  if (type === SuggestionType.Name) {
    const parsed = parseQuantityName(input)
    primary = parsed.path
    schema = parsed.schema
    descriptionContent = (
      <MetainfoDescription
        quantity={input}
        label={getLabel(primary)}
        description={description}
      />
    )
  } else {
    primary = input
    schema = undefined
    descriptionContent = ''
  }
  const styles = useSuggestionStyles()

  return (
    <div className={styles.root}>
      <Typography className={styles.primary}>
        <Tooltip
          title={descriptionContent}
          placement='right'
          enterDelay={400}
          enterNextDelay={400}
        >
          <span>{primary}</span>
        </Tooltip>
      </Typography>
      {schema ? (
        <Tooltip title={`Definition from ${schema}`}>
          <Chip
            size='small'
            variant='outlined'
            label={getSchemaAbbreviation(schema)}
          />
        </Tooltip>
      ) : null}
      {history ? (
        <Tooltip title='Edit query'>
          <IconButton
            className='edit'
            size='small'
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              onEdit?.()
            }}
          >
            <EditIcon fontSize='small' color='action' />
          </IconButton>
        </Tooltip>
      ) : null}
      {history ? (
        <Tooltip title='Remove from search history'>
          <IconButton
            className='delete'
            size='small'
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              onDelete?.()
            }}
          >
            <CloseIcon fontSize='small' color='action' />
          </IconButton>
        </Tooltip>
      ) : null}
      {history ? (
        <Tooltip title='From search history'>
          <HistoryIcon fontSize='small' color='action' />
        </Tooltip>
      ) : null}
      {!disableType && type && (
        <Tooltip title={typeTooltip}>
          <Chip size='small' label={label} />
        </Tooltip>
      )}
    </div>
  )
}

MetainfoSuggestion.propTypes = {
  type: PropTypes.string,
  path: PropTypes.string,
  schema: PropTypes.string,
  description: PropTypes.string,
  history: PropTypes.bool,
  disableType: PropTypes.bool,
  onDelete: PropTypes.func,
  onEdit: PropTypes.func,
}
