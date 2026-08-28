import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogProps,
  DialogTitle,
} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useMemo} from 'react'

import {getAppOptions} from '../../../api/appQueries'
import useApi from '../../../api/useApi'
import {SectionSelectOptions} from '../../navigation/useSelect'
import {SearchContext} from '../../search/SearchContext'
import {ReferenceSelectDialogContent} from './ReferenceSelectDialogContent'

type ReferenceSelectDialogProps = {
  initialPath: string
  open: boolean
  selectOptions: SectionSelectOptions
  title?: string
  onCancel?: () => void
  onSelect?: (selectedPath: string) => void
} & Omit<DialogProps, 'onClose' | 'open' | 'onSelect'>

const REFERENCE_PROCESSED_FILTER_KEY = '__reference_processed__'
const REFERENCE_SECTION_DEF_FILTER_KEY = '__reference_section_definition__'

export default function ReferenceSelectDialog(
  props: ReferenceSelectDialogProps,
) {
  'use no memo'
  const {
    initialPath,
    open,
    selectOptions,
    title,
    onCancel,
    onSelect,
    ...dialogProps
  } = props

  const api = useApi()
  const {data: appConfig} = useSuspenseQuery(getAppOptions(api, 'entries'))

  const currentUploadId = useMemo(() => {
    const match = initialPath.match(/\/uploads\/([^/]+)\/archive\//)
    return match?.[1]
  }, [initialPath])

  const referenceSearchQuantities = useMemo(() => {
    const searchQuantities = appConfig?.searchQuantities || {}
    const syntheticFilters = {
      [REFERENCE_PROCESSED_FILTER_KEY]: {
        multiple: false,
        deserializer: (value: unknown) => value,
        serializerExact: (value: unknown) => value,
        serializerPretty: (value: unknown) => value,
        requestQuantity: 'processed',
        default: true,
      },
      [REFERENCE_SECTION_DEF_FILTER_KEY]: {
        multiple: true,
        deserializer: (value: unknown) => value,
        serializerExact: (value: unknown) => value,
        serializerPretty: (value: unknown) => value,
        requestQuantity: 'section_defs.definition_qualified_name',
        queryMode: 'all',
      },
    }
    return {
      ...searchQuantities,
      ...syntheticFilters,
    }
  }, [appConfig?.searchQuantities])

  const filtersLocked = useMemo(() => {
    const qualifiedName = selectOptions.sectionQualifiedName
    if (!qualifiedName) return {}
    return {
      [REFERENCE_SECTION_DEF_FILTER_KEY]: [qualifiedName],
    }
  }, [selectOptions.sectionQualifiedName])

  if (!open) {
    return null
  }

  return (
    <Dialog open onClose={onCancel} fullWidth maxWidth='xl' {...dialogProps}>
      {title && <DialogTitle>{title}</DialogTitle>}
      <DialogContent
        sx={{
          p: 0,
          borderTop: '1px solid',
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          height: '80vh',
          display: 'flex',
          flexDirection: 'column',
          overflowX: 'hidden',
          overflowY: 'auto',
        }}
      >
        {appConfig && (
          <SearchContext
            initialSearchQuantities={referenceSearchQuantities}
            initialPagination={appConfig.app.pagination}
            initialColumns={appConfig.app.columns}
            initialQuery={{}}
            initialFiltersLocked={filtersLocked}
            initialFilterAbbreviations={{
              filterAbbreviations: {},
              filterFullnames: {},
            }}
          >
            <ReferenceSelectDialogContent
              open={open}
              onSelect={onSelect}
              initialPath={initialPath}
              selectOptions={selectOptions}
              currentUploadId={currentUploadId}
            />
          </SearchContext>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} title='Cancel'>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  )
}
