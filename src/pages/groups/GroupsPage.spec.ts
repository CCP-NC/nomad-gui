import {Page, expect, test} from '@playwright/test'

import {UserGroupEdit} from '../../models/userGroupEditRequestModels'
import {users} from '../../utils/e2e.data'
import {GroupsRestApi, testHeading, testLoginCard} from '../../utils/e2e.helper'

const rawTestGroupsData: UserGroupEdit[] = [
  {
    group_name: 'Group 123',
    members_info: [
      {user_id: 'user1', role: 'owner'},
      {user_id: 'user2', role: 'maintainer'},
      {user_id: 'user3', role: 'member'},
    ],
  },
  {
    group_name: 'Group 134',
    members_info: [
      {user_id: 'user1', role: 'owner'},
      {user_id: 'user3', role: 'maintainer'},
      {user_id: 'user4', role: 'member'},
    ],
  },
  {
    group_name: 'Group 124',
    members_info: [
      {user_id: 'user1', role: 'owner'},
      {user_id: 'user2', role: 'maintainer'},
      {user_id: 'user4', role: 'member'},
    ],
  },
  {
    group_name: 'Group 234',
    members_info: [
      {user_id: 'user2', role: 'owner'},
      {user_id: 'user3', role: 'maintainer'},
      {user_id: 'user4', role: 'member'},
    ],
  },
]
// replace username with user id in members
const testGroupsData = rawTestGroupsData.map((data) => {
  const members_info = data?.members_info?.map((m) => ({
    ...m,
    user_id: users[m.user_id].userId,
  }))
  const members = members_info?.map((m) => m.user_id)
  return {...data, members_info, members}
})

let user1Api: GroupsRestApi
let user2Api: GroupsRestApi

test.beforeEach(async ({page, playwright}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))

  user1Api = await GroupsRestApi.build(playwright.request, 'user1')
  await Promise.all(
    testGroupsData.slice(0, 3).map(async (g) => await user1Api.create(g)),
  )

  user2Api = await GroupsRestApi.build(playwright.request, 'user2')
  await user2Api.create(testGroupsData[3])

  await page.goto('/')
  await page.getByRole('button', {name: 'Skip tour'}).click()
})

test.afterEach(async () => {
  await user1Api.deleteAll()
  await user1Api.dispose()
  await user2Api.deleteAll()
  await user2Api.dispose()
})

async function testNonEditableGroup(page: Page, groupName: string) {
  await page.getByRole('row', {name: groupName}).click()
  await expect(page.getByLabel('Group name')).toHaveText(groupName)
  const membersTable = page.getByRole('table')
  await expect(membersTable).toBeVisible()
  const membersRows = membersTable.getByRole('row')
  await expect(membersRows).toHaveCount(4)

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
  await expect(page.getByLabel('Group name')).toHaveValue('Group 123')
  const membersTable = page.getByRole('table')
  await expect(membersTable).toBeVisible()
  const membersRows = membersTable.getByRole('row')
  await expect(membersRows).toHaveCount(4)

  await page
    .getByTestId('delete-user-22222222-2222-2222-2222-222222222222')
    .click()
  await page.getByPlaceholder('Username').fill('user5')
  await page.getByRole('option', {name: 'User5'}).click()
  await page.getByLabel('Group name').fill('Group 135')
  await page.getByRole('button', {name: 'Save'}).click()
  await expect(page.getByRole('button', {name: 'Save'})).toBeDisabled()

  await page.getByLabel('Group name').fill('Group 531')
  await page
    .getByLabel('breadcrumb')
    .getByRole('link', {name: 'groups'})
    .click()
  const unsavedChangesDialog = page.getByRole('dialog')
  await expect(
    unsavedChangesDialog.getByRole('heading', {
      name: 'Save changes before leaving?',
    }),
  ).toBeVisible()
  await unsavedChangesDialog.getByRole('button', {name: 'Cancel'}).click()
  await expect(page.getByLabel('Group name')).toHaveValue('Group 531')

  await page
    .getByLabel('breadcrumb')
    .getByRole('link', {name: 'groups'})
    .click()
  await page
    .getByRole('dialog')
    .getByRole('button', {name: 'Discard & leave'})
    .click()
}

