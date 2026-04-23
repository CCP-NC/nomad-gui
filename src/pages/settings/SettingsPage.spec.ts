import {Page, expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {
  testHeading,
  testLoginCard,
  testUserProfile,
} from '../../utils/e2e.helper'

const user1 = users.user1

async function testPersonalAccessTokensPage(page: Page) {
  await testHeading(page, 3, 'Personal Access Tokens')
  await expect(
    page.getByRole('button', {name: 'Create new token'}),
  ).toBeVisible()
  await expect(
    page.getByText(
      'Personal access tokens let scripts and external tools access NOMAD on your behalf.',
    ),
  ).toBeVisible()

  await expect(page.getByPlaceholder('Search token name')).toBeVisible()
  await expect(page.getByRole('button', {name: /^All/})).toBeVisible()
  await expect(page.getByRole('button', {name: /^Active/})).toBeVisible()
  await expect(page.getByRole('button', {name: /^Expiring/})).toBeVisible()
  await expect(page.getByRole('button', {name: /^Revoked/})).toBeVisible()
  await expect(page.getByRole('button', {name: /^Expired/})).toBeVisible()
}

async function testCreatePersonalAccessTokenForm(page: Page) {
  await page.getByRole('button', {name: 'Create new token'}).click()

  await expect(page.getByLabel('Token name')).toBeVisible()
  await expect(
    page.locator('label').filter({hasText: 'Expiration date'}).first(),
  ).toBeVisible()
  await expect(page.getByLabel('Description')).toBeVisible()
  await expect(page.getByRole('heading', {name: 'Scopes'})).toBeVisible()
  await expect(page.getByRole('button', {name: 'Read only'})).toBeVisible()
  await expect(page.getByRole('button', {name: 'Unselect all'})).toBeVisible()
  await expect(page.getByPlaceholder('Search scopes')).toBeVisible()
  await expect(page.getByRole('button', {name: 'Create token'})).toBeVisible()
  await expect(page.getByRole('button', {name: 'Cancel'})).toBeVisible()
}

test.describe(() => {
  test.use({storageState: {cookies: [], origins: []}})
  test.skip('SettingsPage as guest', async ({page}) => {
    await page.goto(`/settings`)
    await testLoginCard(page)
    await page.goto(`/settings/profile`)
    await testLoginCard(page)
    await page.goto(`/settings/tokens`)
    await testLoginCard(page)
    await page.goto(`/settings/appearance`)
    await testLoginCard(page)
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

    await testHeading(page, 3, 'User Profile')
    await expect(
      page.getByRole('link', {name: 'Edit Profile'}),
    ).toHaveAttribute('href', /\/account$/)
    await testUserProfile(page, user1, true)
  })

  test('TokensSubpage as user1', async ({page}) => {
    await page.goto('/settings/tokens')
    await testPersonalAccessTokensPage(page)
    await testCreatePersonalAccessTokenForm(page)
  })

  test('AppearanceSubpage as user1', async ({page}) => {
    await page.goto('/settings/appearance')
    await testHeading(page, 3, 'Appearance')
  })
})
