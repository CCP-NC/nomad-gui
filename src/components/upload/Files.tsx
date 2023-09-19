import {List, ListItem, ListItemButton, ListItemText} from '@mui/material'
import {Link} from 'wouter'
import {useRouteData} from '../../hooks/useData'
import {Outlet, useRoute} from '../../hooks/useRoute'
import {DirectoryRequest} from '../../models/requestModels'
import {DirectoryResponse} from '../../models/responseModels'

export default function Files() {
  const {relativePath, isLeaf} = useRoute()
  const data = useRouteData<DirectoryRequest, DirectoryResponse>()

  if (!isLeaf) {
    return <Outlet />
  }

  return (
    <List>
      {Object.keys(data)
        .filter((key) => key !== 'm_response')
        .map((name) => {
          return (
            <ListItem key={name} disablePadding>
              <ListItemButton component={Link} to={relativePath(name)}>
                <ListItemText>{name}</ListItemText>
              </ListItemButton>
            </ListItem>
          )
        })}
    </List>
  )
}
