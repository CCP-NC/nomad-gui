import {test, expect} from '@playwright/test'

test.beforeEach(async ({page, baseURL}) => {
  if (baseURL) await page.goto(`${baseURL}/uploads`)
})

test('Uploads page interactions', async ({page}) => {
  await expect(page.getByText('Owned projects')).toBeVisible()
  await expect(page.getByText('Projects shared with you')).toBeVisible()
  await page.getByRole('button', {name: 'Publish Status'}).first().click()
  await page.getByRole('menuitem', {name: 'Published', exact: true}).click()
  await page.getByRole('menuitem', {name: 'Published', exact: true}).click()
  await page.getByRole('menuitem', {name: 'Not published'}).click()
  await page.getByRole('menuitem', {name: 'Not published'}).click()
  await page.locator('.MuiBackdrop-root').click()
  await page.getByLabel('Reload the projects').first().click()
  await page.getByLabel('API').first().click()
  await page.getByLabel('Show/Hide columns').first().click()
  await page.locator('.MuiBackdrop-root').click()
  await page.getByLabel('Toggle select all').nth(1).check()
  await page.getByText('9 of 9 row(s) selected').click()
  await page.getByLabel('Toggle select all').nth(1).uncheck()
  await page.getByLabel('10').first().click()
  await page.getByRole('option', {name: '5', exact: true}).click()
  await page.getByLabel('next page').first().click()
  await page.getByLabel('previous page').first().click()
  await page.getByLabel('5').first().click()
  await page.locator('#menu- div').first().click()
})
