import {Locator, Page, expect, test} from '@playwright/test'

import {getUserStorageKey} from '../../components/userStorage/StorageBackend'
import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

function tableRow(page: Page, name: string) {
  return page.locator('tr', {hasText: name})
}

function treeItem(page: Page, name: string) {
  return page.getByRole('tree').getByRole('link', {name, exact: true})
}

// PageActions renders one copy per breakpoint and hides inactive ones with
// CSS, so two of these buttons exist in the DOM - filter to the visible one.
function downloadButton(page: Page) {
  return page.locator('[data-testid="download-file-or-folder"]:visible')
}

// The <pre> sits in a `width: 0` box (enables horizontal scroll), which
// breaks Playwright's visibility check - assert on content instead.
function expectFileContent(page: Page, text: string, timeout?: number) {
  return expect(page.locator('pre')).toHaveText(text, {timeout})
}

// An upload's PUT resolves once the backend starts writing, not once it's
// done, so the table's one-shot refetch can beat the write - retry on reload.
async function expectRowVisible(page: Page, name: string) {
  const row = tableRow(page, name)
  try {
    await expect(row).toBeVisible({timeout: 10_000})
    return
  } catch {
    // fall through to reload/retry below
  }
  await expect(async () => {
    await page.reload()
    await expect(row).toBeVisible({timeout: 3_000})
  }).toPass({timeout: 15_000})
}

// Tree items nest, so every ancestor of a folder also "has" its link - the
// folder's own item is the innermost (last in document order) match.
function treeFolder(scope: Page | Locator, name: string) {
  const page = 'page' in scope ? scope.page() : scope
  return scope
    .getByRole('treeitem')
    .filter({has: page.getByRole('link', {name, exact: true})})
    .last()
}

async function createFolder(page: Page, name: string) {
  await page.getByTestId('create-new-folder-button').click()
  await page.getByPlaceholder('Folder Name').fill(name)
  await page.getByRole('button', {name: 'Create Folder'}).click()
  await expect(tableRow(page, name)).toBeVisible()
}

async function uploadFile(page: Page, name: string, content: string) {
  const fileChooserPromise = page.waitForEvent('filechooser')
  await page.getByRole('button', {name: 'Upload files', exact: true}).click()
  const fileChooser = await fileChooserPromise
  await fileChooser.setFiles({
    name,
    mimeType: 'text/plain',
    buffer: Buffer.from(content),
  })
  await expectRowVisible(page, name)
}

// The picker's row label only expands/collapses a folder - only its own
// checkbox selects it as the destination.
async function selectDestination(dialog: Locator, folder: string) {
  await dialog
    .getByText(folder, {exact: true})
    .locator('xpath=..')
    .getByRole('checkbox')
    .click()
}

// The copy/move dialog has no title - identify it by its prompt text.
function copyMoveDialog(page: Page) {
  return page
    .getByRole('dialog')
    .filter({hasText: 'Choose a destination folder'})
}

// Overwriting on copy/move/rename is not supported yet: the backend rejects
// name conflicts with an error toast, and the action's own dialog stays open
// so it has to be cancelled.
async function expectConflictRejected(dialog: Locator) {
  await expect(
    dialog.page().getByText('The provided path already exists.', {exact: true}),
  ).toBeVisible()
  await dialog.getByRole('button', {name: 'Cancel'}).click()
  await expect(dialog).toBeHidden()
}

async function uploadViaDragAndDrop(
  page: Page,
  fileName: string,
  content: string,
) {
  const dataTransfer = await page.evaluateHandle(
    ({name, content}) => {
      const transfer = new DataTransfer()
      transfer.items.add(new File([content], name, {type: 'text/plain'}))
      return transfer
    },
    {name: fileName, content},
  )
  const dropZone = page.locator('#project-files-dropzone')
  await dropZone.dispatchEvent('dragenter', {dataTransfer})
  await dropZone.dispatchEvent('dragover', {dataTransfer})
  await dropZone.dispatchEvent('drop', {dataTransfer})
}

// Row-action menus never close themselves (app-level gap), so callers must
// call `resetAfterRowAction` before opening another one.
async function clickRowAction(page: Page, rowText: string, itemName: string) {
  await tableRow(page, rowText).getByLabel('Row Actions').click()
  await page.getByRole('menuitem', {name: itemName}).click()
}

async function resetAfterRowAction(page: Page) {
  await page.reload()
}

