import {Page, expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {testUserProfile, testValue} from '../../utils/e2e.helper'

const user1 = users.user1
const user2 = users.user2

async function testButton(
  page: Page,
  name: string,
  state: 'visible' | 'hidden' = 'visible',
) {
  const button = page.getByRole('button', {name})
  await expect(button).toBeVisible({visible: state == 'visible'})
}

test.describe(() => {
  test.use({storageState: {cookies: [], origins: []}})
  test('UserPage for user1 as guest', async ({page}) => {
    await page.goto(`/users/${user1.userId}`)
    await testValue(page, 'User', user1.fullName as string)
    await testUserProfile(page, user1)
    await testButton(page, 'To My Settings', 'hidden')
  })
})

test.describe(() => {
  test.use({storageState: user1.authFile})
  test('UserPage for user1 as user1', async ({page}) => {
    await page.goto(`/users/${user1.userId}`)
    await testValue(page, 'User', user1.fullName as string)
    await testUserProfile(page, user1)
    await testButton(page, 'To My Settings')
  })

  test('UserPage for user2 as user1', async ({page}) => {
    await page.goto(`/users/${user2.userId}`)
    await testValue(page, 'User', user2.fullName as string)
    await testUserProfile(page, user2)
    await testButton(page, 'To My Settings')
  })
})
