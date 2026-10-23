import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  IconButton,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {useQuery, useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate, useParams} from '@tanstack/react-router'
import {Suspense, useCallback, useDeferredValue, useMemo} from 'react'

import {getArchiveOptions, getSchemaPackageOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import EditActions from '../../components/archive/EditActions'
import {EditProvider} from '../../components/archive/EditProvider'
import {SchemaDrawerProvider} from '../../components/archive/SchemaDrawerContext'
import SchemaPackageView from '../../components/archive/SchemaPackageView'
import {isSchemaPackageValue} from '../../components/archive/SchemaPackageView.utils'
import SectionInspectActions from '../../components/archive/SectionInspectActions'
import {useArchiveProperty} from '../../components/archive/useArchive'
import {parseSectionPath} from '../../components/archive/utils'
import {CardHeader} from '../../components/cards/CardHeader'
import SubSectionEditor from '../../components/editor/SubSectionEditor'
import {SubSectionSchemaSwitcher} from '../../components/editor/SubSectionSchemaSwitcher'
import {useSubSectionSchema} from '../../components/editor/useSubSectionSchema'
import {LayoutItem} from '../../components/layout/Layout'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import {ArrowBackIcon, EditIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section, getSectionLabel} from '../../utils/metainfo'
import ArchiveTree from './ArchiveTree'
import {ArchiveTreeActionsRow} from './ArchiveTreeFrame'
import EntryArchiveLayout from './EntryArchiveLayout'
import {EntryArchiveLoadingContent} from './EntryArchiveLoading'
import EntryArchiveSchemaSelection from './EntryArchiveSchemaSelection'
import EntryViewMenu from './EntryViewMenu'
import useArchiveBasePath from './useArchiveBasePath'
import useArchiveEditable from './useArchiveEditable'
import useTechnicalViewToggle from './useTechnicalViewToggle'

function EntryArchiveHeader({
  writable,
  isSchemaPackage,
  definition,
  archivePath,
  sourceOverride,
  onBack,
  disableBack,
  onChangeSchema,
}: {
  writable: boolean
  isSchemaPackage: boolean
  definition?: Section
  archivePath: string
  sourceOverride?: unknown
  onBack: () => void
  disableBack: boolean
  onChangeSchema?: () => void
}) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <CardHeader
      leading={
        !disableBack && (
          <Tooltip title='Go to parent section'>
            <IconButton
              size='small'
              aria-label='Go to parent section'
              tabIndex={0}
              onClick={onBack}
              sx={{
                bgcolor: 'action.hover',
                '&:hover': {bgcolor: 'action.selected'},
              }}
            >
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
        )
      }
      title={
        <Box
          sx={{display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap'}}
        >
          <Typography variant='h3'>
            {isSchemaPackage
              ? 'Schema Package'
              : (definition && getSectionLabel(definition)) || 'Section'}
          </Typography>
          {onChangeSchema && !isMobile && (
            <Button size='small' onClick={onChangeSchema} sx={{flexShrink: 0}}>
              Change Schema
            </Button>
          )}
        </Box>
      }
      actions={
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            height: '100%',
            flexWrap: 'nowrap',
          }}
        >
          {writable && <EditActions />}
          {writable && (
            <Divider
              orientation='vertical'
              flexItem
              sx={{mx: 0.5, my: 0.5, display: {xs: 'none', sm: 'block'}}}
            />
          )}
          <SectionInspectActions
            path={archivePath}
            definition={isSchemaPackage ? undefined : definition}
            sourceOverride={sourceOverride}
            menuActions={
              onChangeSchema
                ? [
                    {
                      label: 'Change Schema',
                      icon: <EditIcon fontSize='small' />,
                      onClick: onChangeSchema,
                    },
                  ]
                : undefined
            }
          />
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
  const {value, getDefinition, change} =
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
  const {technicalView} = useTechnicalViewToggle()

  // the rules are shared with the archive tree
  const editable = isEditable(archivePath)
  // Preview still exposes pending edits, but other archive branches do not.
  const sectionWritable =
    writable &&
    (archivePath === 'data' || archivePath.startsWith('data/')) &&
    !isSchemaPackage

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

  const canChangeSchema = !isSchemaPackage && schemaState.canSwitchSubtype
  const handleChangeSchema = () => {
    if (schemaState.hasEnteredData) {
      setIsPendingBrowsing(true)
    } else {
      setIsBrowsingSubtype(true)
    }
  }

  return (
    <EditProvider
      enabled={sectionWritable}
      disabled={navigationPending}
      archivePath={archivePath}
    >
      <ErrorBoundary>
        <ArchiveTreeActionsRow>
          <PageActions
            disableWrap
            sx={{minHeight: 48}}
            title='Entry Archive'
            subtitle='Explore and edit the full structured data archive and schema definitions of this entry.'
            xs={{
              right: <EntryViewMenu showLayout={false} />,
            }}
          />
        </ArchiveTreeActionsRow>
        {canChangeSchema && isBrowsingSubtype && (
          <EntryArchiveSchemaSelection schemaState={schemaState} />
        )}
        <Card sx={{width: '100%'}}>
          <EntryArchiveHeader
            writable={sectionWritable}
            isSchemaPackage={isSchemaPackage}
            definition={schemaState.runtimeDefinition || definition}
            archivePath={archivePath}
            sourceOverride={schemaPackage}
            onBack={handleBack}
            disableBack={!archivePath}
            onChangeSchema={
              canChangeSchema && !isBrowsingSubtype
                ? handleChangeSchema
                : undefined
            }
          />
          <CardContent sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
            {isSchemaPackage ? (
              schemaPackageContent
            ) : (
              <SubSectionEditor
                layout={layout}
                writable={sectionWritable && !preview}
                isBrowsing={isBrowsingSubtype}
                onIsBrowsingChange={setIsBrowsingSubtype}
                showSchemaNotice={false}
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
      </ErrorBoundary>
    </EditProvider>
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
