import {BadgeProps, Checkbox, FormControlLabel, FormGroup} from '@mui/material'
import {keepPreviousData, useSuspenseQuery} from '@tanstack/react-query'

import {MainMenuItem, MainMenuItemProps} from '../../components/app/MainMenu'
import {useChangedArchives} from '../../components/archive/useArchive'
import Page, {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import useApi from '../../hooks/useApi'
import {getProjectsQuery} from '../../queries/queries'
import {projectsRoute} from '../../routeExports'
import ProjectsActions from './ProjectsActions'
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
  const navigate = projectsRoute.useNavigate()
  const search = projectsRoute.useSearch()
  const {data} = useSuspenseQuery({
    ...getProjectsQuery(api!, search),
    // @ts-expect-error Placeholder attribute not found by TS
    placeholderData: keepPreviousData,
  })

  const handleOwnedChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    navigate({
      search: (prev: object) => ({
        ...prev,
        owned: event.target.checked || undefined,
      }),
    })
  }

  return (
    <Page>
      <PageTitle
        title='Projects'
        subtitle='You can manage your projects here. A project is a container for your files and data. Projects can be shared with other users.'
      />
      <FormGroup row sx={{mb: 1}}>
        <FormControlLabel
          control={
            <Checkbox checked={search.owned} onChange={handleOwnedChange} />
          }
          label='Owned'
        />
      </FormGroup>
      <TableActions primaryActions={<ProjectsActions />} />
      <ProjectsTable data={data} />
    </Page>
  )
}