test.use({
  storageState: users.user1.authFile,
  viewport: {width: 1280, height: 1200},
})
test.setTimeout(180_000)

let projectsApi: ProjectsRestApi | undefined
let projectId: string | undefined

test.beforeEach(async ({page, playwright, browserName}) => {
  projectsApi = await ProjectsRestApi.build(playwright.request, 'user1')
  // Auto-reprocessing adds unrelated network waits to every upload.
  await page.addInitScript(
    ({storageKey}) => {
      localStorage.setItem(
        storageKey,
        JSON.stringify({autoReprocessEnabled: false}),
      )
    },
    {storageKey: getUserStorageKey(users.user1.userId)},
  )

  await page.goto('/projects')
})

test.afterEach(async () => {
  if (!projectsApi) return
  try {
    if (projectId) {
      expect(await projectsApi.delete(projectId, {timeout: 10_000})).toBe(true)
    }
  } finally {
    await projectsApi.dispose()
    projectsApi = undefined
    projectId = undefined
  }
})

test('covers the main file operations workflow', async ({
  page,
  browserName,
}) => {
  const projectName = `file-operations-${browserName}-${Date.now()}`

  // --- Create a project through the UI -------------------------------------
  // Label is "Project name *" (required field) - match by substring.
  await page
    .getByRole('button', {name: 'New Project', exact: true})
    .first()
    .click()
  await page.getByLabel('Project name').fill(projectName)
  await page.getByRole('button', {name: 'Create', exact: true}).click()

  await page.waitForURL(/\/projects\/[^/]+$/)
  projectId = new URL(page.url()).pathname.split('/').pop()
  expect(projectId).toBeTruthy()

  // --- Open the Files tab ----------------------------------------------------
  await page.getByRole('tab', {name: 'Files'}).click()
  await page.waitForURL(/\/projects\/[^/]+\/files/)

  // --- Create a folder --------------------------------------------------------
  const folderNameBeforeRename = 'drafts'
  const folderName = 'lab-notes'
  await page.getByTestId('create-new-folder-button').click()
  await page.getByPlaceholder('Folder Name').fill(folderNameBeforeRename)
  await page.getByRole('button', {name: 'Create Folder'}).click()
  await expect(tableRow(page, folderNameBeforeRename)).toBeVisible()

  // --- Rename the folder -------------------------------------------------------
  await clickRowAction(page, folderNameBeforeRename, 'Rename')
  const renameFolderDialog = page.getByRole('dialog', {name: 'Rename folder'})
  await renameFolderDialog.getByRole('textbox').fill(folderName)
  await renameFolderDialog.getByRole('button', {name: 'Rename Folder'}).click()
  await expect(renameFolderDialog).toBeHidden()
  await expect(tableRow(page, folderNameBeforeRename)).toBeHidden()
  await expect(tableRow(page, folderName)).toBeVisible()
  await resetAfterRowAction(page)

  // --- Navigate into the folder -----------------------------------------------
  await tableRow(page, folderName).click()
  await page.waitForURL(new RegExp(`/files/${folderName}$`))

  // --- Upload a file -------------------------------------------------------
  const fileName = 'test.txt'
  const contentV1 = 'hello from v1'
  const fileChooserPromise = page.waitForEvent('filechooser')
  await page.getByRole('button', {name: 'Upload files', exact: true}).click()
  const fileChooser = await fileChooserPromise
  await fileChooser.setFiles({
    name: fileName,
    mimeType: 'text/plain',
    buffer: Buffer.from(contentV1),
  })

  await expectRowVisible(page, fileName)
  await expect(page.getByRole('tree').getByText(fileName)).toBeVisible()

  // --- Download the whole folder as a zip -------------------------------------
  const folderDownloadPromise = page.waitForEvent('download')
  await downloadButton(page).click()
  const folderDownload = await folderDownloadPromise
  expect(folderDownload.suggestedFilename()).toBe(`${folderName}.zip`)

  // --- Upload multiple files in a single action --------------------------------
  const multiFileChooserPromise = page.waitForEvent('filechooser')
  await page.getByRole('button', {name: 'Upload files', exact: true}).click()
  const multiFileChooser = await multiFileChooserPromise
  await multiFileChooser.setFiles([
    {name: 'multi-a.txt', mimeType: 'text/plain', buffer: Buffer.from('a')},
    {name: 'multi-b.txt', mimeType: 'text/plain', buffer: Buffer.from('b')},
  ])
  await expectRowVisible(page, 'multi-a.txt')
  await expectRowVisible(page, 'multi-b.txt')

  // --- Open the file from the table, then go back up -------------------------
  await tableRow(page, fileName).click()
  await expectFileContent(page, contentV1)

  // --- Download the open file via the same page-level button ------------------
  // A single open file downloads raw, uncompressed - no ".zip" suffix.
  const fileDownloadViaPageButtonPromise = page.waitForEvent('download')
  await downloadButton(page).click()
  const fileDownloadViaPageButton = await fileDownloadViaPageButtonPromise
  expect(fileDownloadViaPageButton.suggestedFilename()).toBe(fileName)

  // File preview has no "go to parent" button, so use the tree instead.
  await treeItem(page, folderName).click()
  await expect(tableRow(page, fileName)).toBeVisible()

  // --- "Go to parent directory" button (folder listing only) -----------------
  await page.getByRole('button', {name: 'Go to parent directory'}).click()
  await expect(tableRow(page, folderName)).toBeVisible()

  // --- Navigate back down and open the file from the tree --------------------
  await treeItem(page, folderName).click()
  await treeItem(page, fileName).click()
  await expectFileContent(page, contentV1)

  // --- Re-upload the same file name with different contents ------------------
  await treeItem(page, folderName).click()
  const contentV2 = 'hello from v2'
  await uploadViaDragAndDrop(page, fileName, contentV2)

  const dialog = page.getByRole('dialog', {name: 'Overwrite file'})
  await expect(dialog).toBeVisible()
  await page.getByRole('button', {name: 'Overwrite', exact: true}).click()
  await expect(dialog).toBeHidden()
  // The overwrite dialog closes when the upload *starts*, not when it
  // finishes - also wait for the upload progress dialog to close.
  await expect(page.getByRole('dialog', {name: 'Uploading data'})).toBeHidden({
    timeout: 15_000,
  })

  // Raw file endpoint can briefly serve pre-overwrite bytes - reload/retry.
  await tableRow(page, fileName).click()
  await expect(async () => {
    await page.reload()
    await expectFileContent(page, contentV2, 8_000)
  }).toPass({timeout: 40_000})

  // --- Upload a second file, then rename it -----------------------------------
  // Wait for the folder to render before dropping - the dropzone's listeners
  // may not be wired up right after a reload.
  await treeItem(page, folderName).click()
  await expect(tableRow(page, fileName)).toBeVisible()

  // --- Copy a file, keeping the original in place -----------------------------
  const copyName = 'test-copy.txt'
  await clickRowAction(page, fileName, 'Copy')
  const copyDialog = page.getByRole('dialog')
  await copyDialog.getByPlaceholder('New file name').fill(copyName)
  await copyDialog.getByRole('button', {name: 'Copy File'}).click()
  await expect(copyDialog).toBeHidden()
  await expectRowVisible(page, copyName)
  await expect(tableRow(page, fileName)).toBeVisible()
  await resetAfterRowAction(page)

  await treeItem(page, folderName).click()
  await tableRow(page, copyName).click()
  await expectFileContent(page, contentV2)
  await treeItem(page, folderName).click()
  await expect(tableRow(page, fileName)).toBeVisible()

  const draftName = 'draft.txt'
  const renamedName = 'notes.txt'
  await uploadViaDragAndDrop(page, draftName, 'draft content')
  await expectRowVisible(page, draftName)

  await clickRowAction(page, draftName, 'Rename')
  const renameDialog = page.getByRole('dialog', {name: 'Rename file'})
  await renameDialog.getByRole('textbox').fill(renamedName)
  await renameDialog.getByRole('button', {name: 'Rename File'}).click()
  await expect(renameDialog).toBeHidden()
  await expect(tableRow(page, draftName)).toBeHidden()
  await expect(tableRow(page, renamedName)).toBeVisible()
  await resetAfterRowAction(page)

  // --- Move the renamed file to the project root ------------------------------
  await clickRowAction(page, renamedName, 'Move')
  const moveDialog = page.getByRole('dialog')
  // The picker's row label only expands/collapses a folder - only its own
  // checkbox selects it as the destination, so scope to that sibling.
  await moveDialog
    .getByText('/ (root)', {exact: true})
    .locator('xpath=..')
    .getByRole('checkbox')
    .click()
  await moveDialog.getByRole('button', {name: 'Move File'}).click()
  await expect(moveDialog).toBeHidden()
  await expect(tableRow(page, renamedName)).toBeHidden()
  await resetAfterRowAction(page)

  await treeItem(page, '/ (root)').click()
  await expect(tableRow(page, renamedName)).toBeVisible()

  // --- Select all, then download everything in one action ---------------------
  await page.getByRole('checkbox', {name: 'Toggle select all'}).check()
  await expect(page.getByText('All are selected')).toBeVisible()
  const folderZipPromise = page.waitForEvent(
    'download',
    (download) => download.suggestedFilename() === `${folderName}.zip`,
  )
  const fileDownloadPromise = page.waitForEvent(
    'download',
    (download) => download.suggestedFilename() === renamedName,
  )
  await page.getByTestId('toolbar-download-selected').click()
  const [folderZip, multiFileDownload] = await Promise.all([
    folderZipPromise,
    fileDownloadPromise,
  ])
  expect(folderZip.suggestedFilename()).toBe(`${folderName}.zip`)
  expect(multiFileDownload.suggestedFilename()).toBe(renamedName)
  await tableRow(page, folderName).getByRole('checkbox').uncheck()
  await tableRow(page, renamedName).getByRole('checkbox').uncheck()

  // --- Download a single file through its own row action ----------------------
  const downloadPromise = page.waitForEvent('download')
  await clickRowAction(page, renamedName, 'Download')
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe(renamedName)
  await resetAfterRowAction(page)

  // --- Move a folder into another folder --------------------------------------
  // Not named "archive" - that collides with NOMAD's archive-data namespace.
  const folderToMoveName = 'old-notes'
  await page.getByTestId('create-new-folder-button').click()
  await page.getByPlaceholder('Folder Name').fill(folderToMoveName)
  await page.getByRole('button', {name: 'Create Folder'}).click()
  await expect(tableRow(page, folderToMoveName)).toBeVisible()

  await clickRowAction(page, folderToMoveName, 'Move')
  const moveFolderDialog = page.getByRole('dialog')
  await moveFolderDialog
    .getByText(folderName, {exact: true})
    .locator('xpath=..')
    .getByRole('checkbox')
    .click()
  await moveFolderDialog.getByRole('button', {name: 'Move Folder'}).click()
  await expect(moveFolderDialog).toBeHidden()
  await expect(tableRow(page, folderToMoveName)).toBeHidden()
  await resetAfterRowAction(page)

  await treeItem(page, folderName).click()
  await expect(tableRow(page, folderToMoveName)).toBeVisible()
  await treeItem(page, '/ (root)').click()

  // --- Copy a folder, keeping the original in place ----------------------------
  const folderCopyName = 'notes-backup'
  await clickRowAction(page, folderName, 'Copy')
  const copyFolderDialog = page.getByRole('dialog')
  await copyFolderDialog.getByPlaceholder('New file name').fill(folderCopyName)
  await copyFolderDialog.getByRole('button', {name: 'Copy Folder'}).click()
  await expect(copyFolderDialog).toBeHidden()
  await expectRowVisible(page, folderCopyName)
  await expect(tableRow(page, folderName)).toBeVisible()
  await resetAfterRowAction(page)

  await tableRow(page, folderCopyName).click()
  await page.waitForURL(new RegExp(`/files/${folderCopyName}$`))
  await tableRow(page, fileName).click()
  await expectFileContent(page, contentV2)
  await treeItem(page, '/ (root)').click()

  await clickRowAction(page, folderCopyName, 'Delete')
  await page.getByTestId('delete-elements-button').click()
  await expect(tableRow(page, folderCopyName)).toBeHidden()
  await resetAfterRowAction(page)

  // --- Delete a single file through its own row context menu ------------------
  const scratchName = 'scratch.txt'
  const scratchFileChooserPromise = page.waitForEvent('filechooser')
  await page.getByRole('button', {name: 'Upload files', exact: true}).click()
  const scratchFileChooser = await scratchFileChooserPromise
  await scratchFileChooser.setFiles({
    name: scratchName,
    mimeType: 'text/plain',
    buffer: Buffer.from('scratch content'),
  })
  await expectRowVisible(page, scratchName)

  await clickRowAction(page, scratchName, 'Delete')
  await page.getByTestId('delete-elements-button').click()
  await expect(tableRow(page, scratchName)).toBeHidden()
  await resetAfterRowAction(page)

  // --- Delete the file via the multi-select toolbar action --------------------
  await tableRow(page, renamedName).getByRole('checkbox').check()
  await page.getByTestId('toolbar-delete-selected').click()
  await page.getByTestId('delete-elements-button').click()
  await expect(tableRow(page, renamedName)).toBeHidden()

  // --- Delete a folder -----------------------------------------------------
  // Folder deletion shows an extra cross-project-reference warning.
  await clickRowAction(page, folderName, 'Delete')
  await expect(
    page.getByText(/may contain entries referenced by other projects/),
  ).toBeVisible()
  await page.getByTestId('delete-elements-button').click()
  await expect(tableRow(page, folderName)).toBeHidden()

  // --- Move a file onto an existing file with the same name -------------------
  const sourceFolder = 'inbox'
  const targetFolder = 'shelf'
  await createFolder(page, sourceFolder)
  await createFolder(page, targetFolder)

  const reportName = 'report.txt'
  await treeItem(page, targetFolder).click()
  await page.waitForURL(new RegExp(`/files/${targetFolder}$`))
  await uploadFile(page, reportName, 'report from shelf')
  await treeItem(page, sourceFolder).click()
  await page.waitForURL(new RegExp(`/files/${sourceFolder}$`))
  await uploadFile(page, reportName, 'report from inbox')

  await clickRowAction(page, reportName, 'Move')
  const moveReportDialog = copyMoveDialog(page)
  await selectDestination(moveReportDialog, targetFolder)
  await moveReportDialog.getByRole('button', {name: 'Move File'}).click()
  await expectConflictRejected(moveReportDialog)
  await resetAfterRowAction(page)

  // Neither file was touched.
  await expect(tableRow(page, reportName)).toBeVisible()
  await treeItem(page, targetFolder).click()
  await tableRow(page, reportName).click()
  await expectFileContent(page, 'report from shelf')

  // --- Move a folder onto an existing folder with the same name ---------------
  const batchName = 'batch'
  await treeItem(page, targetFolder).click()
  await createFolder(page, batchName)
  await tableRow(page, batchName).click()
  await uploadFile(page, 'shelf-only.txt', 'shelf batch')
  await treeItem(page, sourceFolder).click()
  await createFolder(page, batchName)
  await tableRow(page, batchName).click()
  await uploadFile(page, 'inbox-only.txt', 'inbox batch')
  await treeItem(page, sourceFolder).click()

  await clickRowAction(page, batchName, 'Move')
  const moveBatchDialog = copyMoveDialog(page)
  await selectDestination(moveBatchDialog, targetFolder)
  await moveBatchDialog.getByRole('button', {name: 'Move Folder'}).click()
  await expectConflictRejected(moveBatchDialog)
  await resetAfterRowAction(page)

  // Both folders keep their own contents.
  await expect(tableRow(page, batchName)).toBeVisible()
  await treeItem(page, targetFolder).click()
  await tableRow(page, batchName).click()
  await expect(tableRow(page, 'shelf-only.txt')).toBeVisible()
  await expect(tableRow(page, 'inbox-only.txt')).toBeHidden()

  // --- Copy a file onto an existing file with the same name -------------------
  const summaryName = 'summary.txt'
  await treeItem(page, targetFolder).click()
  await page.waitForURL(new RegExp(`/files/${targetFolder}$`))
  await uploadFile(page, summaryName, 'summary from shelf')
  await treeItem(page, sourceFolder).click()
  await page.waitForURL(new RegExp(`/files/${sourceFolder}$`))
  await uploadFile(page, summaryName, 'summary from inbox')
  // The target folder stays expanded in the tree after navigating away.
  const targetInTree = treeFolder(page, targetFolder)
  const sourceInTree = treeFolder(page, sourceFolder)
  await expect(
    targetInTree.getByRole('link', {name: summaryName, exact: true}),
  ).toBeVisible()

  await clickRowAction(page, summaryName, 'Copy')
  const copySummaryDialog = copyMoveDialog(page)
  await expect(copySummaryDialog.getByPlaceholder('New file name')).toHaveValue(
    summaryName,
  )
  await selectDestination(copySummaryDialog, targetFolder)
  await copySummaryDialog.getByRole('button', {name: 'Copy File'}).click()
  await expectConflictRejected(copySummaryDialog)
  // Close the still-open row-action menu without reloading (which would
  // collapse the tree) - while open, it hides the rest of the page from
  // role queries.
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toBeHidden()
  await expect(tableRow(page, summaryName)).toHaveCount(1)
  await expect(
    sourceInTree.getByRole('link', {name: summaryName, exact: true}),
  ).toBeVisible()
  await expect(
    targetInTree.getByRole('link', {name: summaryName, exact: true}),
  ).toHaveCount(1)
  await resetAfterRowAction(page)

  // The existing file keeps its contents.
  await treeItem(page, targetFolder).click()
  await tableRow(page, summaryName).click()
  await expectFileContent(page, 'summary from shelf')

  // --- Copy a folder onto an existing folder with the same name ---------------
  const bundleName = 'bundle'
  await treeItem(page, targetFolder).click()
  await page.waitForURL(new RegExp(`/files/${targetFolder}$`))
  await createFolder(page, bundleName)
  await tableRow(page, bundleName).click()
  await uploadFile(page, 'shelf-bundle.txt', 'shelf bundle')
  await treeItem(page, sourceFolder).click()
  await page.waitForURL(new RegExp(`/files/${sourceFolder}$`))
  await createFolder(page, bundleName)
  await tableRow(page, bundleName).click()
  await uploadFile(page, 'inbox-bundle.txt', 'inbox bundle')
  await treeItem(page, sourceFolder).click()

  await clickRowAction(page, bundleName, 'Copy')
  const copyBundleDialog = copyMoveDialog(page)
  await selectDestination(copyBundleDialog, targetFolder)
  await copyBundleDialog.getByRole('button', {name: 'Copy Folder'}).click()
  await expectConflictRejected(copyBundleDialog)
  await resetAfterRowAction(page)

  // The existing folder keeps its own contents.
  await treeItem(page, targetFolder).click()
  await tableRow(page, bundleName).click()
  await expect(tableRow(page, 'shelf-bundle.txt')).toBeVisible()
  await expect(tableRow(page, 'inbox-bundle.txt')).toBeHidden()

  // --- Rename a file to the name of an existing file --------------------------
  const renameSourceName = 'alpha.txt'
  const renameTargetName = 'beta.txt'
  await treeItem(page, sourceFolder).click()
  await page.waitForURL(new RegExp(`/files/${sourceFolder}$`))
  await uploadFile(page, renameSourceName, 'alpha content')
  await uploadFile(page, renameTargetName, 'beta content')

  await clickRowAction(page, renameSourceName, 'Rename')
  const renameAlphaDialog = page.getByRole('dialog', {name: 'Rename file'})
  await renameAlphaDialog.getByRole('textbox').fill(renameTargetName)
  await renameAlphaDialog.getByRole('button', {name: 'Rename File'}).click()
  await expectConflictRejected(renameAlphaDialog)
  await resetAfterRowAction(page)

  // Both files are still there, each with its own contents.
  await expect(tableRow(page, renameSourceName)).toBeVisible()
  await tableRow(page, renameTargetName).click()
  await expectFileContent(page, 'beta content')

  // --- Rename a folder to the name of an existing folder ----------------------
  const renameSourceFolder = 'red'
  const renameTargetFolder = 'blue'
  // Create both folders side by side in the source folder, each with its own
  // file, so the final check can tell their contents apart.
  await treeItem(page, sourceFolder).click()
  await page.waitForURL(new RegExp(`/files/${sourceFolder}$`))
  await createFolder(page, renameSourceFolder)
  await tableRow(page, renameSourceFolder).click()
  await uploadFile(page, 'red.txt', 'red content')
  // Back up before creating the second folder, so it isn't nested in the first.
  await treeItem(page, sourceFolder).click()
  await page.waitForURL(new RegExp(`/files/${sourceFolder}$`))
  await createFolder(page, renameTargetFolder)
  await tableRow(page, renameTargetFolder).click()
  await uploadFile(page, 'blue.txt', 'blue content')
  // Back up again - the rename is a row action of the source folder's table.
  await treeItem(page, sourceFolder).click()

  await clickRowAction(page, renameSourceFolder, 'Rename')
  const renameRedDialog = page.getByRole('dialog', {
    name: 'Rename folder',
  })
  await renameRedDialog.getByRole('textbox').fill(renameTargetFolder)
  await renameRedDialog.getByRole('button', {name: 'Rename Folder'}).click()
  await expectConflictRejected(renameRedDialog)
  await resetAfterRowAction(page)

  // Both folders are still there, each with its own contents.
  await expect(tableRow(page, renameSourceFolder)).toBeVisible()
  await tableRow(page, renameTargetFolder).click()
  await expect(tableRow(page, 'blue.txt')).toBeVisible()
  await expect(tableRow(page, 'red.txt')).toBeHidden()
})
