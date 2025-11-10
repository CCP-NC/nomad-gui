import {Page, expect, test} from '@playwright/test'

import {UserGroupEdit} from '../../models/userGroupEditRequestModels'
import {users} from '../../utils/e2e.data'
import {GroupsRestApi} from '../../utils/e2e.helper'

const rawTestGroupsData: UserGroupEdit[] = [
  {group_name: 'Group 123', members: ['user1', 'user2', 'user3']},
  {group_name: 'Group 134', members: ['user1', 'user3', 'user4']},
  {group_name: 'Group 124', members: ['user1', 'user2', 'user4']},
  {group_name: 'Group 234', members: ['user2', 'user3', 'user4']},
]
// replace username with user id in members
const testGroupsData = rawTestGroupsData.map((data) => {
  const members = data?.members?.map((user) => users[user].userId)
  return {...data, members}
})

let user1Api: GroupsRestApi
let user2Api: GroupsRestApi

test.beforeEach(async ({page, playwright}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))

  user1Api = await GroupsRestApi.build(playwright.request, 'user1')
  await Promise.all(
    testGroupsData
      .slice(0, 3)
      .map(async (group) => await user1Api.create(group)),
  )

  user2Api = await GroupsRestApi.build(playwright.request, 'user2')
  await user2Api.create(testGroupsData[3])

  await page.goto('/groups')
})

test.afterEach(async () => {
  await user1Api.deleteAll()
  await user1Api.dispose()
  await user2Api.deleteAll()
  await user2Api.dispose()
})

async function testNonEditableGroup(page: Page, groupName: string) {
  await page.getByRole('row', {name: groupName}).click()
  await expect(page.getByLabel('group name')).toHaveText(groupName)
  const membersTable = page.getByRole('table')
  await expect(membersTable).toBeVisible()
  const membersRows = membersTable.getByRole('row')
  await expect(membersRows).toHaveCount(4)

  await expect(page.getByRole('button', {name: 'Edit'})).toHaveCount(0)
  await expect(page.getByRole('button', {name: 'Save'})).toHaveCount(0)
  await expect(page.getByRole('button', {name: 'Cancel'})).toHaveCount(0)
  await expect(page.getByRole('button', {name: /Delete Group/})).toHaveCount(0)

  await page
    .getByLabel('breadcrumb')
    .getByRole('link', {name: 'groups'})
    .click()
}

async function testEditGroup123(page: Page) {
  await page.getByRole('row', {name: 'Group 123'}).click()
  await expect(page.getByLabel('group name')).toHaveText('Group 123')
  const membersTable = page.getByRole('table')
  await expect(membersTable).toBeVisible()
  const membersRows = membersTable.getByRole('row')
  await expect(membersRows).toHaveCount(4)

  await page.getByRole('button', {name: 'Edit'}).click()
  await page.getByRole('row', {name: 'User2'}).getByRole('checkbox').check()
  await page.getByLabel('Remove selected members').click()
  await page.getByRole('button', {name: 'Add User'}).click()
  await page.getByPlaceholder('Username').fill('user5')
  await page.getByRole('option', {name: 'User5'}).click()
  await page.getByRole('button', {name: 'Add'}).click()
  await page.getByLabel('group name').fill('Group 135')
  await page.getByRole('button', {name: 'Save'}).click()

  await page.getByRole('button', {name: 'Edit'}).click()
  await page.getByLabel('group name').fill('Group 531')
  await page.getByRole('button', {name: 'Cancel'}).click()
  await expect(page.getByLabel('group name')).toHaveText('Group 135')

  await page
    .getByLabel('breadcrumb')
    .getByRole('link', {name: 'groups'})
    .click()
}

async function testDeleteGroup135(page: Page) {
  await page.getByRole('row', {name: 'Group 135'}).click()
  await expect(page.getByLabel('group name')).toHaveText('Group 135')
  await page.getByRole('button', {name: 'Edit'}).click()
  await page.getByRole('button', {name: 'Delete Group'}).click()
  await expect(page.getByRole('heading', {name: 'Delete Group'})).toBeVisible()
  await expect(page.getByRole('button', {name: 'Delete'})).toBeDisabled()
  await page.getByPlaceholder('Group Name').fill('Group 13')
  await expect(page.getByRole('button', {name: 'Delete'})).toBeDisabled()
  await page.getByPlaceholder('Group Name').fill('Group 135')
  await page.getByRole('button', {name: 'Delete'}).click()
}

