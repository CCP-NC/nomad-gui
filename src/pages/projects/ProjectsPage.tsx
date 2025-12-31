import {BadgeProps, Checkbox, FormControlLabel, FormGroup} from '@mui/material'
import {keepPreviousData, useSuspenseQuery} from '@tanstack/react-query'
import {useCallback} from 'react'

import {MainMenuItem, MainMenuItemProps} from '../../components/app/MainMenu'
import {useChangedArchives} from '../../components/archive/useArchive'
import Page, {PageTitle} from '../../components/page/Page'
import {useSearchState} from '../../components/routing/useSearch'
import {TableActions} from '../../components/table/TableActions'
import useApi from '../../hooks/useApi'
import {getProjectsQuery} from '../../queries/queries'
import {ProjectsSearch} from '../../routes/projects'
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
