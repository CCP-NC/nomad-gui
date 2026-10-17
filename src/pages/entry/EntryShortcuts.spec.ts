import {Locator, Page, Request, expect, test} from '@playwright/test'
import {mkdtemp, rm, writeFile} from 'fs/promises'
import {tmpdir} from 'os'
import path from 'path'

import {ArchiveChange} from '../../models/entryEditRequestModels'
import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

const schemaMainfile = 'shortcuts.archive.yaml'
const schemaYaml = `definitions:
  sections:
    Shortcuts:
      base_sections:
        - nomad.datamodel.data.EntryData
      quantities:
        title:
          type: str
          m_annotations:
            eln:
              component: StringEditQuantity
              props:
                submitOnTypingDelay: -1
        location:
          type: str
          m_annotations:
            eln:
              component: StringEditQuantity
              props:
                submitOnTypingDelay: -1
        note:
          type: str
          m_annotations:
            eln:
              component: RichTextEditQuantity
              props:
                submitOnTypingDelay: -1
`

let api: ProjectsRestApi | undefined
let projectId: string | undefined

function visibleSave(page: Page) {
  return page.getByRole('button', {name: 'Save', exact: true})
}

function noteEditor(page: Page) {
  return page
    .getByText('Note', {exact: true})
    .locator(
      'xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," MuiFormControl-root ")][1]',
    )
    .getByRole('textbox')
}

async function saveWithShortcut(
  page: Page,
  field: Locator,
  entryId: string,
  expectedChange: Partial<ArchiveChange>,
) {
  const editPath = `/entries/${entryId}/edit`
  const isEdit = (request: Request) =>
    request.method() === 'POST' &&
    new URL(request.url()).pathname.endsWith(editPath)
  const requests: Request[] = []
  const recordRequest = (request: Request) => {
    if (isEdit(request)) requests.push(request)
  }
  page.on('request', recordRequest)

  // Keep the real backend request in flight while pressing Save again.
  // Responsive toolbar copies and repeated keypresses must share one save.
  let releaseSave!: () => void
  const pendingSave = new Promise<void>((resolve) => {
    releaseSave = resolve
  })
  const editUrl = `**${editPath}`
  await page.route(editUrl, async (route) => {
    await pendingSave
    await route.continue()
  })

  try {
    await Promise.all([
      page.waitForRequest(isEdit),
      field.press('ControlOrMeta+s'),
    ])
    await expect(visibleSave(page)).toBeDisabled()
    await page.keyboard.press('ControlOrMeta+s')
    const responsePromise = page.waitForResponse((response) =>
      isEdit(response.request()),
    )
    releaseSave()
    const response = await responsePromise
    expect(response.ok()).toBe(true)
    await expect(visibleSave(page)).toBeDisabled()
    if (!api || !projectId)
      throw new Error('Shortcut fixtures were not initialized')
    await api.waitForProcessing(projectId)
    // Reload also verifies persistence and completes the request observation
    // before asserting that there was exactly one POST.
    await page.reload()
    await expect(visibleSave(page)).toBeDisabled()
    expect(requests).toHaveLength(1)
    expect(requests[0].postDataJSON().changes).toEqual([
      expect.objectContaining(expectedChange),
    ])
  } finally {
    releaseSave()
    await page.unroute(editUrl)
    page.off('request', recordRequest)
  }
}

