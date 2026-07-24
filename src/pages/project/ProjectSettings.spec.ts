import {expect, test} from '@playwright/test'

import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {UserGroupEdit} from '../../models/userGroupEditRequestModels'
import {users} from '../../utils/e2e.data'
import {
  GroupsRestApi,
  ProjectsRestApi,
  logout,
  setStorageForUser,
  testLoginCard,
} from '../../utils/e2e.helper'

test.use({storageState: users['user1'].authFile})

const testGroupsData: UserGroupEdit = {
  group_name: 'group a',
  members_info: [
    {user_id: users['user1'].userId, role: 'owner'},
    {user_id: users['user2'].userId, role: 'member'},
  ],
}

let projectApi: ProjectsRestApi
let groupApi: GroupsRestApi
let projectId: string | undefined
let project: ProjectResponse

test.beforeEach(async ({page, playwright, browserName}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))
  projectApi = await ProjectsRestApi.build(playwright.request, 'user1')
  groupApi = await GroupsRestApi.build(playwright.request, 'user1')
  await groupApi.deleteAll()
  await groupApi.create(testGroupsData)
  const files = [
    './infra/src/nomad_gui/example_uploads/ui_demonstration/exercises/exercise_1_resistance.archive.json',
  ]
  project = await projectApi.createProject(
    `myProject-${browserName}-${Date.now()}`,
    files,
  )
  projectId = project.upload_id
  await page.goto(`/projects/${projectId}/settings`)
})

test.afterEach(async () => {
  if (projectId) {
    await projectApi.deleteById(projectId, {timeout: 60_000})
  }
  await projectApi.dispose()
  await groupApi.deleteAll()
  await groupApi.dispose()
  projectId = undefined
})

test.skip('Settings Page General', async ({page}) => {
  await expect(page.getByRole('heading', {name: 'Project Info'})).toBeVisible()
  await expect(page.getByRole('heading', {name: 'Collaborators'})).toBeVisible()
  await expect(
    page.getByRole('heading', {name: 'Project Visibility'}),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', {name: 'Archive Project'}),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', {name: 'Delete Project'}),
  ).toBeVisible()
})

test.skip('Settings Project Name', async ({page}) => {
  const input1 = page.getByRole('textbox', {name: 'Project Name'})
  await expect(input1).toHaveValue('myProject')
  await page
    .getByRole('textbox', {name: 'Project Name'})
    .fill('new project name')
  await page.reload({waitUntil: 'load'})
  const input2 = page.getByRole('textbox', {name: 'Project Name'})
  await expect(input2).toHaveValue('myProject')

  await page
    .getByRole('textbox', {name: 'Project Name'})
    .fill('new project name')
  await page.getByRole('button', {name: 'Save'}).click()
  await page.reload({waitUntil: 'load'})
  const input3 = page.getByRole('textbox', {name: 'Project Name'})
  await expect(input3).toHaveValue('new project name')
})

test.skip('Settings Collaborators', async ({page}) => {
  await page.getByRole('button', {name: 'Add User'}).click()
  await page.getByRole('button', {name: 'Cancel'}).click()
  await page.getByRole('button', {name: 'Add User'}).click()
  await page.getByRole('combobox', {name: 'Search users by username'}).click()
  await page
    .getByRole('combobox', {name: 'Search users by username'})
    .fill('user')
  await page.getByRole('option', {name: 'User4fn User4ln (User4'}).click()
  await page.getByRole('combobox', {name: 'Role'}).click()
  await page.getByRole('option', {name: 'Reviewer'}).click()
  await page.getByRole('button', {name: 'Add'}).click()
  await page.getByText('User4fn User4ln').click()
  await page.getByRole('cell', {name: 'User4 Affiliation'}).click()

  await page.getByRole('button', {name: 'Add Group'}).click()
  await page.getByRole('combobox', {name: 'Search groups by name'}).click()
  await page
    .getByRole('combobox', {name: 'Search groups by name'})
    .fill('group')
  await page.getByRole('option', {name: 'group a'}).click()
  await page.getByRole('combobox', {name: 'Role'}).click()
  await page.getByRole('option', {name: 'Reviewer'}).click()
  await page.getByRole('button', {name: 'Add'}).click()

  await page.getByRole('button', {name: 'Save'}).click()
  await page.reload({waitUntil: 'load'})
  await expect(page.getByRole('cell', {name: 'User4fn User4ln'})).toBeVisible()
  await expect(page.getByText('User4fn User4ln')).toBeVisible()
  await expect(
    page.getByRole('cell', {name: 'User4 Affiliation'}),
  ).toBeVisible()
  await expect(page.getByRole('cell', {name: 'group a'})).toBeVisible()
  await expect(page.getByText('group a')).toBeVisible()
  await expect(
    page.getByRole('row', {name: 'User4fn User4ln'}).getByRole('combobox'),
  ).toHaveText('Reviewer')
  await expect(
    page.getByRole('row', {name: 'group a'}).getByRole('combobox'),
  ).toHaveText('Reviewer')
})

test.skip('Settings Visibility', async ({page}) => {
  await expect(page.getByRole('radio', {name: 'Private'})).toBeChecked()
  await page.getByRole('radio', {name: 'Public'}).click()
  await page.getByRole('button', {name: 'Save'}).click()
  await page.reload({waitUntil: 'load'})
  await expect(page.getByRole('radio', {name: 'Private'})).not.toBeChecked()
  await expect(page.getByRole('radio', {name: 'Public'})).toBeChecked()
  await page.getByRole('radio', {name: 'Private'}).click()
  await page.getByRole('button', {name: 'Save'}).click()
  await page.reload({waitUntil: 'load'})
  await expect(page.getByRole('radio', {name: 'Public'})).not.toBeChecked()
  await expect(page.getByRole('radio', {name: 'Private'})).toBeChecked()
})

test.skip('Settings Delete Project', async ({page}) => {
  await page.getByRole('button', {name: 'Delete Project'}).click()
  await page.getByRole('textbox', {name: 'Project Id'}).click()
  await page
    .getByRole('textbox', {name: 'Project Id'})
    .fill(projectId as string)
  await page.getByRole('button', {name: 'Delete'}).click()
  await expect(page).toHaveURL('http://localhost:3000/projects')
})

test.skip('Settings accessibility', async ({page, browserName}) => {
  if (browserName == 'chromium') {
    await page.getByRole('radio', {name: 'Public'}).click()
    await page.getByRole('button', {name: 'Save'}).click()

    await logout(page)

    await page.goto(`/projects/${projectId}`)
    await expect(page.getByRole('link', {name: 'settings'})).not.toBeVisible()

    await page.goto(`/projects/${projectId}/settings`)
    // Private route → guest sees login card
    await testLoginCard(page)

    await setStorageForUser(page, 'user1')

    await page.goto(`/projects/${projectId}`)
    const pageMenu = page.locator('[class*="Page-navigationColumn"]')
    await expect(
      pageMenu.getByRole('link', {name: 'settings'}),
    ).not.toBeVisible()

    await page.goto(`/projects/${projectId}/settings`)
    // Authenticated → the settings page renders
    await expect(
      page.getByRole('heading', {name: 'Project Info'}),
    ).toBeVisible()
  }
})
