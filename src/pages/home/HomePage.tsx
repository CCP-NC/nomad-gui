import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Link,
  ListItem,
  Skeleton,
  Stack,
  Typography,
  styled,
  useTheme,
} from '@mui/material'
import {useCallback, useMemo, useState} from 'react'

import {getLogoUrl} from '../../assets/utils'
import CardGrid from '../../components/cards/CardGrid'
import {CardSkeletons} from '../../components/cards/CardSkeletons'
import StatCard from '../../components/cards/StatCard'
import JsonViewer from '../../components/fileviewer/JsonViewer'
import Markdown from '../../components/markdown/Markdown'
import {AppIcon, ExpandMoreIcon, ProjectIcon} from '../../components/misc/icons'
import {RecentPage} from '../../components/navigation/RecentNav'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import useRecent from '../../components/userStorage/useUserStorageRecent'
import config from '../../config'
import {useApps} from '../../hooks/useApp'
import useAuth from '../../hooks/useAuth'
import {useInfo} from '../../hooks/useInfo'
import {InfoModel, PluginEntryPoints} from '../../models/infoModels'
import {ENV} from '../../utils/env'
import AppCard from '../apps/AppCard'
import ProjectCard, {Project} from '../project/ProjectCard'

const pageSettings = {
  maxRecentProjects: 4,
  maxPinnedApps: 4,
}

const RoundedAccordion = styled(Accordion)(({theme}) => ({
  borderRadius: theme.shape.borderRadius,
  '&:before': {
    display: 'none',
  },
}))

type InfoDialogProps = {
  title: string
  data?: object
  DialogProps?: object
  onClose?: () => void
}

