import {Box, Tooltip} from '@mui/material'
import {useRouter} from '@tanstack/react-router'

import CopyToClipboard from '../../components/misc/CopyToClipboard'
import {HelpIcon} from '../../components/misc/icons'
import ControlledDataTable from '../../components/table/ControlledDataTable'
import useEntryReferences from '../../hooks/useEntryReferences'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'

type UploadFileRow = DirectoryResponseWithName & FileResponseWithName

type Props = {
  /**
   * Title to show above the table
   */
  title: string
  /**
   * Optional tooltip to show next to the title
   */
  tooltip?: string
  /**
   * List of files (can be entries or not). The component will either show the entries in these rows or the broken references for these entries based on the mode.
   */
  rows: UploadFileRow[]
  /**
   * Mode to show either the entries exisisting in the rows or broken references. If set to 'show-references', it will fetch the broken references for the entries in the rows.
   */
  mode: 'show-entries' | 'show-references'
}

/**
 * Component to preview either the entries in the provided rows or the broken references for those entries. Specially useful in scenarios where files are being deleted or modified, and there's a need to inform users about potential impacts on associated entries.
 * if mode is 'show-entries', it will display the entries in the rows.
 * if mode is 'show-references', it will fetch and display the broken references for the entries in the rows.
 * If there are no entries or broken references to show, it will return null.
 */
const ProjectFilesEntryActionPreview = ({
  rows,
  title,
  tooltip,
  mode,
}: Props) => {
  const router = useRouter()
  const entries = rows.filter((row) => row.entry?.entry_id)
  const entryIdsToBeChecked =
    mode === 'show-references'
      ? entries.map((e) => e.entry!.entry_id as string)
      : []
  const brokenEntries = useEntryReferences(entryIdsToBeChecked)
  if (mode === 'show-entries' && entries.length === 0) {
    return null
  }
  if (mode === 'show-references' && brokenEntries.length === 0) {
    return null
  }

  return (
    <Box marginBottom={2}>
      <Box marginY={1} display='flex' gap={1}>
        {title}
        {tooltip && (
          <Tooltip title={tooltip}>
            <HelpIcon />
          </Tooltip>
        )}
      </Box>
      <ControlledDataTable
        paginationType='none'
        data={
          mode === 'show-entries'
            ? entries
            : (brokenEntries as unknown as UploadFileRow[])
        }
        toolbarCustomActions={() => null}
        columns={[
          {
            header: 'Main File',
            accessorKey: mode === 'show-entries' ? 'name' : 'mainfile',
            enableSorting: false,
          },
          {
            header: 'Upload ID',
            accessorKey:
              mode === 'show-entries' ? 'entry.upload_id' : 'upload_id',
            grow: true,
            enableSorting: false,
            Cell: (props) => (
              <Box sx={{display: 'flex', gap: 1, alignItems: 'center'}}>
                <Tooltip title='The persistent and globally unique identifier for the project of the entry'>
                  <a
                    href={
                      router.buildLocation({
                        to: '/projects/$projectId',
                        params: {projectId: props.cell.getValue() as string},
                      }).href
                    }
                    target='_blank'
                    rel='noreferrer'
                  >
                    {props.cell.getValue() as string}
                  </a>
                </Tooltip>
                <CopyToClipboard value={props.cell.getValue() as string} />
              </Box>
            ),
          },
        ]}
        pagination={{
          page: 0,
          page_size: 5,
          total: 1,
          order: 'asc',
          order_by: 'name',
        }}
      />
    </Box>
  )
}

export default ProjectFilesEntryActionPreview
