import {expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {UploadsRestApi} from '../../utils/e2e.helper'

test.use({storageState: users['user1'].authFile})

const testUploadsData = [
  {upload_name: 'Upload One'},
  {upload_name: 'Upload Two'},
  {upload_name: 'Upload Three'},
]

let uploadsRestApi: UploadsRestApi

test.beforeEach(async ({page, playwright}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))
  uploadsRestApi = await UploadsRestApi.build(playwright.request, 'user1')
  await uploadsRestApi.deleteAll()
  await Promise.all(
    testUploadsData.map(async (upload) => await uploadsRestApi.create(upload)),
  )
  await expect
    .poll(
      async () => {
        const res = await uploadsRestApi.getAll()
        return res?.pagination?.total
      },
      {
        message: 'Make sure that all the uploads are being created',
        intervals: [1_000, 5_000, 10_000],
      },
    )
    .toBe(testUploadsData.length)
  await page.goto('/uploads')
  await page.reload()
})

test.afterEach(async () => {
  await uploadsRestApi.deleteAll()
  await uploadsRestApi.dispose()
})

test('Uploads page interactions', async ({page}) => {
  await expect(page.getByText('Projects', {exact: true}).first()).toBeVisible()
  await expect(page.getByText('3 of 3')).toBeVisible()
  await page.getByLabel('Reload the projects').first().click()
  await page.getByLabel('API').first().click()
  await page.getByLabel('Show/Hide columns').first().click()
  await page.locator('.MuiBackdrop-root').click()
  await page.getByLabel('Toggle select all').nth(1).check()
  await expect(page.getByText('3 of 3 project(s) selected')).toBeVisible()
  await page.getByLabel('Toggle select all').nth(1).uncheck()
  await expect(page.getByText('project(s) selected')).toBeHidden()
})
