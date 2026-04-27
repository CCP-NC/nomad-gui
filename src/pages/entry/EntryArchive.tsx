import {JsonViewer} from '@dataxpdtn/mui-json-viewer'
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate, useParams} from '@tanstack/react-router'
import {useCallback, useMemo, useState} from 'react'

import {getArchiveQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import EditRedo from '../../components/archive/EditRedo'
import EditSave from '../../components/archive/EditSave'
import EditUndo from '../../components/archive/EditUndo'
import PreviewButton from '../../components/archive/PreviewButton'
import {
  SchemaDrawerProvider,
  useSchemaDrawer,
} from '../../components/archive/SchemaDrawerContext'
import {useArchiveProperty} from '../../components/archive/useArchive'
import {parseSectionPath} from '../../components/archive/utils'
import {CardHeader} from '../../components/cards/CardHeader'
import SubSectionEditor from '../../components/editor/SubSectionEditor'
import {LayoutItem} from '../../components/layout/Layout'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import {
  ArchiveIcon,
  ArrowBackIcon,
  CodeIcon,
  SchemaIcon,
} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section} from '../../utils/metainfo'
import {PermissionsData, getPermissions} from '../../utils/permissions'
import useEntry from './EntryContext'

function EntryArchiveInner() {
  const api = useApi()
  const navigate = useNavigate()
  const {entryId, _splat: path} = useParams({strict: false})
  useSuspenseQuery(getArchiveQuery(api!, entryId!, path))
  const archivePath = path || ''
  const {isPage} = useSelect()
  const {index, preview} = useEntry()
  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  const {canWrite} = getPermissions(
    user,
    userGroups,
    index as unknown as PermissionsData,
  )
  const {value, source} = useArchiveProperty<MSectionResponse>(archivePath)
  const definition = value?.m_def as Section
  const schemaDrawer = useSchemaDrawer()
  const [jsonDialogOpen, setJsonDialogOpen] = useState(false)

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
    <PageContent>
      <ErrorBoundary>
        <PageActions
          icon={<ArchiveIcon color='primary' />}
          title='Entry Archive'
          xs={{
            right: (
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
            ),
          }}
          md={{
            right: (
              <>
                {writable && (
                  <>
                    <PreviewButton />
                    <EditUndo />
                    <EditRedo />
                    <EditSave />
                  </>
                )}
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
            ),
          }}
        />
        <Card sx={{width: '100%'}}>
          <CardHeader
            title={definition?.name}
            actions={
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  height: '100%',
                }}
              >
                <Tooltip title='View JSON'>
                  <IconButton
                    size='small'
                    onClick={() => setJsonDialogOpen(true)}
                  >
                    <CodeIcon />
                  </IconButton>
                </Tooltip>
                {definition && schemaDrawer && (
                  <Tooltip title='View section schema'>
                    <IconButton
                      size='small'
                      onClick={() => schemaDrawer.openSchemaDrawer(definition)}
                    >
                      <SchemaIcon fontSize='small' />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            }
          />
          <CardContent sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
            <SubSectionEditor layout={layout} writable={writable && !preview} />
          </CardContent>
        </Card>
        <Dialog
          open={jsonDialogOpen}
          onClose={() => setJsonDialogOpen(false)}
          maxWidth='md'
          fullWidth
        >
          <DialogTitle>JSON Source</DialogTitle>
          <DialogContent>
            <Box
              component='pre'
              sx={{
                overflow: 'auto',
                m: 0,
                p: 1,
                borderRadius: 1,
                bgcolor: 'grey.100',
                fontSize: '0.85rem',
              }}
            >
              <Box
                sx={{
                  backgroundColor: 'theme.palette.background.highlight',
                  borderRadius: 1.5,
                  p: 1.5,
                }}
              >
                <JsonViewer value={source} defaultInspectDepth={1} />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setJsonDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </ErrorBoundary>
    </PageContent>
  )
}

export default function EntryArchive() {
  return (
    <SchemaDrawerProvider>
      <EntryArchiveInner />
    </SchemaDrawerProvider>
  )
}
