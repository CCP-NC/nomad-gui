import {ReactNode} from 'react'
import {Box, Typography} from '@mui/material'

export interface PageProps {
  title: string
  children?: ReactNode
}

export default function Page({title, children}: PageProps) {
  return (
    <>
      <Typography variant='h1'>{title}</Typography>
      <Box>{children}</Box>
    </>
  )
}
