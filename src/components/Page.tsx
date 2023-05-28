import {ReactNode} from 'react'
import {Box, Typography} from '@mui/material'
import Breadcrumbs from './Breadcrumbs'

export interface PageProps {
  title: string
  children?: ReactNode
}

export default function Page({title, children}: PageProps) {
  return (
    <>
      <Breadcrumbs />
      <Typography variant='h1'>{title}</Typography>
      <Box>{children}</Box>
    </>
  )
}
