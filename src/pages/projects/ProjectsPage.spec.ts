import {expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

test.use({storageState: users['user1'].authFile})

const testProjectsData = [
  {upload_name: 'Project One'},
  {upload_name: 'Project Two'},
  {upload_name: 'Project Three'},
]

let projectsRestApi: ProjectsRestApi
let projectIds: string[] = []

test.beforeEach(async ({page, playwright, browserName}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))
  projectsRestApi = await ProjectsRestApi.build(playwright.request, 'user1')
  const createdProjects = await Promise.all(
    testProjectsData.map(async (project) =>
      projectsRestApi.create({
        upload_name: `${project.upload_name}-${browserName}-${Date.now()}`,
      }),
    ),
  )
  projectIds = createdProjects
    .map((project) => project.upload_id)
    .filter((id): id is string => !!id)
  await expect
    .poll(
      async () => {
        const res = await projectsRestApi.getAll()
        const ids = new Set(
          (res.data ?? [])
            .map((project) => project.upload_id)
            .filter((id): id is string => !!id),
        )
        return projectIds.every((id) => ids.has(id))
      },
      {
        message: 'Make sure that all the projects are being created',
        intervals: [1_000, 5_000, 10_000],
      },
    )
    .toBe(true)
  await page.goto('/projects')
  await page.reload()
})

test.afterEach(async () => {
  await Promise.all(
    projectIds.map((id) => projectsRestApi.deleteById(id, {timeout: 60_000})),
  )
  await projectsRestApi.dispose()
  projectIds = []
})

test.skip('Projects page interactions', async ({page}) => {
  await expect(page.getByText('Projects', {exact: true}).first()).toBeVisible()
  await expect(page.getByText('3 of 3')).toBeVisible()
  await page.getByLabel('Reload the projects').first().click()
  await page.getByLabel('API').first().click()
  await page.getByLabel('Show/Hide columns').first().click()
  await page.locator('.MuiBackdrop-root').click()
  await page.getByLabel('Toggle select all').nth(1).check()
  await expect(page.getByText('All are selected')).toBeVisible()
  await page.getByLabel('Toggle select all').nth(1).uncheck()
  await expect(page.getByText('project(s) selected')).toBeHidden()
})
