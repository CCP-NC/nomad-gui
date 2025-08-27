import {Typography} from '@mui/material'

import CardGrid from '../../components/cards/CardGrid'
import InfoCard from '../../components/cards/InfoCard'
import {AssessmentIcon} from '../../components/misc/icons'
import Page, {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import config from '../../config'

export default function AnalyzePage() {
  const {navigate} = useRoute()

  return (
    <Page>
      <PageTitle title='Analyze' variant='h1' />
      <Typography variant='body1' sx={{mb: 3}}>
        Explore our APIs, AI toolkit, and data model.
      </Typography>

      {config?.north?.enabled && (
        <CardGrid>
          <InfoCard
            icon={AssessmentIcon}
            title={'NOMAD Remote Tools Hub (NORTH)'}
            text={'Browse the list of available remote tools'}
            onClick={() => navigate({path: '/north'})}
          />
        </CardGrid>
      )}
    </Page>
  )
}