async function testDeleteGroup135(page: Page) {
  await page.getByRole('row', {name: 'Group 135'}).click()
  await expect(page.getByLabel('Group name')).toHaveValue('Group 135')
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
    // Private route → guest sees login card
    await page.getByRole('link', {name: 'Groups'}).click()
    await testHeading(page, 2, 'Groups', 'hidden')
    await testLoginCard(page)
  })
})

test.describe(() => {
  test.use({storageState: users['user0'].authFile})
  test('Groups page for user0', async ({page}) => {
    await page.getByRole('link', {name: 'Groups'}).click()

    await testHeading(page, 2, 'Groups')

    const groupsTable = page.getByRole('table')
    await expect(groupsTable).toBeVisible()
    const groupsRows = groupsTable.getByRole('row')
    await expect(groupsRows).toHaveCount(2)
    await expect(
      groupsRows.getByRole('cell', {name: 'No records to display'}),
    ).toHaveCount(1)
    await page.getByRole('button', {name: 'All', exact: true}).click()
    await expect(groupsRows).toHaveCount(5)

    await testNonEditableGroup(page, 'Group 123')
  })
})

test.describe('Groups (logged-in read-only user)', () => {
  test.use({storageState: users['user0'].authFile})
  test('Groups page for logged in user', async ({page}) => {
    await page.getByRole('link', {name: 'Groups'}).click()
    await testHeading(page, 2, 'Groups')

    await expect(
      page.getByRole('button', {name: 'Create New Group'}),
    ).toBeEnabled()
    await expect(page.getByRole('button', {name: 'My groups'})).toBeEnabled()
    await expect(
      page.getByRole('button', {name: 'All', exact: true}),
    ).toBeEnabled()
    const groupsTable = page.getByRole('table')
    await expect(groupsTable).toBeVisible()
    const groupsRows = groupsTable.getByRole('row')

    await expect(groupsRows).toHaveCount(2)
    await expect(
      groupsRows.getByRole('cell', {name: 'No records to display'}),
    ).toHaveCount(1)
    // "My groups" is selected by default, "All" clears it.
    await page.getByRole('button', {name: 'All', exact: true}).click()

    await expect(groupsRows).toHaveCount(5)
    await testNonEditableGroup(page, 'Group 123')
  })
})

test.describe(() => {
  test.use({storageState: users['user1'].authFile})
  test('Groups page for user1', async ({page}) => {
    await page.getByRole('link', {name: 'Groups'}).click()
    await testHeading(page, 2, 'Groups')

    const rows = page.getByRole('table').getByRole('row')
    await expect(rows).toHaveCount(4)
    await expect(rows.getByText('Group 123')).toHaveCount(1)
    await expect(rows.getByText('Group 234')).toHaveCount(0)
    const myGroups = page.getByRole('button', {name: 'My groups'})
    const allGroups = page.getByRole('button', {name: 'All', exact: true})
    await allGroups.click()
    await expect(rows).toHaveCount(5)
    await expect(rows.getByText('Group 234')).toHaveCount(1)
    // The filter state is reflected in the URL, and does not leak an empty
    // user_id param.
    await expect(page).toHaveURL(/only_mine=false/)
    await expect(page).not.toHaveURL(/user_id/)

    await myGroups.click()
    await expect(rows).toHaveCount(4)
    await expect(page).toHaveURL(/only_mine=true/)
    await expect(page).not.toHaveURL(/user_id/)

    // Clicking the already selected chip keeps the filter as it is.
    await myGroups.click()
    await expect(rows).toHaveCount(4)
    await expect(page).toHaveURL(/only_mine=true/)

    await allGroups.click()
    await expect(rows).toHaveCount(5)

    await testNonEditableGroup(page, 'Group 234')
    await testHeading(page, 2, 'Groups')
    await expect(rows).toHaveCount(4)
    await expect(rows.getByText('Group 123')).toHaveCount(1)
    await expect(rows.getByText('Group 234')).toHaveCount(0)

    await testEditGroup123(page)
    await testHeading(page, 2, 'Groups')
    await expect(rows).toHaveCount(4)
    await expect(rows.getByText('Group 135')).toHaveCount(1)
    await expect(rows.getByText('Group 123')).toHaveCount(0)

    await testDeleteGroup135(page)
    await testHeading(page, 2, 'Groups')
    await expect(rows).toHaveCount(3)
    await expect(rows.getByText('Group 135')).toHaveCount(0)
  })
})
