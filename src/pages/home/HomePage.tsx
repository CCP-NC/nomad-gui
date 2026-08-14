import {Box, Grid, Link, Stack, Theme, useTheme} from '@mui/material'
import {useEffect} from 'react'

import {getLogoUrl} from '../../assets/utils'
import PinnedApps from '../../components/apps/PinnedApps'
import RecentApps from '../../components/apps/RecentApps'
import DistributionDetails from '../../components/homepage/DistributionDetails'
import {HomePageBanner} from '../../components/homepage/HomePageBanner'
import {HomePageQuickActions} from '../../components/homepage/HomePageQuickActions'
import {HomePageStatistics} from '../../components/homepage/HomePageStatistics'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import PinnedProjects from '../../components/projects/PinnedProjects'
import RecentProjects from '../../components/projects/RecentProjects'
import {useTour} from '../../components/tour/useTour'
import config from '../../config'
import useAuth from '../../hooks/useAuth'
import {useInfo} from '../../hooks/useInfo'

export default function Index() {
  const {data, isLoading} = useInfo()
  const theme = useTheme()
  const user = useAuth()
  const {start, hasSeen, status} = useTour()

  useEffect(() => {
    if (status !== 'idle') return
    if (hasSeen('home')) return
    start('home')
  }, [user.isAuthenticated, status, hasSeen, start])

  return (
    <Page
      footer={
        <Box
          sx={(theme: Theme) => ({
            borderTop: `1px solid ${theme.palette.divider}`,
            pt: 3,
            pb: 3,
          })}
        >
          <Stack direction='row' spacing={1} alignItems='center'>
            {config?.meta?.footer_links && (
              <Stack
                direction='row'
                spacing={1}
                alignItems='center'
                divider={
                  <Box
                    component='span'
                    sx={{fontSize: '0.5rem', color: 'text.disabled'}}
                  >
                    •
                  </Box>
                }
              >
                {config?.meta?.footer_links.map((link) => (
                  <Link
                    key={link.url}
                    sx={{color: 'text.secondary'}}
                    underline='hover'
                    href={link.url}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    {link.title}
                  </Link>
                ))}
              </Stack>
            )}
            <Box sx={{flexGrow: 1}}></Box>
            <img
              width={20}
              alt='nomad homepage'
              src={getLogoUrl(
                theme.palette.mode === 'dark'
                  ? 'nomad_logo_square_dark.svg'
                  : 'nomad_logo_square_light.svg',
              )}
            ></img>
            <Link
              href='https://nomad-lab.eu'
              sx={{color: 'text.secondary'}}
              underline='hover'
              target='_blank'
              rel='noopener noreferrer'
            >
              Powered by NOMAD
            </Link>
          </Stack>
        </Box>
      }
    >
      <PageContent>
        <HomePageBanner />
        {user.isAuthenticated && <HomePageQuickActions />}
        {user.isAuthenticated && (
          <Grid
            container
            columnSpacing={2}
            sx={{mb: 2}}
            data-tour-id='pinned-and-recent-items'
          >
            <Grid size={{xs: 12, md: 6}}>
              <PinnedProjects />
              <RecentProjects />
            </Grid>
            <Grid size={{xs: 12, md: 6}}>
              <PinnedApps />
              <RecentApps />
            </Grid>
          </Grid>
        )}
        <span data-tour-id='deployment-statistics'>
          <HomePageStatistics data={data} isLoading={isLoading} />
        </span>
        <Box sx={{mt: 2}}>
          <span data-tour-id='distribution-details'>
            <DistributionDetails />
          </span>
        </Box>
      </PageContent>
    </Page>
  )
}
