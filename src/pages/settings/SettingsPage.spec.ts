import {Page, expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {
  testHeading,
  testLoginCard,
  testUserProfile,
} from '../../utils/e2e.helper'

const user1 = users.user1

async function testAppTokenForm(page: Page) {
  await page.getByRole('button', {name: 'Copy token to clipboard'}).click()
  const oldToken = await page.evaluate('navigator.clipboard.readText()')
  expect(oldToken).toContain('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.')
}

test.describe(() => {
  test.use({storageState: {cookies: [], origins: []}})
  test('SettingsPage as guest', async ({page}) => {
    await page.goto(`/settings`)
    await testLoginCard(page, 'settings')
    await page.goto(`/settings/profile`)
    await testLoginCard(page, 'settings')
    await page.goto(`/settings/tokens`)
    await testLoginCard(page, 'settings')
    await page.goto(`/settings/appearance`)
    await testLoginCard(page, 'settings')
  })
})

test.describe(() => {
  test.use({storageState: user1.authFile})
  test('ProfileSubmenu as user1', async ({page}) => {
    await page.goto('/')
    await page.getByRole('button', {name: 'Profile'}).click()
    await expect(page.getByRole('menuitem', {name: 'Profile'})).toBeVisible()
    await expect(page.getByRole('menuitem', {name: 'Settings'})).toBeVisible()
    await expect(page.getByRole('menuitem', {name: 'Logout'})).toBeVisible()
  })

  test('ProfileSubpage as user1', async ({page}) => {
    await page.goto('/settings/profile')

    await testHeading(page, 1, 'My Profile')
    await expect(
      page.getByRole('link', {name: 'Edit Profile'}),
    ).toHaveAttribute('href', /\/account$/)
    await testUserProfile(page, user1, true)
  })

  test('TokensSubpage as user1', async ({browserName, context, page}) => {
    await page.goto('/settings/tokens')
    await testHeading(page, 1, 'Tokens')
    await testHeading(page, 2, 'App token')

    if (browserName === 'chromium')
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await testAppTokenForm(page)
    await context.clearPermissions()
  })

  test('AppearanceSubpage as user1', async ({page}) => {
    await page.goto('/settings/appearance')

    await testHeading(page, 1, 'Appearance')
    await testHeading(page, 2, '[Theme switch placeholder]')
  })
})
