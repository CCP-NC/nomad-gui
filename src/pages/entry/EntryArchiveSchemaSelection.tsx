import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  Stack,
  Typography,
} from '@mui/material'

import {useSchemaConfirmationFocus} from '../../components/editor/sectionCreationFocus'
import type {useSubSectionSchema} from '../../components/editor/useSubSectionSchema'
import {getDefinitionChoiceLabel} from '../../components/editor/utils'
import {ArrowDropDownIcon, DoneIcon} from '../../components/misc/icons'

export default function EntryArchiveSchemaSelection({
  schemaState,
}: {
  schemaState: ReturnType<typeof useSubSectionSchema>
}) {
  const {
    runtimeDefinition,
    isBrowsingSubtype,
    setIsBrowsingSubtype,
    schemaMenuAnchor,
    handleSchemaMenuOpen,
  } = schemaState
  const confirmSchemaRef = useSchemaConfirmationFocus(isBrowsingSubtype)
  const schemaLabel = runtimeDefinition
    ? getDefinitionChoiceLabel(runtimeDefinition)
    : 'Choose schema'

  return (
    <Alert
      severity='info'
      role='region'
      aria-label='Section schema'
      sx={{
        mb: 2,
        color: 'text.primary',
        '& .MuiAlert-message': {
          width: '100%',
          minWidth: 0,
          overflow: 'visible',
        },
      }}
    >
      <AlertTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexWrap: 'wrap',
          fontWeight: 700,
        }}
      >
        Section schema
        <Chip size='small' label='Browsing' color='info' />
      </AlertTitle>
      <Typography sx={{mb: 2}}>
        Pick a schema to preview its fields. Fields are read-only until you
        confirm.
      </Typography>
      <Stack direction='row' gap={1} useFlexGap flexWrap='wrap'>
        <Button
          variant='outlined'
          color='inherit'
          aria-label='Change schema'
          aria-haspopup='menu'
          aria-expanded={!!schemaMenuAnchor}
          endIcon={<ArrowDropDownIcon />}
          onClick={handleSchemaMenuOpen}
          sx={{
            bgcolor: 'background.paper',
            borderColor: 'divider',
            color: 'text.primary',
            textTransform: 'none',
            fontWeight: 400,
            justifyContent: 'space-between',
            minWidth: 0,
            flex: {xs: '1 1 160px', sm: '0 1 280px'},
          }}
        >
          <Box
            component='span'
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {schemaLabel}
          </Box>
        </Button>
        <Button
          variant='contained'
          aria-label='Confirm schema'
          ref={confirmSchemaRef}
          startIcon={<DoneIcon />}
          onClick={() => setIsBrowsingSubtype(false)}
        >
          Confirm
        </Button>
      </Stack>
    </Alert>
  )
}
