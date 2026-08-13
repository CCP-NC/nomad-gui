import {Page, Response, expect, test} from '@playwright/test'

import {getUserStorageKey} from '../../components/userStorage/StorageBackend'
import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

test.use({storageState: users.user1.authFile})
test.setTimeout(90_000)

let projectsApi: ProjectsRestApi | undefined
let projectId: string | undefined

function waitForUploadResponse(page: Page) {
  if (!projectId) throw new Error('Upload test project is not initialized')
  const rawPath = `/uploads/${projectId}/raw/`
  return page.waitForResponse(
    (response) => {
      const url = new URL(response.url())
      return (
        response.request().method() === 'PUT' && url.pathname.endsWith(rawPath)
      )
    },
    {timeout: 60_000},
  )
}

async function expectUploadResponse(responsePromise: Promise<Response>) {
  const response = await responsePromise
  const responseBody = response.ok()
    ? ''
    : await response.text().catch(() => '<unreadable response body>')
  expect(
    response.ok(),
    `Upload failed with HTTP ${response.status()}: ${responseBody}`,
  ).toBe(true)
  expect(new URL(response.url()).searchParams.get('trigger_processing')).toBe(
    'false',
  )
}

test.beforeEach(async ({page, playwright, browserName}) => {
  projectsApi = undefined
  projectId = undefined
  await page.addInitScript(
    ({storageKey}) => {
      localStorage.setItem(
        storageKey,
        JSON.stringify({autoReprocessEnabled: false}),
      )
    },
    {storageKey: getUserStorageKey(users.user1.userId)},
  )
  projectsApi = await ProjectsRestApi.build(playwright.request, 'user1')
  const project = await projectsApi.create({
    upload_name: `upload-files-${browserName}-${Date.now()}`,
  })
  if (!project.upload_id) throw new Error('Created project has no upload ID')
  projectId = project.upload_id
  await projectsApi.waitForProcessing(projectId, {timeout: 60_000})

  await page.goto(`/projects/${projectId}/files`)
  await expect(
    page.getByRole('button', {name: 'Upload files', exact: true}),
  ).toBeEnabled()
})

test.afterEach(async ({page}) => {
  if (!projectsApi) return
  try {
    // If the test timed out while PUT was still in flight, close its browser
    // connection before asking the backend to delete the same project.
    await page.close({runBeforeUnload: false}).catch(() => undefined)
    if (projectId) {
      await projectsApi.deleteById(projectId, {timeout: 60_000})
    }
  } finally {
    await projectsApi.dispose()
    projectsApi = undefined
    projectId = undefined
  }
})

test('uploads a file through the Upload files button', async ({page}) => {
  const fileName = 'uploaded-through-button.txt'
  const fileChooserPromise = page.waitForEvent('filechooser')
  const uploadResponsePromise = waitForUploadResponse(page)

  await page.getByRole('button', {name: 'Upload files', exact: true}).click()
  const fileChooser = await fileChooserPromise
  await fileChooser.setFiles({
    name: fileName,
    mimeType: 'text/plain',
    buffer: Buffer.from('uploaded through the button'),
  })

  await expectUploadResponse(uploadResponsePromise)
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
  const uploadResponsePromise = waitForUploadResponse(page)
  await dropZone.dispatchEvent('dragover', {dataTransfer})
  await dropZone.dispatchEvent('drop', {dataTransfer})

  await expectUploadResponse(uploadResponsePromise)
})
