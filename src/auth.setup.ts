import {Page, expect, test as setup} from '@playwright/test'

import {users} from './utils/e2e.data'

// see https://playwright.dev/docs/auth
async function setStorageForUser(page: Page, username: string) {
  const user = users[username]

  if (!user) {
    throw new Error(`User ${username} not found`)
  }

  if (!user.authFile) {
    throw new Error(`User ${username} has no authFile`)
  }

  await page.goto('http://localhost:3000/')
  await expect(page).toHaveURL(/http:\/\/localhost:3000/)
  await page.getByRole('button', {name: 'Login'}).click()
  await expect(page).toHaveURL(/http:\/\/localhost:8008\/.*/, {timeout: 1000})
  await page.getByLabel('Username or email').fill(user.username)
  await page.getByLabel('Password', {exact: true}).fill(user.password)
  await page.getByRole('button', {name: 'Sign In'}).click()
  await expect(page).toHaveURL(/http:\/\/localhost:3000/)
  await expect(page.getByRole('button', {name: 'Profile'})).toBeVisible()
  await page.context().storageState({path: user.authFile})
}

setup('authenticate as user0', async ({page}) => {
  await setStorageForUser(page, 'user0')
})

setup('authenticate as user1', async ({page}) => {
  await setStorageForUser(page, 'user1')
})
