import {test, expect} from '@playwright/test'

test.beforeEach(async ({page, baseURL}) => {
  if (baseURL) await page.goto(`${baseURL}/uploads`)
})

test('Uploads page interactions', async ({page}) => {
  await expect(page.getByText('Your uploads')).toBeVisible()
  await expect(page.getByText('ID')).toBeVisible()
  await page.getByRole('columnheader', {name: 'ID'}).click()
  await page.getByRole('columnheader', {name: 'Toggle select all'}).click()
  await page.getByRole('columnheader', {name: 'Name Unsorted'}).click()
  await page.getByRole('columnheader', { name: 'Actions' }).click();
  await page
    .getByRole('columnheader', {name: 'Process Status Unsorted'})
    .click()
  await page.getByRole('checkbox', {name: 'Toggle select all'}).check()
  await page.getByText('9 of 9 row(s) selected').click()
  await page.getByRole('checkbox', {name: 'Toggle select all'}).uncheck()
  await page
    .locator('div')
    .filter({hasText: /^Rows per page101-9 of 9$/})
    .nth(1)
    .click()
  await page
    .getByRole('row', {name: 'Toggle select row Click to copy s SUCCESS'})
    .getByRole('checkbox')
    .check()
  await page.getByText('1 of 9 row(s) selected').click()
  await page
    .getByRole('row', {name: 'Toggle select row Click to copy s SUCCESS'})
    .getByRole('checkbox')
    .uncheck()
  await page.getByText('Rows per page').click()
  await page.getByText('1-9 of 9').click()
  await page.getByLabel('10').click()
  await page.getByRole('option', {name: '5', exact: true}).click()
  await page.getByLabel('next page').click()
  await page.getByText('6-9 of 9').click()
  await page.getByLabel('previous page').click()
  await page.getByText('1-5 of 9').click()
  await page.getByLabel('last page').click()
  await page.getByText('6-9 of 9').click()
  await page.getByLabel('first page').click()
  await page.getByText('1-5 of 9').click()
  await page.getByLabel('Show/Hide columns').click()
  await page.getByLabel('ID', {exact: true}).uncheck()
  await page.getByLabel('ID', {exact: true}).click()
  await page.getByLabel('Name').uncheck()
  await page.getByLabel('Name').check()
  await page.locator('.MuiBackdrop-root').click()
  await page.getByLabel('Toggle density').click()
})