test.describe(() => {
  test.use({storageState: {cookies: [], origins: []}})
  test('Groups page for guest', async ({page}) => {
    // Groups route is private -> guest sees the login card inside the app
    await expect(page.getByTestId('login-card')).toBeVisible()
    await expect(page.getByTestId('login-button')).toBeVisible()
    await expect(page.getByText(/sign in to view\s+groups/i)).toBeVisible()
    await expect(
      page.getByRole('heading', {level: 1, name: 'Groups'}),
    ).toHaveCount(0)
  })
})

test.describe(() => {
  test.use({storageState: users['user0'].authFile})
  test('Groups page for user0', async ({page}) => {
    await expect(
      page.getByRole('heading', {level: 1, name: 'Groups'}),
    ).toBeVisible()

    const groupsTable = page.getByRole('table')
    await expect(groupsTable).toBeVisible()
    const groupsRows = groupsTable.getByRole('row')
    await expect(groupsRows).toHaveCount(2)
    await expect(
      groupsRows.getByRole('cell', {name: 'No records to display'}),
    ).toHaveCount(1)
    await page.getByRole('checkbox', {name: 'My Groups', checked: true}).click()
    await expect(groupsRows).toHaveCount(5)

    await testNonEditableGroup(page, 'Group 123')
  })
})

test.describe('Groups (logged-in read-only user)', () => {
  test.use({storageState: users['user0'].authFile})
  test('Groups page for logged in user', async ({page}) => {
    await expect(
      page.getByRole('heading', {level: 1, name: 'Groups'}),
    ).toBeVisible()
    await expect(
      page.getByRole('button', {name: 'Create New Group'}),
    ).toBeEnabled()
    await expect(page.getByRole('checkbox', {name: 'My Groups'})).toBeEnabled()
    const groupsTable = page.getByRole('table')
    await expect(groupsTable).toBeVisible()
    const groupsRows = groupsTable.getByRole('row')

    await expect(groupsRows).toHaveCount(2)
    await expect(
      groupsRows.getByRole('cell', {name: 'No records to display'}),
    ).toHaveCount(1)
    const myGroups = page.getByRole('checkbox', {name: 'My Groups'})
    if (await myGroups.isChecked()) await myGroups.click()

    await expect(groupsRows).toHaveCount(5)
    await testNonEditableGroup(page, 'Group 123')
  })
})

test.describe(() => {
  test.use({storageState: users['user1'].authFile})
  test('Groups page for user1', async ({page}) => {
    await expect(
      page.getByRole('heading', {level: 1, name: 'Groups'}),
    ).toBeVisible()

    const rows = page.getByRole('table').getByRole('row')
    await expect(rows).toHaveCount(4)
    await expect(rows.getByText('Group 123')).toHaveCount(1)
    await expect(rows.getByText('Group 234')).toHaveCount(0)
    await page.getByRole('checkbox', {name: 'My Groups', checked: true}).click()
    await expect(rows).toHaveCount(5)
    await expect(rows.getByText('Group 234')).toHaveCount(1)

    await testNonEditableGroup(page, 'Group 234')
    await expect(
      page.getByRole('heading', {level: 1, name: 'Groups'}),
    ).toBeVisible()
    await expect(rows).toHaveCount(4)
    await expect(rows.getByText('Group 123')).toHaveCount(1)
    await expect(rows.getByText('Group 234')).toHaveCount(0)

    await testEditGroup123(page)
    await expect(
      page.getByRole('heading', {level: 1, name: 'Groups'}),
    ).toBeVisible()
    await expect(rows).toHaveCount(4)
    await expect(rows.getByText('Group 135')).toHaveCount(1)
    await expect(rows.getByText('Group 123')).toHaveCount(0)

    await testDeleteGroup135(page)
    await expect(
      page.getByRole('heading', {level: 1, name: 'Groups'}),
    ).toBeVisible()
    await expect(rows).toHaveCount(3)
    await expect(rows.getByText('Group 135')).toHaveCount(0)
  })
})
