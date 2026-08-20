import {
  Alert,
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import {useQuery, useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate, useParams} from '@tanstack/react-router'
import {Suspense, useCallback, useMemo, useState} from 'react'

import {getArchiveOptions, getSchemaPackageOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import EditRedo from '../../components/archive/EditRedo'
import EditSave from '../../components/archive/EditSave'
import EditUndo from '../../components/archive/EditUndo'
import PreviewButton from '../../components/archive/PreviewButton'
import {
  SchemaDrawerProvider,
  useSchemaDrawer,
} from '../../components/archive/SchemaDrawerContext'
import SchemaPackageView from '../../components/archive/SchemaPackageView'
import {isSchemaPackageValue} from '../../components/archive/SchemaPackageView.utils'
import {useArchiveProperty} from '../../components/archive/useArchive'
import {parseSectionPath} from '../../components/archive/utils'
import {CardHeader} from '../../components/cards/CardHeader'
import SubSectionEditor from '../../components/editor/SubSectionEditor'
import {SubSectionSchemaSwitcher} from '../../components/editor/SubSectionSchemaSwitcher'
import {useSubSectionSchema} from '../../components/editor/useSubSectionSchema'
import JsonViewer from '../../components/fileviewer/JsonViewer'
import {LayoutItem} from '../../components/layout/Layout'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import {
  ArchiveIcon,
  ArrowBackIcon,
  ArrowDropDownIcon,
  CodeIcon,
  DoneIcon,
  SchemaIcon,
} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import PageTransition from '../../components/page/PageTransition'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section} from '../../utils/metainfo'
import {PermissionsData, getPermissions} from '../../utils/permissions'
import useEntry from './EntryContext'
import TechnicalViewToggle from './TechnicalViewToggle'
import useTechnicalViewToggle from './useTechnicalViewToggle'

export function EntryArchiveLoading() {
  return (
    <PageTransition>
      <PageContent>
        <PageActions
          icon={<ArchiveIcon color='primary' />}
          title='Entry Archive'
        />
        <Card sx={{width: '100%'}}>
          <CardHeader title={<Skeleton width={180} />} />
          <CardContent>
            <Stack spacing={2} sx={{minHeight: 320}}>
              <Skeleton width={220} height={40} />
              <Skeleton variant='rounded' height={240} />
            </Stack>
          </CardContent>
        </Card>
      </PageContent>
    </PageTransition>
  )
}

function EntryArchiveInner() {
  const api = useApi()
  const navigate = useNavigate()
  const {entryId, _splat: path} = useParams({strict: false})
  useSuspenseQuery(getArchiveOptions(api!, entryId!, path))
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
  const {value, source, getDefinition, change} =
    useArchiveProperty<MSectionResponse>(archivePath)
  const definition = value?.m_def as Section
  const isSchemaPackage = isSchemaPackageValue(value)
  const schemaPackageQuery = useQuery({
    ...getSchemaPackageOptions(api!, entryId!),
    enabled: isSchemaPackage,
  })
  const schemaPackage = schemaPackageQuery.data?.definitions
  const schemaPackageContent = schemaPackageQuery.isLoading ? (
    <Box sx={{display: 'flex', justifyContent: 'center', p: 4}}>
      <CircularProgress />
    </Box>
  ) : schemaPackage ? (
    <SchemaPackageView value={schemaPackage} />
  ) : (
    <Alert severity={schemaPackageQuery.isError ? 'error' : 'info'}>
      {schemaPackageQuery.isError
        ? 'Unable to load schema definitions.'
        : 'No schema definitions to display.'}
    </Alert>
  )
  const schemaDrawer = useSchemaDrawer()
  const [jsonDialogOpen, setJsonDialogOpen] = useState(false)
  const {technicalView, onTechnicalViewToggle} = useTechnicalViewToggle()

  // An entry is only editable if the user has the permissions to write to it and the data
  // comes from an ArchiveParser. NOTE: Another alternative would be to recursively check
  // if any of the subsections contains quantities with ELN annotations, but we don't do
  // this here may not have all the full definitions (e.g. YAML schemas), and a recursive
  // check can become expensive.
  const writable = canWrite && isPage && index.parser_name === 'parsers/archive'
  const editable = archivePath.startsWith('data') && writable && !preview

  const {
    isBrowsingSubtype,
    setIsBrowsingSubtype,
    schemaMenuAnchor,
    pendingDefinition,
    setPendingDefinition,
    isPendingBrowsing,
    setIsPendingBrowsing,
    runtimeDefinition,
    inheritingSectionChoices,
    selectedDefinitionRef,
    canSwitchSubtype,
    handleSchemaMenuOpen,
    handleSchemaMenuClose,
    handleSubtypeChoice,
    applySubtypeChange,
    confirmPendingBrowsing,
  } = useSubSectionSchema({
    value,
    getDefinition,
    change,
    canEditSchema: editable && writable && !preview,
    archivePath,
  })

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

  // Keep the existing archive markup indentation stable; this route is a
  // frequently reviewed, large JSX surface and the wrapper is the only change.
  // prettier-ignore
  return (
    <PageTransition key={archivePath}>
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
                {!schemaPackage && (
                  <TechnicalViewToggle
                    technicalView={technicalView}
                    onToggle={onTechnicalViewToggle}
                  />
                )}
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
            title={
              isSchemaPackage ? (
                'Schema Package'
              ) : (
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5}}>
                  <Typography variant='h2'>
                    {runtimeDefinition?.label ||
                      runtimeDefinition?.name ||
                      definition?.label ||
                      definition?.name ||
                      'Section'}
                  </Typography>
                  {canSwitchSubtype &&
                    (isBrowsingSubtype ? (
                      <Chip
                        size='small'
                        label='Browsing'
                        color='info'
                        variant='filled'
                      />
                    ) : null)}
                </Box>
              )
            }
            actions={
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  height: '100%',
                }}
              >
                {!schemaPackage && canSwitchSubtype && (
                  <ButtonGroup size='small' variant='outlined' sx={{mr: 1}}>
                    <Button
                      endIcon={<ArrowDropDownIcon />}
                      onClick={handleSchemaMenuOpen}
                    >
                      Change schema
                    </Button>
                    {isBrowsingSubtype && (
                      <Button
                        color='primary'
                        aria-label='Confirm schema'
                        onClick={() => setIsBrowsingSubtype(false)}
                      >
                        <DoneIcon fontSize='small' />
                      </Button>
                    )}
                  </ButtonGroup>
                )}
                <Tooltip title='View JSON'>
                  <IconButton
                    size='small'
                    onClick={() => setJsonDialogOpen(true)}
                  >
                    <CodeIcon />
                  </IconButton>
                </Tooltip>
                {!isSchemaPackage && runtimeDefinition && schemaDrawer && (
                  <Tooltip title='View section schema'>
                    <IconButton
                      size='small'
                      onClick={() =>
                        schemaDrawer.openSchemaDrawer(runtimeDefinition)
                      }
                    >
                      <SchemaIcon fontSize='small' />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            }
          />
          <CardContent sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
            {isSchemaPackage ? (
              schemaPackageContent
            ) : (
              <SubSectionEditor
                layout={layout}
                writable={writable && !preview}
                isBrowsing={isBrowsingSubtype}
                onIsBrowsingChange={setIsBrowsingSubtype}
                technicalView={technicalView}
              />
            )}
          </CardContent>
        </Card>
        <SubSectionSchemaSwitcher
          schemaMenuAnchor={schemaMenuAnchor}
          onSchemaMenuClose={handleSchemaMenuClose}
          inheritingSectionChoices={inheritingSectionChoices}
          selectedDefinitionRef={selectedDefinitionRef}
          onSubtypeChoice={handleSubtypeChoice}
          pendingDefinition={pendingDefinition}
          isPendingBrowsing={isPendingBrowsing}
          onCloseDialog={() => {
            setPendingDefinition(null)
            setIsPendingBrowsing(false)
          }}
          onConfirmBrowsing={confirmPendingBrowsing}
          onApplyChange={applySubtypeChange}
        />
        <Dialog
          open={jsonDialogOpen}
          onClose={() => setJsonDialogOpen(false)}
          maxWidth='md'
          fullWidth
        >
          <DialogTitle>JSON Source</DialogTitle>
          <DialogContent>
            <JsonViewer
              value={schemaPackage || source}
              defaultInspectDepth={1}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setJsonDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>
        </ErrorBoundary>
      </PageContent>
    </PageTransition>
  )
}

export default function EntryArchive() {
  return (
    <SchemaDrawerProvider>
      <Suspense fallback={<EntryArchiveLoading />}>
        <EntryArchiveInner />
      </Suspense>
    </SchemaDrawerProvider>
  )
}
