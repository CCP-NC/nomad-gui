import {ReactNode} from 'react'
import Breadcrumbs from './Breadcrumbs'
import {Box, Typography} from '@mui/material'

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
