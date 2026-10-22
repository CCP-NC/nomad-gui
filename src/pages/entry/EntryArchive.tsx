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
  ListItemIcon,
  ListItemText,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material'
import {useQuery, useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate, useParams} from '@tanstack/react-router'
import {Suspense, useCallback, useDeferredValue, useMemo, useState} from 'react'

import {getArchiveOptions, getSchemaPackageOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {EditProvider} from '../../components/archive/EditProvider'
import EditRedo from '../../components/archive/EditRedo'
import EditSave from '../../components/archive/EditSave'
import EditUndo from '../../components/archive/EditUndo'
import PreviewButton, {
  PreviewMenuItem,
} from '../../components/archive/PreviewButton'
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
import {useSchemaConfirmationFocus} from '../../components/editor/sectionCreationFocus'
import {useSubSectionSchema} from '../../components/editor/useSubSectionSchema'
import JsonViewer from '../../components/fileviewer/JsonViewer'
import {LayoutItem} from '../../components/layout/Layout'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import {
  ArrowBackIcon,
  ArrowDropDownIcon,
  CodeIcon,
  DoneIcon,
  SchemaIcon,
} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section, getSectionLabel} from '../../utils/metainfo'
import ArchiveTree from './ArchiveTree'
import {ArchiveTreeActionsRow} from './ArchiveTreeFrame'
import EntryArchiveLayout from './EntryArchiveLayout'
import {EntryArchiveLoadingContent} from './EntryArchiveLoading'
import TechnicalViewToggle, {TechnicalViewMenuItem} from './TechnicalViewToggle'
import useArchiveBasePath from './useArchiveBasePath'
import useArchiveEditable from './useArchiveEditable'
import useTechnicalViewToggle from './useTechnicalViewToggle'

