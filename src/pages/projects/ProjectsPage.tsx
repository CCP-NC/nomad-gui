import {BadgeProps, Button, Grid, MenuItem, Tooltip} from '@mui/material'
import {keepPreviousData, useSuspenseQuery} from '@tanstack/react-query'
import {useEffect, useState} from 'react'

import {getProjectsQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {MainMenuItem, MainMenuItemProps} from '../../components/app/MainMenu'
import {useChangedArchives} from '../../components/archive/useArchive'
import {ProjectIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader, PageHeaderValueTitle} from '../../components/page/PageHeader'
import {PinnedProjectProps} from '../../components/projects/PinnedProject'
import PinnedProjects from '../../components/projects/PinnedProjects'
import RecentProjects from '../../components/projects/RecentProjects'
import {useSearchState} from '../../components/routing/useSearch'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'
import {ProjectsSearch} from '../../routes/projects'
import ProjectRecentActions from '../project/ProjectRecentActions'
import CreateProjectAction from './CreateProjectAction'
import ProjectsTable from './ProjectsTable'
import {useCreateExampleProjectDialog} from './useCreateExampleProjectDialog'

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
  const [projectNameSearchInput, setProjectNameSearchInput] = useState(
    search.upload_name ?? '',
  )

  useEffect(() => {
    setProjectNameSearchInput(search.upload_name ?? '')
  }, [search.upload_name])

  useEffect(() => {
    const normalizedSearch = projectNameSearchInput.trim()
    const currentSearch = search.upload_name ?? ''

    if (normalizedSearch === currentSearch) {
      return
    }

    setSearch((prev) => ({
      ...prev,
      upload_name: normalizedSearch || undefined,
      page: 1,
    }))
  }, [projectNameSearchInput, search.upload_name, setSearch])

  const {data} = useSuspenseQuery({
    ...getProjectsQuery(api!, search),
    // @ts-expect-error Placeholder attribute not found by TS
    placeholderData: keepPreviousData,
  })
  const [pinnedProjects, togglePinnedProject] =
    useUserStoragePinned<PinnedProjectProps>('projects.pinned')
  const pinnedProjectIds = pinnedProjects.map((p) => p.id)
  const {
    open: openCreateExampleProject,
    dialog: createExampleProjectDialog,
    hasExampleProjects,
  } = useCreateExampleProjectDialog()

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='Projects' />}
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
            right: <CreateProjectAction />,
            menu: (
              <Tooltip
                title={
                  hasExampleProjects ? null : 'No example projects available'
                }
              >
                <span>
                  <MenuItem
                    onClick={openCreateExampleProject}
                    disabled={!hasExampleProjects}
                  >
                    Add example project
                  </MenuItem>
                </span>
              </Tooltip>
            ),
          }}
          md={{
            right: (
              <>
                <Tooltip
                  title={
                    hasExampleProjects ? null : 'No example projects available'
                  }
                >
                  <span>
                    <Button
                      variant='outlined'
                      color='primary'
                      onClick={openCreateExampleProject}
                      disabled={!hasExampleProjects}
                    >
                      Add Example Project
                    </Button>
                  </span>
                </Tooltip>
                <CreateProjectAction />
              </>
            ),
          }}
        />
        {createExampleProjectDialog}
        <ProjectsTable
          data={data}
          projectNameSearch={projectNameSearchInput}
          onProjectNameSearchChange={setProjectNameSearchInput}
          pinnedProjectIds={pinnedProjectIds}
          togglePinnedProject={togglePinnedProject}
        />
        <ProjectRecentActions />
      </PageContent>
    </Page>
  )
}
