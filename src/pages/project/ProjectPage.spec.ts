import {expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi as ProjectRestApi} from '../../utils/e2e.helper'

test.use({storageState: users['user1'].authFile})

let projectApi: ProjectRestApi
let projectId: string | undefined

test.beforeEach(async ({page, playwright}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))
  projectApi = await ProjectRestApi.build(playwright.request, 'user1')
  await projectApi.deleteAll()
  const files = [
    './infra/src/nomad_plugin_gui/example_uploads/ui_demonstration/README.md',
  ]
  const project = await projectApi.createProject('myProject', files)
  await expect
    .poll(
      async () => {
        const res = await projectApi.getAll()
        return res?.pagination?.total
      },
      {
        message: 'Make sure that the project is created',
        intervals: [1_000, 5_000, 10_000],
      },
    )
    .toBe(1)

  projectId = project.upload_id
  await page.goto(`/projects/${projectId}`)
})

test.afterEach(async () => {
  await projectApi.deleteAll()
  await projectApi.dispose()
})

test('Project Page', async ({page}) => {
  // Load the overview page and see that README.md file in the project root is displayed
  await expect(page).toHaveURL(`http://localhost:3000/projects/${projectId}`)

  await expect(
    page.getByRole('heading', {name: 'Example ELN Models'}),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', {name: 'Feedback and Support'}),
  ).toBeVisible()

  // Open "files" section and see that README.md file is displayed
  await page.getByRole('button', {name: 'files', exact: true}).click()
  await expect(page).toHaveURL(
    `http://localhost:3000/projects/${projectId}/files`,
  )

  await expect(
    page.getByRole('heading', {name: 'Example ELN Models'}),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', {name: 'Feedback and Support'}),
  ).toBeVisible()

  // Open README.md file and see that it is displayed.
  await page.getByTestId('scroll-container').getByText('README.md').click()
  await expect(page).toHaveURL(
    `http://localhost:3000/projects/${projectId}/files/README.md`,
  )

  await expect(
    page.getByRole('heading', {name: 'Example ELN Models'}),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', {name: 'Feedback and Support'}),
  ).toBeVisible()

  const pageMenu = page.locator('[class*="Page-navigationColumn"]')
  await expect(pageMenu.getByRole('link', {name: 'settings'})).toBeVisible()
})