function InfoDialog({title, data, DialogProps, onClose}: InfoDialogProps) {
  const handleClose = useCallback(() => onClose?.(), [onClose])

  if (!data) return null

  return (
    <Dialog
      maxWidth='md'
      fullWidth
      open={true}
      {...DialogProps}
      onClose={handleClose}
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <JsonViewer
          value={data}
          hasDefaultValueTypes={false}
          defaultInspectDepth={2}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color='primary'>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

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

function RecentProjectsSection() {
  const {isAuthenticated} = useAuth()
  const {recent} = useRecent<RecentPage>('projects.recent')

  const recentProjects = useMemo(
    () => recent(pageSettings.maxRecentProjects),
    [recent],
  )

  if (!isAuthenticated || recentProjects.length === 0) return null

  return (
    <>
      <PageActions
        icon={<ProjectIcon color='primary' />}
        title='Recent Projects'
      />
      <CardGrid>
        {recentProjects.map((project, i) => (
          <ProjectCard key={i} project={project as unknown as Project} />
        ))}
      </CardGrid>
    </>
  )
}

function PinnedAppsSection() {
  const {data} = useApps()
  const [pinnedApps, togglePinnedApp] = useUserStoragePinned('apps.pinned')

  if (pinnedApps.length === 0) return null

  function renderApps() {
    if (!data) return null

    const availableApps = pinnedApps.filter((id) => !!data?.[id])
    const slicedApps = availableApps.slice(0, pageSettings.maxPinnedApps)
    return slicedApps.map((appId) => (
      <Grid size={{xs: 12, sm: 6, md: 4, lg: 3}} key={appId}>
        <AppCard
          app={data[appId]}
          pinned={true}
          onPin={() => togglePinnedApp(appId)}
        />
      </Grid>
    ))
  }

  function renderSkeletons() {
    const count = Math.min(pageSettings.maxPinnedApps, pinnedApps.length)
    return Array.from({length: count}, (_, i) => (
      <Grid size={{xs: 12, sm: 6, md: 4, lg: 3}} key={i}>
        <Skeleton variant='rounded' height={188} />
      </Grid>
    ))
  }

  return (
    <>
      <PageActions icon={<AppIcon color='primary' />} title='Pinned Apps' />
      <Grid container spacing={2}>
        {data ? renderApps() : renderSkeletons()}
      </Grid>
    </>
  )
}

type ChipListItem = {
  label?: string
  onClick?: () => void
}

function ChipList({data}: {data?: ChipListItem[]}) {
  if (!data || data.length === 0) return null

  return (
    <Stack component='ul' direction='row' flexWrap={'wrap'} sx={{p: 0, m: 0}}>
      {data.map((item, i) => (
        <ListItem
          key={i}
          sx={{width: 'fit-content', maxWidth: '100%', mr: 1, mb: 1, p: 0}}
        >
          <Chip
            size='medium'
            label={item.label ?? `Unnamed Plugin Package ${i}`}
            onClick={item.onClick}
          />
        </ListItem>
      ))}
    </Stack>
  )
}

function ChipAccordion({title, data}: {title: string; data?: ChipListItem[]}) {
  return (
    <RoundedAccordion disableGutters>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant='h3'>{title}</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <ChipList data={data} />
      </AccordionDetails>
    </RoundedAccordion>
  )
}

function DistributionSection({info}: {info?: InfoModel}) {
  const [infoDialogData, setInfoDialogData] = useState<object | undefined>(
    undefined,
  )
  const [title, setTitle] = useState<string>('')

  const categories = useMemo(() => {
    if (!info) return {}

    const categories: Record<string, PluginEntryPoints> = {}
    info.plugin_entry_points?.forEach((entryPoint) => {
      let category: string | undefined
      if ('entry_point_type' in entryPoint) {
        category = entryPoint.entry_point_type as string
      } else if ('plugin_type' in entryPoint) {
        category = entryPoint.plugin_type as string
      }

      if (!category) {
        return
      }

      // NOTE Copied from nomad-FAIR/gui/src/components/About.js
      // TODO Schema plugins are recategorized as package plugins. This can be
      // removed once all plugins have been migrated and we remove the old plugin
      // models.
      if (category === 'schema') {
        category = 'schema_package'
      }
      category = category.replace('_', ' ') + 's'
      if (categories[category]) {
        categories[category].push(entryPoint)
      } else {
        categories[category] = [entryPoint]
      }
    })

    return categories
  }, [info])

  function renderCards() {
    return (
      <>
        <Stack spacing={1}>
          <Card>
            <CardContent sx={{py: 1, '&:last-child': {py: 1}}}>
              <Stack
                direction='row'
                justifyContent='space-between'
                alignItems='center'
              >
                <Typography variant='h3'>Version</Typography>
                <Chip label={info?.version} />
              </Stack>
            </CardContent>
          </Card>
          <ChipAccordion
            title='Plugin Packages'
            data={info?.plugin_packages?.map((pkg) => ({
              label: pkg.name as string,
              onClick: () => {
                setInfoDialogData(pkg)
                setTitle('Plugin Package Details')
              },
            }))}
          />
          {Object.keys(categories)
            .sort()
            .map((category, i) => {
              const entryPoints = categories[category]
              if (!entryPoints.length) return null

              const categoryTitle =
                category[0].toUpperCase() + category.slice(1)

              return (
                <ChipAccordion
                  key={i}
                  title={categoryTitle}
                  data={entryPoints.map((entryPoint) => ({
                    label: (entryPoint.name as string) || `id:${entryPoint.id}`,
                    onClick: () => {
                      setInfoDialogData(entryPoint)
                      setTitle(categoryTitle)
                    },
                  }))}
                />
              )
            })}
        </Stack>
        <InfoDialog
          title={title}
          data={infoDialogData}
          onClose={() => setInfoDialogData(undefined)}
        />
      </>
    )
  }

  function renderSkeletons() {
    return (
      <Stack spacing={1}>
        <CardSkeletons count={5} width='100%' height={50} />
      </Stack>
    )
  }

  return (
    <>
      <PageActions title='Distribution Details' />
      {info?.version ? renderCards() : renderSkeletons()}
    </>
  )
}

export default function Index() {
  const {data} = useInfo()
  const theme = useTheme()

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
        <RecentProjectsSection />
        <PinnedAppsSection />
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
        <DistributionSection info={data} />
      </PageContent>
    </Page>
  )
}
