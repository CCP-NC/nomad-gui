import {Page, expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

test.use({storageState: users.user1.authFile})

let projectsApi: ProjectsRestApi
let projectId: string

async function expectFileInProject(page: Page, fileName: string) {
  await expect(
    page.getByRole('link', {name: fileName, exact: true}),
  ).toBeVisible({timeout: 30_000})
}

test.beforeEach(async ({page, playwright, browserName}, testInfo) => {
  testInfo.setTimeout(90_000)
  projectsApi = await ProjectsRestApi.build(playwright.request, 'user1')
  const project = await projectsApi.createProject(
    `upload-files-${browserName}-${Date.now()}`,
    [],
  )
  if (!project.upload_id) throw new Error('Created project has no upload ID')
  projectId = project.upload_id

  await page.goto(`/projects/${projectId}/files`)
  await expect(
    page.getByRole('button', {name: 'Upload files', exact: true}),
  ).toBeEnabled()
})

test.afterEach(async () => {
  await projectsApi.deleteById(projectId, {timeout: 60_000})
  await projectsApi.dispose()
})

test('uploads a file through the Upload files button', async ({page}) => {
  const fileName = 'uploaded-through-button.txt'
  const fileChooserPromise = page.waitForEvent('filechooser')

  await page.getByRole('button', {name: 'Upload files', exact: true}).click()
  const fileChooser = await fileChooserPromise
  await fileChooser.setFiles({
    name: fileName,
    mimeType: 'text/plain',
    buffer: Buffer.from('uploaded through the button'),
  })

  await expectFileInProject(page, fileName)
})

test('uploads a file dropped onto the project files table', async ({page}) => {
  const fileName = 'uploaded-through-drop.txt'
  const dropZone = page.locator('#project-files-dropzone')
  const dataTransfer = await page.evaluateHandle(
    ({name, content}) => {
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(new File([content], name, {type: 'text/plain'}))
      return dataTransfer
    },
    {name: fileName, content: 'uploaded through drag and drop'},
  )

  await dropZone.dispatchEvent('dragenter', {dataTransfer})
  await expect(page.getByText('Drop file to upload')).toBeVisible()
  await dropZone.dispatchEvent('drop', {dataTransfer})

  await expectFileInProject(page, fileName)
})
