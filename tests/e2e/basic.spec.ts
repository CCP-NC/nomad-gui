import {test, expect} from '@playwright/test'

test.beforeEach(async ({page, baseURL}) => {
  if (baseURL) await page.goto(baseURL)
  await page.evaluate(() => {
    window.MOCKFILE = './mockResponses.js'
  })
})

test('has title', async ({page}) => {
  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/NOMAD/)
})

test('uploads link', async ({page}) => {
  // Click the uploads link.
  await page.getByRole('link', {name: 'Uploads'}).click()

  // Expects page to have a heading with the name of Owned projects.
  await expect(
    page.getByRole('heading', {name: 'Owned projects'}),
  ).toBeVisible()
})
