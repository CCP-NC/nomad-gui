import {expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

let user1Api: ProjectsRestApi

test.beforeEach(async ({page, playwright}) => {
  test.setTimeout(60_000)
  user1Api = await ProjectsRestApi.build(playwright.request, 'user1')
  await user1Api.deleteAll()

  await page.goto('/')
})

test.afterEach(async () => {
  await user1Api.deleteAll()
  await user1Api.dispose()
})

test.describe(() => {
  test.use({storageState: users['user1'].authFile})
  test('Edit string quantity', async ({page}) => {
    await page.getByRole('link', {name: 'Projects'}).click()
    await page.getByRole('button', {name: 'New Project'}).click()
    await page.getByRole('button', {name: 'New Entry'}).click()

    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox', {name: 'Search'}).fill('Mirage')
    const table = dialog.getByRole('table')
    await table.getByRole('cell', {name: 'ELNMirage', exact: true}).click()
    await dialog.getByRole('button', {name: 'Next', exact: true}).click()
    await dialog.getByRole('textbox', {name: 'filename'}).fill('mirage_1')
    await dialog.getByRole('button', {name: 'Create'}).click()

    await page.getByRole('textbox', {name: 'Edit str'}).fill('Rainbow')
    await page.getByRole('button', {name: 'Save'}).click()
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    expect(page.getByLabel('Edit str')).toHaveText('Rainbow')
  })
})
