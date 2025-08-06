import {Checkbox, FormControlLabel, FormGroup} from '@mui/material'

import useSearchParameter from '../../components/routing/useSearchParameter'
import {TableActions} from '../../components/table/TableActions'
import useAuth from '../../hooks/useAuth'

export default function GroupsTableFilterMenu() {
  const {user} = useAuth()
  const defaultUserId = user?.profile.sub ?? ''
  const [userId, setUserId] = useSearchParameter<string>(
    'user_id',
    defaultUserId,
  )

  return (
    <TableActions>
      <FormGroup row>
        <FormControlLabel
          control={
            <Checkbox
              disabled={!user}
              checked={!!user && userId === defaultUserId}
              onChange={(event) => {
                setUserId(event.target.checked ? defaultUserId : '')
              }}
            />
          }
          label='Only my groups'
        />
      </FormGroup>
    </TableActions>
  )
}
