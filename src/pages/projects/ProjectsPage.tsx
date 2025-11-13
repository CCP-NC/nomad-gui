import {BadgeProps, Divider} from '@mui/material'
import {useState} from 'react'

import {MainMenuItem, MainMenuItemProps} from '../../components/app/MainMenu'
import {useChangedArchives} from '../../components/archive/useArchive'
import SearchField from '../../components/misc/SearchField'
import {ProjectIcon} from '../../components/misc/icons'
import Nav from '../../components/navigation/Nav'
import RecentNav from '../../components/navigation/RecentNav'
import useSelect from '../../components/navigation/useSelect'
import Page, {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import {TableActions} from '../../components/table/TableActions'
import UnsavedChangesNav from '../entry/UnsavedChangesNav'
import ProjectsActions from './ProjectsActions'
import ProjectsTable from './ProjectsTable'
import ProjectsTableFilterMenu from './ProjectsTableFilterMenu'

export function ProjectsMainMenuItem(
  mainMenuProps: Omit<MainMenuItemProps, 'label'>,
) {
  const {matches} = useRoute()
  const changedArchives = useChangedArchives()
  const badge = {
    badgeContent: changedArchives.length,
    color: 'error',
  } satisfies BadgeProps

  return (
    <MainMenuItem
      {...mainMenuProps}
      label='Projects'
      to='/projects'
      icon={<ProjectIcon />}
      active={matches('/projects')}
      badge={badge}
    />
  )
}

export default function ProjectsPage() {
  const {isPage, pageVariant} = useSelect()
  const [globalFilter, setGlobalFilter] = useState('')

  return (
    <Page
      variant={pageVariant}
      navigation={
        <Nav>
          <RecentNav
            label='Recently viewed projects'
            scope='global'
            storageKey='projects'
          />
          <Divider />
          <UnsavedChangesNav />
        </Nav>
      }
    >
      {isPage && (
        <PageTitle
          title='Projects'
          subtitle='You can manage your projects here. A project is a container for your files and data. Projects can be shared with other users.'
        />
      )}
      <ProjectsTableFilterMenu />
      {isPage && (
        <TableActions
          primaryActions={<ProjectsActions />}
          search={
            <SearchField
              placeholder='Search projects'
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              onClear={() => setGlobalFilter('')}
            />
          }
        />
      )}
      <ProjectsTable />
    </Page>
  )
}