test.describe('Entry shortcuts', () => {
  test.use({storageState: users.user1.authFile})
  test.describe.configure({timeout: 120_000})

  test.beforeAll(async ({playwright, browserName}) => {
    test.setTimeout(180_000)
    api = await ProjectsRestApi.build(playwright.request, 'user1')
    const project = await api.create({
      upload_name: `e2e-shortcuts-${browserName}-${Date.now()}`,
    })
    projectId = project.upload_id
    if (!projectId)
      throw new Error('Could not create the shortcut test project')
    await api.waitForProcessing(projectId)

    const tempDir = await mkdtemp(path.join(tmpdir(), 'nomad-shortcuts-'))
    try {
      const schemaPath = path.join(tempDir, schemaMainfile)
      await writeFile(schemaPath, schemaYaml, 'utf-8')
      await api.uploadRawFile(projectId, schemaPath)
      await api.waitForProcessing(projectId)
      const entries = await api.getEntries(projectId)
      expect(
        entries.some(
          (entry) =>
            (entry.mainfile_path ?? entry.mainfile) === schemaMainfile &&
            entry.process_status === 'SUCCESS',
        ),
      ).toBe(true)
    } finally {
      await rm(tempDir, {recursive: true, force: true})
    }
  })

  test.afterAll(async () => {
    test.setTimeout(120_000)
    try {
      if (api && projectId) await api.deleteById(projectId, {timeout: 60_000})
    } finally {
      await api?.dispose()
    }
  })

  for (const view of ['overview', 'archive'] as const) {
    for (const width of [480, 1920]) {
      test(`undoes and redoes one edit at a time on the ${view} at ${width}px`, async ({
        page,
      }) => {
        if (!api || !projectId)
          throw new Error('Shortcut fixtures were not initialized')
        await page.setViewportSize({width, height: 1080})
        const entryId = await api.createEntry(
          projectId,
          `history_${view}_${width}_${Date.now()}`,
          `../upload/raw/${schemaMainfile}#Shortcuts`,
          {
            title: 'Original title',
            location: 'Original location',
            note: '<p>Original note</p>',
          },
        )
        await page.goto(
          `/projects/${projectId}/entries/${entryId}${view === 'archive' ? '/archive/data' : ''}`,
        )
        const undo = page.getByRole('button', {name: /^Undo \(/})
        const redo = page.getByRole('button', {name: /^Redo \(/})
        const title = page.getByRole('textbox', {name: 'Title', exact: true})
        const location = page.getByRole('textbox', {
          name: 'Location',
          exact: true,
        })
        await expect(undo).toBeDisabled()
        await expect(redo).toBeDisabled()
        // Hidden responsive buttons must not register extra global handlers.
        await expect(
          page.getByRole('button', {name: /^Undo \(/, includeHidden: true}),
        ).toHaveCount(2)
        await expect(
          page.getByRole('button', {name: /^Redo \(/, includeHidden: true}),
        ).toHaveCount(2)
        await title.fill('Edited title')
        await location.fill('Edited location')
        await location.blur()
        await expect(undo).toBeEnabled()

        await page.keyboard.press('ControlOrMeta+z')
        await expect(location).toHaveValue('Original location')
        await expect(title).toHaveValue('Edited title')
        await expect(undo).toBeEnabled()
        await expect(redo).toBeEnabled()
        await page.keyboard.press('ControlOrMeta+z')
        await expect(title).toHaveValue('Original title')
        await expect(undo).toBeDisabled()
        await expect(visibleSave(page)).toBeDisabled()

        await page.keyboard.press('ControlOrMeta+Shift+z')
        await expect(title).toHaveValue('Edited title')
        await expect(location).toHaveValue('Original location')
        await expect(redo).toBeEnabled()
        await page.keyboard.press('ControlOrMeta+y')
        await expect(location).toHaveValue('Edited location')
        await expect(redo).toBeDisabled()

        // Buttons and shortcuts operate on the same history, including after resize.
        await page.setViewportSize({
          width: width === 480 ? 1920 : 480,
          height: 1080,
        })
        await undo.click()
        await expect(location).toHaveValue('Original location')
        await expect(title).toHaveValue('Edited title')
        await redo.click()
        await expect(location).toHaveValue('Edited location')
        await page.keyboard.press('ControlOrMeta+z')
        await expect(location).toHaveValue('Original location')
        await expect(title).toHaveValue('Edited title')

        // Form-local undo must not consume the remaining archive edit.
        await location.press('End')
        await location.pressSequentially('x')
        await location.press('ControlOrMeta+z')
        await expect(location).toHaveValue('Original location')
        await expect(title).toHaveValue('Edited title')
        const editor = noteEditor(page)
        await expect(editor).toHaveText('Original note')
        await editor.press('ControlOrMeta+a')
        await editor.press('ArrowRight')
        await editor.pressSequentially('x')
        await expect(editor).toContainText('Original notex')
        await editor.press('ControlOrMeta+z')
        await expect(editor).toHaveText('Original note')
        await expect(title).toHaveValue('Edited title')
      })

      test(`saves focused edits once on the ${view} at ${width}px`, async ({
        page,
      }) => {
        if (!api || !projectId)
          throw new Error('Shortcut fixtures were not initialized')
        await page.setViewportSize({width, height: 1080})
        const entryId = await api.createEntry(
          projectId,
          `shortcuts_${view}_${width}_${Date.now()}`,
          `../upload/raw/${schemaMainfile}#Shortcuts`,
          {title: 'Original title', note: '<p>Original note</p>'},
        )
        await page.goto(
          `/projects/${projectId}/entries/${entryId}${view === 'archive' ? '/archive/data' : ''}`,
        )
        await expect(visibleSave(page)).toBeVisible()
        await expect(visibleSave(page)).toBeDisabled()

        // Both toolbar layouts stay mounted; only one is visible at a time.
        await expect(
          page.getByRole('button', {
            name: 'Save',
            exact: true,
            includeHidden: true,
          }),
        ).toHaveCount(2)

        const editor = noteEditor(page)
        await expect(editor).toContainText('Original note')
        await editor.fill('Saved rich text')
        await expect(editor).toBeFocused()
        // The fixture commits only on blur, making the first-edit regression
        // independent of Playwright's speed relative to the typing debounce.
        await expect(visibleSave(page)).toBeDisabled()
        await saveWithShortcut(page, editor, entryId, {
          path: 'data/note',
          new_value: expect.stringContaining('Saved rich text'),
        })
        await expect(noteEditor(page)).toContainText('Saved rich text')

        const title = page.getByRole('textbox', {name: 'Title', exact: true})
        await title.fill('Saved first text edit')
        await expect(title).toBeFocused()
        await expect(visibleSave(page)).toBeDisabled()
        await saveWithShortcut(page, title, entryId, {
          path: 'data/title',
          new_value: 'Saved first text edit',
        })
        await expect(title).toHaveValue('Saved first text edit')

        // An earlier committed draft must not hide the latest focused value.
        await title.fill('Committed draft')
        await title.blur()
        await expect(visibleSave(page)).toBeEnabled()
        await title.fill('Saved latest text')
        await expect(title).toBeFocused()
        await saveWithShortcut(page, title, entryId, {
          path: 'data/title',
          new_value: 'Saved latest text',
        })
        await expect(title).toHaveValue('Saved latest text')
      })
    }
  }
})