function EntryArchiveActions({
  archivePath,
  navigationPending,
  writable,
  hasSchemaPackage,
  technicalView,
  onTechnicalViewToggle,
  onBack,
  disableBack,
}: {
  archivePath: string
  navigationPending: boolean
  writable: boolean
  hasSchemaPackage: boolean
  technicalView: boolean
  onTechnicalViewToggle: () => void
  onBack: () => void
  disableBack: boolean
}) {
  return (
    <ArchiveTreeActionsRow>
      <EditProvider
        enabled={writable}
        disabled={navigationPending}
        archivePath={archivePath}
      >
        <PageActions
          sx={{minHeight: 48}}
          xs={{
            right: writable && (
              <>
                <EditUndo />
                <EditRedo />
                <EditSave />
              </>
            ),
            menu: (
              <>
                {!hasSchemaPackage && (
                  <TechnicalViewMenuItem
                    technicalView={technicalView}
                    onToggle={onTechnicalViewToggle}
                  />
                )}
                {writable && <PreviewMenuItem />}
                <MenuItem onClick={onBack} disabled={disableBack}>
                  <ListItemIcon>
                    <ArrowBackIcon fontSize='small' />
                  </ListItemIcon>
                  <ListItemText>Go to parent section</ListItemText>
                </MenuItem>
              </>
            ),
          }}
          sm={{
            right: (
              <>
                {!hasSchemaPackage && (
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
                      onClick={onBack}
                      disabled={disableBack}
                    >
                      <ArrowBackIcon />
                    </Button>
                  </span>
                </Tooltip>
              </>
            ),
          }}
        />
      </EditProvider>
    </ArchiveTreeActionsRow>
  )
}

function EntryArchiveHeader({
  isSchemaPackage,
  hasSchemaPackage,
  definition,
  schemaState,
  onViewJson,
}: {
  isSchemaPackage: boolean
  hasSchemaPackage: boolean
  definition?: Section
  schemaState: ReturnType<typeof useSubSectionSchema>
  onViewJson: () => void
}) {
  const {
    runtimeDefinition,
    canSwitchSubtype,
    isBrowsingSubtype,
    setIsBrowsingSubtype,
    handleSchemaMenuOpen,
  } = schemaState
  const schemaDrawer = useSchemaDrawer()
  const confirmSchemaRef = useSchemaConfirmationFocus(isBrowsingSubtype)

  return (
    <CardHeader
      title={
        isSchemaPackage ? (
          'Schema Package'
        ) : (
          <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5}}>
            <Typography variant='h3'>
              {(runtimeDefinition && getSectionLabel(runtimeDefinition)) ||
                (definition && getSectionLabel(definition)) ||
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
          {!hasSchemaPackage && canSwitchSubtype && (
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
                  ref={confirmSchemaRef}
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
              aria-label='View JSON'
              tabIndex={0}
              onClick={() => onViewJson()}
            >
              <CodeIcon />
            </IconButton>
          </Tooltip>
          {!isSchemaPackage && runtimeDefinition && schemaDrawer && (
            <Tooltip title='View section schema'>
              <IconButton
                size='small'
                aria-label='View section schema'
                tabIndex={0}
                onClick={() => schemaDrawer.openSchemaDrawer(runtimeDefinition)}
              >
                <SchemaIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      }
    />
  )
}

function EntryArchiveInner({
  entryId,
  archivePath,
  basePath,
  navigationPending,
}: {
  entryId: string
  archivePath: string
  basePath: string
  navigationPending: boolean
}) {
  const api = useApi()
  const navigate = useNavigate()
  useSuspenseQuery(getArchiveOptions(api, entryId, archivePath))
  const {writable, preview, isEditable} = useArchiveEditable()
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
  const [jsonDialogOpen, setJsonDialogOpen] = useState(false)
  const {technicalView, onTechnicalViewToggle} = useTechnicalViewToggle()

  // the rules are shared with the archive tree
  const editable = isEditable(archivePath)

  const schemaState = useSubSectionSchema({
    value,
    getDefinition,
    change,
    canEditSchema: editable && writable && !preview,
    archivePath,
  })
  const {
    isBrowsingSubtype,
    setIsBrowsingSubtype,
    schemaMenuAnchor,
    pendingDefinition,
    setPendingDefinition,
    isPendingBrowsing,
    setIsPendingBrowsing,
    inheritingSectionChoices,
    selectedDefinitionRef,
    handleSchemaMenuClose,
    handleSubtypeChoice,
    applySubtypeChange,
    confirmPendingBrowsing,
  } = schemaState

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
    navigate({to: `${basePath}/${parentPath}`})
  }, [navigate, archivePath, basePath])

  return (
    <>
      <ErrorBoundary>
        <EntryArchiveActions
          archivePath={archivePath}
          navigationPending={navigationPending}
          writable={writable}
          hasSchemaPackage={!!schemaPackage}
          technicalView={technicalView}
          onTechnicalViewToggle={onTechnicalViewToggle}
          onBack={handleBack}
          disableBack={archivePath === ''}
        />
        <Card sx={{width: '100%'}}>
          <EntryArchiveHeader
            isSchemaPackage={isSchemaPackage}
            hasSchemaPackage={!!schemaPackage}
            definition={definition}
            schemaState={schemaState}
            onViewJson={() => setJsonDialogOpen(true)}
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
    </>
  )
}

function EntryArchivePage({
  entryId,
  path,
  basePath,
}: {
  entryId: string
  path: string
  basePath: string
}) {
  // Keep the last section visible if rendering the next path suspends. The
  // tree follows the requested path immediately and stays interactive.
  const displayedPath = useDeferredValue(path)
  const navigationPending = displayedPath !== path

  return (
    <SchemaDrawerProvider>
      <EntryArchiveLayout
        tree={
          // The tree loads its own data, independently of the section.
          <ArchiveTree entryId={entryId} path={path} basePath={basePath} />
        }
      >
        <Box aria-busy={navigationPending}>
          {/* React 18 requires a string for the native inert attribute. */}
          <div {...(navigationPending ? {inert: ''} : {})}>
            <Suspense fallback={<EntryArchiveLoadingContent />}>
              <EntryArchiveInner
                entryId={entryId}
                archivePath={displayedPath}
                basePath={basePath}
                navigationPending={navigationPending}
              />
            </Suspense>
          </div>
        </Box>
      </EntryArchiveLayout>
    </SchemaDrawerProvider>
  )
}

export default function EntryArchive() {
  const {entryId, _splat: path} = useParams({strict: false})
  const basePath = useArchiveBasePath()
  return (
    <EntryArchivePage
      key={entryId}
      entryId={entryId!}
      path={path || ''}
      basePath={basePath}
    />
  )
}
