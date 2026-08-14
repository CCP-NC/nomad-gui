import {Page, expect, test} from '@playwright/test'

import {ProjectsRestApi, setStorageForUser} from '../../utils/e2e.helper'

let uploadsApi: ProjectsRestApi
let uploadId: string | undefined
let page: Page

async function testDownloadFullFolder(
  page: Page,
  expectedDownloadName: string,
) {
  // The file actions are declared at two PageActions breakpoints, and
  // PageActions switches between layouts in CSS, so both download buttons are
  // in the DOM and only the active layout's one is shown. Without this filter
  // the testid resolves to two elements and strict mode fails.
  const downloadButton = page
    .getByTestId('download-file-or-folder')
    .filter({visible: true})
  await expect(downloadButton).toBeVisible()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    downloadButton.click(),
  ])
  test.expect(download.suggestedFilename()).toBe(expectedDownloadName)
}

test.beforeAll(async ({browser, playwright, browserName}) => {
  page = await browser.newPage()
  uploadsApi = await ProjectsRestApi.build(playwright.request, 'user0')
  const files = ['./infra/data/example_download_files.zip']
  // The file has the following structure:
  // .:
  // file_0.txt  file_1.txt  folder_A  folder_B
  //
  // ./folder_A:
  // file_A0.txt  file_A1.txt  folder_A0
  //
  // ./folder_A/folder_A0:
  //
  // ./folder_B:
  // file_B0.txt
  const upload = await uploadsApi.createProject(
    `myProject-${browserName}-${Date.now()}`,
    files,
  )
  uploadId = upload.upload_id
  await setStorageForUser(page, 'user0')
})
test.beforeEach(async () => {
  await page.goto(`/projects/${uploadId}`)
})
test.afterAll(async () => {
  if (uploadId) {
    await uploadsApi.deleteById(uploadId, {timeout: 60_000})
  }
  await uploadsApi.dispose()
})

test.skip('Project download', async () => {
  // Download in overview page
  await testDownloadFullFolder(page, `${uploadId}.zip`)

  // Download in files page
  page.goto(`/projects/${uploadId}/files`)
  await testDownloadFullFolder(page, `${uploadId}.zip`)
})

test.skip('Download nested folder', async () => {
  await page.getByText('folder_A').click()
  await testDownloadFullFolder(page, `folder_A.zip`)
})
test.skip('Download text file', async () => {
  await page.getByText('file_0.txt').click()
  await testDownloadFullFolder(page, `file_0.txt`)
})
test.skip('Download nested text file', async () => {
  await page.getByText('folder_A').click()
  await page.getByText('file_A0.txt').first().click()
  await testDownloadFullFolder(page, 'file_A0.txt')
})

async function testDownloadUsingRowActions({
  page,
  entityName,
  isFolder,
}: {
  page: Page
  entityName: string
  isFolder: boolean
}) {
  const tableRow = page.locator('tr', {hasText: entityName})
  await tableRow.getByLabel('Row Actions').click()
  const downloadButton = page.getByText('Download', {exact: true})
  await expect(downloadButton).toBeVisible()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    downloadButton.click(),
  ])
  test
    .expect(download.suggestedFilename())
    .toBe(`${entityName}${isFolder ? '.zip' : ''}`)
}
test.skip('Download single item using row actions', async () => {
  await testDownloadUsingRowActions({
    page,
    entityName: 'folder_A',
    isFolder: true,
  })
  page.reload()
  await testDownloadUsingRowActions({
    page,
    entityName: 'file_0.txt',
    isFolder: false,
  })
  page.reload()
  await page.getByText('folder_A').first().click()
  await testDownloadUsingRowActions({
    page,
    entityName: 'folder_A0',
    isFolder: true,
  })
  page.reload()
  await testDownloadUsingRowActions({
    page,
    entityName: 'file_A0.txt',
    isFolder: false,
  })
})

test.skip('Download multiple files', async () => {
  const items = [
    {name: 'folder_A', isFolder: true},
    {name: 'file_0.txt', isFolder: false},
  ]
  // Select multiple files
  for (let i = 0; i < items.length; i++) {
    const element = items[i]
    const tableRow = page.locator('tr', {hasText: element.name})
    await tableRow.getByRole('checkbox').click()
  }

  expect(page.getByText(`${items.length} of 4 row(s) selected`)).toBeVisible()

  // Hit download button
  await Promise.all([
    Promise.all(
      items.map((i) =>
        page.waitForEvent('download', {
          predicate: (download) =>
            download.suggestedFilename() ===
            `${i.name}${i.isFolder ? '.zip' : ''}`,
        }),
      ),
    ),
    page.getByTestId('CloudDownloadIcon').click(),
  ])
})
