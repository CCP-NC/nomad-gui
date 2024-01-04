import {expect, test} from '@playwright/test'

test.beforeEach(async ({page, baseURL}) => {
  if (baseURL) await page.goto(baseURL)
})

test('has title', async ({page}) => {
  await expect(page).toHaveTitle(/NOMAD/)
})

test('uploads link', async ({page}) => {
  await page.getByRole('link', {name: 'Manage data'}).click()

  await expect(page.getByRole('heading', {name: 'Projects'})).toBeVisible()
})
