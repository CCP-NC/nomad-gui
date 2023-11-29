import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Link,
} from '@mui/material'
import React, {PropsWithChildren, useCallback, useState} from 'react'

import {LoadingIndicator} from '../../components/app/App'
import NavItem from '../../components/navigation/NavItem'
import Page from '../../components/page/Page'
import MemoryRouter from '../../components/routing/MemoryRouter'
import Outlet from '../../components/routing/Outlet'
import loader from '../../components/routing/loader'
import {Route} from '../../components/routing/types'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import UploadFilesNavigation from './UploadFilesNavigation'
import UploadFilesTable from './UploadFilesTable'
import {pathRoute} from './uploadRoute'

const dialogPathRoute: typeof pathRoute = {
  ...pathRoute,
  component: function Component() {
    const {navigate} = useRoute()
    const data = useRouteData(pathRoute)
    return (
      <UploadFilesTable
        variant='dialog'
        data={data}
        navigate={(path) => navigate({path})}
        isDisabledRow={(data) => data.m_is === 'File'}
      />
    )
  },
}

dialogPathRoute.children = [dialogPathRoute]

// TODO errorComponent, loading indicator
const route: Route = {
  path: '',
  component: function Component() {
    return (
      <Box sx={{height: '70vh', position: 'relative'}}>
        <LoadingIndicator
          sx={{position: 'absolute', top: -1, left: -1, right: -1}}
        />
        <Outlet />
      </Box>
    )
  },
  children: [
    {
      path: 'uploads',
      children: [
        {
          path: ':id',
          component: function Component() {
            const {url} = useRoute()
            return (
              <Page
                navigation={
                  <NavItem
                    label='files'
                    selected={true}
                    expanded={true}
                    expandable
                    component={Link}
                    to={url({path: 'files'})}
                  >
                    {
                      <UploadFilesNavigation
                        navMenuItemProps={(item) => ({
                          disabled: item.m_is === 'File',
                        })}
                      />
                    }
                  </NavItem>
                }
                sx={{
                  marginLeft: '-4px',
                  marginRight: 1,
                  '& > .Page-navigationColumn': {
                    paddingY: 2,
                    paddingLeft: 3,
                    paddingRight: 1.5,
                    borderTop: 'initial',
                    borderLeft: 'initial',
                    borderBottom: 'initial',
                  },
                }}
              >
                <Outlet />
              </Page>
            )
          },
          children: [
            {
              ...dialogPathRoute,
              path: 'files',
            },
          ],
        },
      ],
    },
  ],
}

export type UploadFilesSelectDialogProps<T extends React.ComponentType> =
  PropsWithChildren<{
    component: T
  }>

export default function UploadFilesSelectDialog<T extends React.ComponentType>({
  children,
  component,
  ...props
}: UploadFilesSelectDialogProps<T>) {
  const Component = component as React.ComponentType<
    PropsWithChildren<typeof props> & {onClick: () => void}
  >
  const {url} = useRoute()
  const initialUrl = url()
  const [open, setOpen] = useState(false)
  const handleClick = useCallback(() => setOpen(true), [setOpen])
  const handleClose = useCallback(() => setOpen(false), [setOpen])
  return (
    <>
      <Component {...props} onClick={handleClick}>
        {children}
      </Component>
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth='xl'>
        <DialogTitle>Move</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Select the directory where you want to move the file(s).
          </DialogContentText>
        </DialogContent>
        <DialogContent
          sx={(theme) => ({
            padding: 0,
            borderWidth: 1,
            borderStyle: 'solid',
            borderColor: theme.palette.divider,
            borderLeft: 'none',
            borderRight: 'none',
          })}
        >
          <MemoryRouter route={route} loader={loader} initialUrl={initialUrl} />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleClose}>Move</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
