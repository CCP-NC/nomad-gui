import {Box, Grid, Link, Stack, useTheme} from '@mui/material'

import {getLogoUrl} from '../../assets/utils'
import PinnedApps from '../../components/apps/PinnedApps'
import RecentApps from '../../components/apps/RecentApps'
import DistributionDetails from '../../components/homepage/DistributionDetails'
import {HomePageBanner} from '../../components/homepage/HomePageBanner'
import {HomePageStatistics} from '../../components/homepage/HomePageStatistics'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import PinnedProjects from '../../components/projects/PinnedProjects'
import RecentProjects from '../../components/projects/RecentProjects'
import config from '../../config'
import useAuth from '../../hooks/useAuth'
import {useInfo} from '../../hooks/useInfo'

export default function Index() {
  const {data, isLoading} = useInfo()
  const theme = useTheme()
  const user = useAuth()

  return (
    <Page
      footer={
        <Box sx={{textAlign: 'center'}}>
          <Stack gap={2}>
            {config?.meta?.footer_links && (
              <Box>
                {config?.meta?.footer_links.map((link) => (
                  <Link
                    key={link.url}
                    sx={{mx: 1}}
                    href={link.url}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    {link.title}
                  </Link>
                ))}
              </Box>
            )}
            <Stack
              direction='row'
              spacing={1}
              justifyContent='center'
              alignItems='center'
            >
              <img
                width={26}
                alt='nomad homepage'
                src={getLogoUrl(
                  theme.palette.mode === 'dark'
                    ? 'nomad_logo_square_dark.svg'
                    : 'nomad_logo_square_light.svg',
                )}
              ></img>
              <Link
                href='https://nomad-lab.eu'
                target='_blank'
                rel='noopener noreferrer'
              >
                Powered by NOMAD
              </Link>
            </Stack>
          </Stack>
        </Box>
      }
    >
      <PageContent sx={{mt: 1.5}}>
        <HomePageBanner />
        {user.isAuthenticated && (
          <Grid container columnSpacing={2} sx={{mb: 2}}>
            <Grid size={{xs: 12, md: 6}}>
              <PinnedProjects reservedSlots={1} />
              <RecentProjects reservedSlots={1} />
            </Grid>
            <Grid size={{xs: 12, md: 6}}>
              <PinnedApps reservedSlots={1} />
              <RecentApps reservedSlots={1} />
            </Grid>
          </Grid>
        )}
        <HomePageStatistics data={data} isLoading={isLoading} />
        <Box sx={{mt: 2}}>
          <DistributionDetails />
        </Box>
      </PageContent>
    </Page>
  )
}
