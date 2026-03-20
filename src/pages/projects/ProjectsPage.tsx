import {
  BadgeProps,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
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
import {useSearchState} from '../../components/routing/useSearch'
import {ProjectsSearch} from '../../routes/projects'
import PlaceholderAction from '../../utils/PlaceholderAction'
import ProjectRecentActions from '../project/ProjectRecentActions'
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
        <PageActions
          icon={<ProjectIcon color='primary' />}
          title='All Projects'
          primaryActions={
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
              <PlaceholderAction
                component={Button}
                variant={'outlined' as unknown as 'outlined'}
                description={
                  <div>
                    Will open a dialog for instantiating an example project.
                  </div>
                }
              >
                Add Example Project
              </PlaceholderAction>
              <CreateProjectAction />
            </>
          }
        />
        <ProjectsTable data={data} />
        <ProjectRecentActions />
      </PageContent>
    </Page>
  )
}
