import {Card, CardContent, Skeleton, Stack} from '@mui/material'

import {CardHeader} from '../../components/cards/CardHeader'
import {PageActions} from '../../components/page/PageActions'
import {ArchiveTreeActionsRow, ArchiveTreeSkeleton} from './ArchiveTreeFrame'
import EntryArchiveLayout from './EntryArchiveLayout'

export function EntryArchiveLoadingContent() {
  return (
    <>
      <ArchiveTreeActionsRow disabled>
        <PageActions
          disableWrap
          sx={{minHeight: 48}}
          title='Entry Archive'
          subtitle='Explore and edit the full structured data archive and schema definitions of this entry.'
        />
      </ArchiveTreeActionsRow>
      <Card sx={{width: '100%'}}>
        <CardHeader title={<Skeleton width={180} />} />
        <CardContent>
          <Stack spacing={2} sx={{minHeight: 320}}>
            <Skeleton width={220} height={40} />
            <Skeleton variant='rounded' height={240} />
          </Stack>
        </CardContent>
      </Card>
    </>
  )
}

export default function EntryArchiveLoading() {
  return (
    <EntryArchiveLayout tree={<ArchiveTreeSkeleton />}>
      <EntryArchiveLoadingContent />
    </EntryArchiveLayout>
  )
}
