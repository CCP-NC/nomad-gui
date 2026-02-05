import {Button, Card, CardContent, Tooltip} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate, useParams} from '@tanstack/react-router'
import {useCallback, useMemo} from 'react'

import {getArchiveQuery} from '../../api/queries'
import useApi from '../../api/useApi'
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
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import usePermissions from '../../hooks/usePermissions'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section} from '../../utils/metainfo'
import useEntry from './EntryContext'

export default function EntryArchive() {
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
    <PageContent>
      <ErrorBoundary>
        <PageActions
          title={definition?.name}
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
        ></PageActions>
        <Card sx={{width: '100%'}}>
          <CardContent sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
            <SubSectionEditor layout={layout} writable={writable && !preview} />
          </CardContent>
        </Card>
      </ErrorBoundary>
    </PageContent>
  )
}
