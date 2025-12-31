import {
  Box,
  Button,
  Card,
  CardContent,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate, useParams} from '@tanstack/react-router'
import {useCallback, useMemo} from 'react'

import EditRedo from '../../components/archive/EditRedo'
import EditSave from '../../components/archive/EditSave'
import EditUndo from '../../components/archive/EditUndo'
import PreviewButton from '../../components/archive/PreviewButton'
import {useArchiveProperty} from '../../components/archive/useArchive'
import {parseSectionPath} from '../../components/archive/utils'
import SubSectionEditor from '../../components/editor/SubSectionEditor'
import {LayoutItem} from '../../components/layout/Layout'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import {ArrowBackIcon, CodeIcon} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import {navigationWidth} from '../../constants'
import useApi from '../../hooks/useApi'
import usePermissions from '../../hooks/usePermissions'
import {MSectionResponse} from '../../models/graphResponseModels'
import {getArchiveQuery} from '../../queries/queries'
import {Section} from '../../utils/metainfo'
import useEntry from './EntryContext'

function PreviewSideBar() {
  const theme = useTheme()
  const large = useMediaQuery(theme.breakpoints.up('lg'))
  return <Box sx={{width: large ? `${navigationWidth}px` : 0, minWidth: 0}} />
}

export default function EntrySection() {
  const api = useApi()
  const navigate = useNavigate()
  const {entryId, _splat: path} = useParams({strict: false})
  useSuspenseQuery(getArchiveQuery(api!, entryId!, path))
  const archivePath = path || ''
  const {canWrite} = usePermissions()
  const {isPage} = useSelect()
  const {index, preview} = useEntry()
  const {value} = useArchiveProperty<MSectionResponse>(archivePath)
  const definition = value?.m_def as Section

  // An entry is only editable if the user has the permissions to write to it and the data
  // comes from an ArchiveParser. NOTE: Another alternative would be to recursively check
  // if any of the subsections contains quantities with ELN annotations, but we don't do
  // this here may not have all the full definitions (e.g. YAML schemas), and a recursive
  // check can become expensive.
  const writable = canWrite && isPage
  const editable =
    archivePath.startsWith('data') && index.parser_name === 'parsers/archive'

  const layout = useMemo<LayoutItem>(
    () => ({
      type: 'sub_section',
      property: archivePath,
      editable: editable,
    }),
    [archivePath, editable],
  )

  const handleBack = useCallback(() => {
    const parts = parseSectionPath(`${archivePath}`)
    const parentPath = parts[parts.length - 2]?.path || ''
    // TODO: For some reason scroll restoration is not working here. Works fine when
    // navigating back with router history.
    navigate({to: `../${parentPath}`})
  }, [navigate, archivePath])

  return (
    <ErrorBoundary>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          gap: 2,
          width: '100%',
          height: '100%',
        }}
      >
        <Box sx={{flex: 1, paddingRight: 2, width: '100%', minWidth: 0}}>
          <TableActions
            title={<PageTitle title={definition?.name} sx={{mt: 0, mb: 0}} />}
            secondaryActions={
              <>
                {writable && (
                  <>
                    <PreviewButton />
                    <EditUndo />
                    <EditRedo />
                    <EditSave />
                  </>
                )}
                <Tooltip title='View JSON'>
                  <Button variant='outlined'>
                    <CodeIcon />
                  </Button>
                </Tooltip>
                <Tooltip title='Go to parent section'>
                  <span>
                    <Button
                      variant='outlined'
                      onClick={handleBack}
                      disabled={path === ''}
                    >
                      <ArrowBackIcon />
                    </Button>
                  </span>
                </Tooltip>
              </>
            }
          ></TableActions>
          <Card sx={{width: '100%'}}>
            <CardContent
              sx={{display: 'flex', flexDirection: 'column', gap: 2}}
            >
              <SubSectionEditor
                layout={layout}
                writable={writable && !preview}
              />
            </CardContent>
          </Card>
        </Box>
        <PreviewSideBar />
      </Box>
    </ErrorBoundary>
  )
}
