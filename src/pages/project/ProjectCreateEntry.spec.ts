import {expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

test.use({storageState: users['user1'].authFile})

let projectApi: ProjectsRestApi
let projectId: string | undefined

test.beforeAll(async ({playwright}) => {
  test.setTimeout(180_000)
  projectApi = await ProjectsRestApi.build(playwright.request, 'user1')
  await projectApi.deleteAll({timeout: 60_000})

  const project = await projectApi.create({
    upload_name: `e2e-create-entry-${Date.now()}`,
  })
  if (!project.upload_id) {
    throw new Error('Creating the create-entry test project returned no id')
  }
  projectId = project.upload_id
  await projectApi.waitForProcessing(projectId)
})

test.afterAll(async ({playwright}, testInfo) => {
  test.setTimeout(120_000)
  void playwright
  try {
    if (projectId) {
      await projectApi.deleteById(projectId, {timeout: 60_000})
    }
  } catch (error) {
    testInfo.annotations.push({
      type: 'cleanup',
      description: error instanceof Error ? error.message : String(error),
    })
  } finally {
    await projectApi.dispose()
  }
})

test('creates an entry from a built-in schema', async ({page}) => {
  test.setTimeout(120_000)
  if (!projectId) {
    throw new Error('The create-entry test project was not initialized')
  }

  await page.goto(`/projects/${projectId}`)
  const newEntry = page.getByRole('button', {name: /New entry/i})
  await expect(newEntry).toBeVisible({timeout: 60_000})
  await newEntry.click()

  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox', {name: 'Search'}).fill('Mirage')

  const table = dialog.getByRole('table')
  const schema = table.getByRole('cell', {
    name: 'ELNMirage',
    exact: true,
  })
  await expect(schema).toBeVisible()
  await schema.click()

  const filename = dialog.getByRole('textbox', {name: 'filename'})
  await expect(filename).toBeVisible()
  await filename.fill(`dialog_mirage_${Date.now()}`)
  await dialog.getByRole('button', {name: 'Create', exact: true}).click()

  await expect(page).toHaveURL(
    new RegExp(`/projects/${projectId}/entries/[^/]+/archive/data`),
  )
  await expect(page.getByRole('heading', {name: 'ELNMirage'})).toBeVisible()
})
