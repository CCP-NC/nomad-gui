import {
  Autocomplete,
  Box,
  Chip,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {useMemo, useState} from 'react'

import {SearchIcon} from '../../components/misc/icons'
import {globalMetainfo} from '../../utils/metainfo'
import {
  SCHEMAS_BASE_PATH,
  type SchemaSearchOption,
  buildSearchIndex,
  getPackagePrefixes,
} from '../../utils/schemaBrowser'

const filledInputSx = {
  '& .MuiOutlinedInput-root': {bgcolor: 'background.paper'},
}

export type SchemaBrowserSearchProps = {
  source: string
  onSourceChange: (source: string) => void
}

export default function SchemaBrowserSearch({
  source,
  onSourceChange,
}: SchemaBrowserSearchProps) {
  const navigate = useNavigate()
  const [inputValue, setInputValue] = useState('')

  const packagePrefixes = useMemo(() => getPackagePrefixes(globalMetainfo), [])
  const sourceOptions = useMemo(
    () => ['all', ...packagePrefixes],
    [packagePrefixes],
  )

  const options = useMemo(
    () => buildSearchIndex(globalMetainfo, source),
    [source],
  )

  return (
    <Stack
      direction={{xs: 'column', md: 'row'}}
      spacing={1.5}
      alignItems={{xs: 'stretch', md: 'flex-start'}}
      sx={{width: '100%'}}
    >
      <Autocomplete
        sx={{flex: 1, minWidth: 0, ...filledInputSx}}
        options={options}
        groupBy={(option) => option.group}
        getOptionLabel={(option) => option.name}
        filterOptions={(opts, state) => {
          const needle = state.inputValue.trim().toLowerCase()
          if (!needle) return opts.slice(0, 50)
          return opts
            .filter(
              (option) =>
                option.name.toLowerCase().includes(needle) ||
                option.secondary.toLowerCase().includes(needle),
            )
            .slice(0, 50)
        }}
        inputValue={inputValue}
        onInputChange={(_, value) => setInputValue(value)}
        value={null}
        onChange={(_, option) => {
          if (!option) return
          const search =
            source && source !== 'all' ? {source} : ({} as {source?: string})
          void navigate({
            to: `${SCHEMAS_BASE_PATH}/${option.path}`,
            search,
          })
          setInputValue('')
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder='Type your keyword here'
            size='small'
            slotProps={{
              input: {
                ...params.InputProps,
                startAdornment: (
                  <>
                    <InputAdornment position='start'>
                      <SearchIcon fontSize='small' />
                    </InputAdornment>
                    {params.InputProps.startAdornment}
                  </>
                ),
              },
            }}
          />
        )}
        renderOption={(props, option) => {
          const {key, ...rest} = props
          return (
            <Box
              component='li'
              key={key}
              {...rest}
              sx={{
                display: 'flex !important',
                alignItems: 'center',
                gap: 1.5,
                py: '8px !important',
              }}
            >
              <Typography
                variant='caption'
                sx={{
                  width: 72,
                  flexShrink: 0,
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  fontSize: '0.65rem',
                }}
              >
                {option.kind}
              </Typography>
              <Box sx={{flex: 1, minWidth: 0}}>
                <Typography
                  variant='body2'
                  sx={{fontFamily: 'monospace', fontWeight: 500}}
                >
                  {option.name}
                </Typography>
                <Typography
                  variant='caption'
                  sx={{color: 'text.secondary', display: 'block'}}
                >
                  {option.secondary}
                </Typography>
              </Box>
              {option.typeLabel && (
                <Chip
                  label={option.typeLabel}
                  size='small'
                  variant='outlined'
                  sx={{fontFamily: 'monospace', flexShrink: 0}}
                />
              )}
            </Box>
          )
        }}
        isOptionEqualToValue={(a, b) => a.key === b.key}
        noOptionsText={
          inputValue.trim()
            ? 'No matching definitions'
            : 'Start typing to search'
        }
      />
      <Autocomplete
        sx={{width: {xs: '100%', md: 220}, flexShrink: 0, ...filledInputSx}}
        options={sourceOptions}
        value={source || 'all'}
        onChange={(_, value) => onSourceChange(value || 'all')}
        disableClearable
        renderInput={(params) => (
          <TextField {...params} label='source' size='small' />
        )}
        getOptionLabel={(option) => option.replace(/parser/g, '')}
      />
    </Stack>
  )
}

export type {SchemaSearchOption}
