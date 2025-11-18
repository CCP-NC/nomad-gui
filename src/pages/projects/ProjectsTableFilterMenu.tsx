import {Checkbox, FormControlLabel, FormGroup} from '@mui/material'

import useSearchParameter from '../../components/routing/useSearchParameter'
import {TableActions} from '../../components/table/TableActions'

export default function ProjectsTableFilterMenu() {
  // TODO: Currently disabled until we support filtering by project ownership
  // const [owned, setOwned] = useSearchParameter<boolean>('owned', true)
  // const [shared, setShared] = useSearchParameter<boolean>('shared', true)
  const [editableOnly, setEditableOnly] = useSearchParameter<boolean>(
    'editable_only',
    false,
  )
  const [processing, setProcessing] = useSearchParameter<boolean>(
    'processing',
    false,
  )

  return (
    <TableActions>
      <FormGroup row>
        {/* <FormControlLabel
          control={
            <Checkbox
              checked={owned}
              onChange={(event) => setOwned(event.target.checked)}
            />
          }
          label='Created by you'
        />
        <FormControlLabel
          sx={{mr: 4}}
          control={
            <Checkbox
              checked={shared}
              onChange={(event) => setShared(event.target.checked)}
            />
          }
          label='Shared with you'
        /> */}
        <FormControlLabel
          control={
            <Checkbox
              checked={editableOnly}
              onChange={(event) => setEditableOnly(event.target.checked)}
            />
          }
          label='Only editable'
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={processing}
              onChange={(event) => setProcessing(event.target.checked)}
            />
          }
          label='Only failed or processing'
        />
      </FormGroup>
    </TableActions>
  )
}
