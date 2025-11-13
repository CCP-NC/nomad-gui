import {expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

test.use({storageState: users['user1'].authFile})

let projectsRestApi: ProjectsRestApi

test.beforeEach(async ({page, playwright}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))
  projectsRestApi = await ProjectsRestApi.build(playwright.request, 'user1')
  await projectsRestApi.deleteAll()
  const files = [
    './infra/src/nomad_plugin_gui/example_uploads/ui_demonstration/exercises/exercise_1_resistance.archive.json',
  ]
  await projectsRestApi.createProject('myProject', files)
  await expect
    .poll(
      async () => {
        const allProjects = await projectsRestApi.getAll()
        return allProjects?.pagination?.total
      },
      {
        intervals: [1_000, 5_000, 10_000],
        message: 'Make sure that the upload is ready',
      },
    )
    .toBe(1)
  await page.goto('/projects')
})

test.afterEach(async () => {
  await projectsRestApi.deleteAll()
  await projectsRestApi.dispose()
})

// This test will fail if running all the tests
// but if it is being running alone it will pass.
// It is a known problem that some tests are interdependant.
test.fixme('Projects page interactions', async ({page}) => {
  await expect(page.getByText('Projects', {exact: true}).first()).toBeVisible()
  await expect(page.getByText('1 of 1')).toBeVisible()
  // TODO: the following actions are not yet properly implemented
  //await page.getByLabel('Reload the projects').first().click()
  //await page.getByLabel('API').first().click()
  await expect(page.getByText('myProject')).toBeVisible()
  await expect(page.getByTestId('CheckIcon')).toBeVisible()
  await expect(page.getByTestId('VisibilityOffIcon')).toBeVisible()
  // await page.getByRole('cell', {name: 'processing'}).click()
  // await page.getByRole('link', {name: 'entries'}).click()
  // TODO: The upload gets stuck in `READY` stage, so the following tests don't work in CI yet.
  // await page.getByText('Exercise').nth(1).click()
  // await expect(
  //   page.getByTestId('scroll-container').locator('img'),
  // ).toBeVisible()
  // await expect(page.getByRole('textbox', {name: 'student name'})).toBeVisible()
  // await expect(page.getByRole('textbox', {name: 'student id'})).toBeVisible()
  // await expect(
  //   page.getByRole('textbox', {name: 'no value'}).first(),
  // ).toBeVisible()
  // await expect(page.getByText('−1−0.500.51−1−0.500.51Voltage')).toBeVisible()
  // await expect(
  //   page
  //     .locator('div')
  //     .filter({hasText: /^Normal text$/})
  //     .first(),
  // ).toBeVisible()
  // await expect(
  //   page.locator('div').filter({hasText: /^Enter a notes \.\.\.$/}),
  // ).toBeVisible()
  // await expect(page.getByRole('tab', {name: 'NX Line'})).toBeVisible()
  // await expect(page.getByTestId('x').getByRole('paragraph')).toBeVisible()
  // await expect(page.getByText('my_y_label (m)Reset')).toBeVisible()
})
