import {Card, CardContent, Skeleton, Stack} from '@mui/material'

import {CardHeader} from '../../components/cards/CardHeader'
import {ArchiveIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import PageTransition from '../../components/page/PageTransition'

export default function EntryArchiveLoading() {
  return (
    <PageTransition>
      <PageContent>
        <PageActions
          icon={<ArchiveIcon color='primary' />}
          title='Entry Archive'
        />
        <Card sx={{width: '100%'}}>
          <CardHeader title={<Skeleton width={180} />} />
          <CardContent>
            <Stack spacing={2} sx={{minHeight: 320}}>
              <Skeleton width={220} height={40} />
              <Skeleton variant='rounded' height={240} />
            </Stack>
          </CardContent>
        </Card>
      </PageContent>
    </PageTransition>
  )
}
