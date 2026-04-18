import {Box, Button, Grid, Link, Stack, useTheme} from '@mui/material'

import {getLogoUrl} from '../../assets/utils'
import PinnedApps from '../../components/apps/PinnedApps'
import {CardSkeletons} from '../../components/cards/CardSkeletons'
import StatCard from '../../components/cards/StatCard'
import Markdown from '../../components/markdown/Markdown'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import PinnedProjects from '../../components/projects/PinnedProjects'
import RecentProjects from '../../components/projects/RecentProjects'
import config from '../../config'
import useAuth from '../../hooks/useAuth'
import {useInfo} from '../../hooks/useInfo'
import {ENV} from '../../utils/env'
import DistributionDetails from '../../components/misc/DistributionDetails'

function FrontPageTitleActions() {
  return (
    <Stack direction='row' spacing={2}>
      <Button
        href={`${ENV.API_URL}/extensions/docs`}
        target='_blank'
        variant='outlined'
      >
        API
      </Button>
      <Button
        href={`${ENV.BASE_URL}/docs/`}
        target='_blank'
        variant='contained'
      >
        Documentation
      </Button>
    </Stack>
  )
}

export default function Index() {
  const {data} = useInfo()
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
        <PageActions
          title={
            <Box
              component='img'
              src={getLogoUrl(
                theme.palette.mode === 'dark'
                  ? 'nomad_logo_full_dark.svg'
                  : 'nomad_logo_full_light.svg',
              )}
              alt='NOMAD'
              sx={{
                display: 'block',
                width: '200px',
              }}
            />
          }
          secondaryActions={<FrontPageTitleActions />}
        />
        <Markdown content={config?.meta?.description || ''} />
        {user.isAuthenticated && (
          <Grid container rowSpacing={0} columnSpacing={2} sx={{mb: 2}}>
            <Grid size={{xs: 12, md: 6}} order={{xs: 1, md: 1}}>
              <PinnedProjects />
            </Grid>
            <Grid size={{xs: 12, md: 6}} order={{xs: 3, md: 2}}>
              <PinnedApps />
            </Grid>
            <Grid size={{xs: 12, md: 6}} order={{xs: 2, md: 3}}>
              <RecentProjects />
            </Grid>
          </Grid>
        )}
        <PageActions title='NOMAD Statistics' />
        <Stack
          direction='row'
          justifyContent='center'
          sx={{mt: 2, flexWrap: 'wrap', gap: 2}}
        >
          {(data?.statistics && (
            <>
              <StatCard value={data.statistics.n_uploads} label='Projects' />
              <StatCard value={data.statistics?.n_entries} label='Entries' />
              <StatCard
                value={data.plugin_packages?.length}
                label='Plugin Packages'
              />
            </>
          )) || (
            <CardSkeletons
              count={3}
              width={120}
              height={120}
              variant='rounded'
            />
          )}
        </Stack>
        <Box sx={{mt: 2}}>
          <DistributionDetails />
        </Box>
      </PageContent>
    </Page>
  )
}
