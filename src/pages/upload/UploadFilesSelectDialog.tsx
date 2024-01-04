import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogProps,
  DialogTitle,
} from '@mui/material'
import React, {PropsWithChildren, useCallback, useState} from 'react'

import {LoadingIndicator} from '../../components/app/App'
import Page from '../../components/page/Page'
import MemoryRouter from '../../components/routing/MemoryRouter'
import Outlet from '../../components/routing/Outlet'
import loader from '../../components/routing/loader'
import {Route} from '../../components/routing/types'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {JSONObject} from '../../utils/types'
import UploadFilesNav from './UploadFilesNav'
import UploadFilesTable from './UploadFilesTable'
import {pathRoute} from './uploadRoute'

const dialogPathRoute: typeof pathRoute = {
  ...pathRoute,
  component: function Component() {
    const data = useRouteData(pathRoute)
    return (
      <UploadFilesTable
        variant='dialog'
        data={data}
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
            return (
              <Page
                navigation={
                  <UploadFilesNav
                    selected
                    expanded
                    getChildProps={(data, key) => ({
                      disabled: (data[key] as JSONObject).m_is === 'File',
                    })}
                  />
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
    dialogChildren?: DialogProps['children']
    title?: string
    description?: string
    confirmButtonLabel?: string
    onConfirm?: (selectedPath: string) => void
    component: T
  }>

export default function UploadFilesSelectDialog<T extends React.ComponentType>({
  children,
  component,
  dialogChildren,
  title,
  description,
  confirmButtonLabel = 'Select',
  onConfirm,
  ...props
}: UploadFilesSelectDialogProps<T>) {
  const Component = component as React.ComponentType<
    PropsWithChildren<typeof props> & {onClick: () => void}
  >
  const {url, match, index, path} = useRoute()
  // The overview route needs to be changed to the files route
  const initialUrl = match[index].path === '' ? url({path: 'files'}) : url()
  const [open, setOpen] = useState(false)
  const handleClick = useCallback(() => setOpen(true), [setOpen])
  const handleClose = useCallback(() => setOpen(false), [setOpen])
  const handleConfirm = useCallback(() => {
    setOpen(false)
    if (onConfirm) {
      onConfirm(path)
    }
  }, [setOpen, onConfirm, path])
  return (
    <>
      <Component {...props} onClick={handleClick}>
        {children}
      </Component>
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth='xl'>
        {title && <DialogTitle>Move</DialogTitle>}
        {dialogChildren}
        {description && (
          <DialogContent>
            <DialogContentText>
              Select the directory where you want to move the file(s).
            </DialogContentText>
          </DialogContent>
        )}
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
          <Button onClick={handleConfirm}>{confirmButtonLabel}</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
