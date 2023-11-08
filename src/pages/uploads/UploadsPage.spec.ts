import {expect, test} from '@playwright/test'

test.beforeEach(async ({page, baseURL}) => {
  if (baseURL) await page.goto(`${baseURL}/uploads`)
})

test('Uploads page interactions', async ({page}) => {
  await expect(page.getByText('Owned projects')).toBeVisible()
  await expect(page.getByText('Projects shared with you')).toBeVisible()
  await page.getByLabel('Reload the projects').first().click()
  await page.getByLabel('API').first().click()
  await page.getByLabel('Show/Hide columns').first().click()
  await page.locator('.MuiBackdrop-root').click()
  await page.getByLabel('Toggle select all').nth(1).check()
  await page.getByText('10 of 10 row(s) selected').click()
  await page.getByLabel('Toggle select all').nth(1).uncheck()
  await page.getByLabel('10').first().click()
  await page.getByRole('option', {name: '5', exact: true}).click()
  await page.getByLabel('next page').first().click()
  await page.getByLabel('previous page').first().click()
  await page.getByLabel('5').first().click()
  await page.locator('#menu- div').first().click()
})
