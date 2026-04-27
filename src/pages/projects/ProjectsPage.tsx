import {
  BadgeProps,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Grid,
} from '@mui/material'
import {keepPreviousData, useSuspenseQuery} from '@tanstack/react-query'
import {useCallback} from 'react'

import {getProjectsQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {MainMenuItem, MainMenuItemProps} from '../../components/app/MainMenu'
import {useChangedArchives} from '../../components/archive/useArchive'
import {ProjectIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader} from '../../components/page/PageHeader'
import {PinnedProjectProps} from '../../components/projects/PinnedProject'
import PinnedProjects from '../../components/projects/PinnedProjects'
import RecentProjects from '../../components/projects/RecentProjects'
import {useSearchState} from '../../components/routing/useSearch'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {ProjectsSearch} from '../../routes/projects'
import ProjectRecentActions from '../project/ProjectRecentActions'
import CreateExampleProjectAction from './CreateExampleProjectAction'
import CreateProjectAction from './CreateProjectAction'
import ProjectsTable from './ProjectsTable'

export function ProjectsMainMenuItem(mainMenuProps: MainMenuItemProps) {
  const changedArchives = useChangedArchives()
  const badge = {
    badgeContent: changedArchives.length,
    color: 'error',
  } satisfies BadgeProps

  return <MainMenuItem {...mainMenuProps} badge={badge} />
}

export default function ProjectsPage() {
  const api = useApi()
  const [search, setSearch] = useSearchState<ProjectsSearch>()
  const {data} = useSuspenseQuery({
    ...getProjectsQuery(api!, search),
    // @ts-expect-error Placeholder attribute not found by TS
    placeholderData: keepPreviousData,
  })
  const [pinnedProjects, togglePinnedProject] =
    useUserStoragePinned<PinnedProjectProps>('projects.pinned')
  const pinnedProjectIds = pinnedProjects.map((p) => p.id)

  const handleOwnedChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setSearch((prev: object) => ({
        ...prev,
        owned: event.target.checked || undefined,
      }))
    },
    [setSearch],
  )

  return (
    <Page>
      <PageHeader
        value='Projects'
        subtitle='You can manage your projects here. A project is a container for your files and data. Projects can be shared with other users.'
      />
      <PageContent>
        <Grid container rowSpacing={0} columnSpacing={2}>
          <Grid size={{xs: 12, md: 6}}>
            <PinnedProjects />
          </Grid>
          <Grid size={{xs: 12, md: 6}}>
            <RecentProjects />
          </Grid>
        </Grid>
        <PageActions
          icon={<ProjectIcon color='primary' />}
          title='All Projects'
          xs={{
            right: (
              <>
                <FormGroup row>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={search.owned}
                        onChange={handleOwnedChange}
                      />
                    }
                    label='Owned'
                  />
                </FormGroup>
                <CreateProjectAction />
              </>
            ),
            menu: (
              <>
                <CreateExampleProjectAction />
              </>
            ),
          }}
          md={{
            right: (
              <>
                <FormGroup row>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={search.owned}
                        onChange={handleOwnedChange}
                      />
                    }
                    label='Owned'
                  />
                </FormGroup>
                <CreateExampleProjectAction />
                <CreateProjectAction />
              </>
            ),
          }}
        />
        <ProjectsTable
          data={data}
          pinnedProjectIds={pinnedProjectIds}
          togglePinnedProject={togglePinnedProject}
        />
        <ProjectRecentActions />
      </PageContent>
    </Page>
  )
}
