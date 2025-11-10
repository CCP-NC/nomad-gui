import {expect, test} from '@playwright/test'

import {UploadResponse} from '../../models/graphResponseModels'
import {UserGroupEdit} from '../../models/userGroupEditRequestModels'
import {users} from '../../utils/e2e.data'
import {
  GroupsRestApi,
  UploadsRestApi,
  logout,
  setStorageForUser,
} from '../../utils/e2e.helper'

test.use({storageState: users['user1'].authFile})

const testGroupsData: UserGroupEdit = {
  group_name: 'group a',
  members: [users['user1'].userId, users['user2'].userId],
}

let uploadsApi: UploadsRestApi
let userApi: GroupsRestApi
let uploadId: string | undefined
let upload: UploadResponse

test.beforeEach(async ({page, playwright}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))
  uploadsApi = await UploadsRestApi.build(playwright.request, 'user1')
  userApi = await GroupsRestApi.build(playwright.request, 'user1')
  await uploadsApi.deleteAll()
  await userApi.deleteAll()
  await userApi.create(testGroupsData)
  const files = [
    './infra/src/nomad_plugin_gui/example_uploads/ui_demonstration/exercises/exercise_1_resistance.archive.json',
  ]
  upload = await uploadsApi.createUpload('myProject', files)
  uploadId = upload.upload_id
  await page.goto(`/uploads/${upload.upload_id}/settings`)
})

test.afterEach(async () => {
  await uploadsApi.deleteAll()
  await uploadsApi.dispose()
  await userApi.deleteAll()
  await userApi.dispose()
})

test('Settings Page General', async ({page}) => {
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

test('Settings Project Name', async ({page}) => {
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

test('Settings Collaborators', async ({page}) => {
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
  await expect(
    page.getByRole('cell', {name: 'User4fn User4ln'}).getByTestId('PersonIcon'),
  ).toBeVisible()
  await expect(page.getByText('User4fn User4ln')).toBeVisible()
  await expect(
    page.getByRole('cell', {name: 'User4 Affiliation'}),
  ).toBeVisible()
  await expect(
    page.getByRole('cell', {name: 'group a'}).getByTestId('GroupIcon'),
  ).toBeVisible()
  await expect(page.getByText('group a')).toBeVisible()
  await expect(
    page.getByRole('row', {name: 'User4fn User4ln'}).getByRole('combobox'),
  ).toHaveText('Reviewer')
  await expect(
    page.getByRole('row', {name: 'group a'}).getByRole('combobox'),
  ).toHaveText('Reviewer')
})

test('Settings Visibility', async ({page}) => {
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

test('Settings Delete Project', async ({page}) => {
  await page.getByRole('button', {name: 'Delete Project'}).click()
  await page.getByRole('textbox', {name: 'Project Id'}).click()
  await page.getByRole('textbox', {name: 'Project Id'}).fill(uploadId as string)
  await page.getByRole('button', {name: 'Delete'}).click()
  await expect(page).toHaveURL('http://localhost:3000/uploads')
})

test('Settings accessibility', async ({page, browserName}) => {
  if (browserName == 'chromium') {
    await page.getByRole('radio', {name: 'Public'}).click()
    await page.getByRole('button', {name: 'Save'}).click()

    await logout(page)

    await page.goto(`/uploads/${uploadId}`)
    await expect(page.getByRole('link', {name: 'settings'})).not.toBeVisible()

    await page.goto(`/uploads/${uploadId}/settings`)
    // Private route → guest sees login card
    await expect(page.getByTestId('login-card')).toBeVisible()
    await expect(page.getByTestId('login-button')).toBeVisible()
    await expect(page.getByText(/sign in to view\s+projects/i)).toBeVisible()

    await setStorageForUser(page, 'user1')

    await page.goto(`/uploads/${uploadId}`)
    await expect(page.getByRole('link', {name: 'settings'})).not.toBeVisible()

    await page.goto(`/uploads/${uploadId}/settings`)
    // Authenticated → the settings page renders
    await expect(
      page.getByRole('heading', {name: 'Project Info'}),
    ).toBeVisible()
  }
})
