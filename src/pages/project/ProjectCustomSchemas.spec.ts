import {Page, expect, test} from '@playwright/test'
import {mkdtemp, rm, writeFile} from 'fs/promises'
import {tmpdir} from 'os'
import path from 'path'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

const schemaMainfile = 'custom_schema.archive.yaml'
const dataMainfile = 'custom_data.archive.yaml'

const customSchemaYaml = `definitions:
  sections:
    Element:
      base_sections:
        - nomad.datamodel.data.ArchiveSection
      quantities:
        label:
          type: str
        density:
          type: np.float64
          unit: g/cm**3
        isotopes:
          type: int
          shape: ['*']
    Composition:
      base_sections:
        - nomad.datamodel.data.EntryData
      quantities:
        composition:
          type: str
        time:
          type: Datetime
          m_annotations:
            eln:
              component: DateTimeEditQuantity
              props:
                format: "yyyy-MM-dd HH:mm:ss"
                views: ["hours", "minutes", "seconds"]
        name:
          type: str
          m_annotations:
            eln:
              component: StringEditQuantity
        pass:
          type: str
          m_annotations:
            eln:
              component: StringEditQuantity
              props:
                type: password
      sub_sections:
        elements:
          section: Element
          repeats: true
`

const customDataYaml = `data:
  m_def: '../upload/raw/custom_schema.archive.yaml#Composition'
  composition: 'H2O'
  time: "2026-07-09T11:06:44.962000+00:00"
  name: myname
  pass: abc
  elements:
    - label: H
      density: 0.00008375
      isotopes: [1, 2, 3]
    - label: O
      density: 1.141
      isotopes: [16, 17, 18]
`

type UploadedFixtures = {
  tempDir: string
  schemaPath: string
  dataPath: string
}

let projectId: string
let user1Api: ProjectsRestApi
let uploadedFixtures: UploadedFixtures | undefined
const entryIdByMainfile = new Map<string, string>()

function isExplicitFailureStatus(status?: string) {
  return status === 'FAILURE' || status === 'FAILED'
}

function isPendingStatus(status?: string) {
  return !!status && status !== 'SUCCESS'
}

function formControlByLabel(page: Page, label: string) {
  return page
    .getByText(label, {exact: true})
    .locator(
      'xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," MuiFormControl-root ")][1]',
    )
}

function mainfileRowLocator(page: Page, mainfilePath: string) {
  return page.getByRole('row', {
    name: new RegExp(`${mainfilePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`),
  })
}

async function openArchivePath(page: Page, archivePath: string) {
  for (let attempt = 0; attempt < 12; attempt++) {
    try {
      await page.goto(archivePath)
      await expect(page).toHaveURL(new RegExp(`${archivePath}$`))
    } catch {
      await page.waitForTimeout(1_000)
      continue
    }

    const archiveError = page.getByRole('heading', {name: 'Unexpected error'})
    const loginCard = page.getByTestId('login-card')
    const archiveTitle = page.getByRole('heading', {name: 'Entry Archive'})
    if (
      !(await archiveError.isVisible()) &&
      !(await loginCard.isVisible()) &&
      (await archiveTitle.isVisible())
    ) {
      return
    }
    await page.waitForTimeout(2_000)
  }

  await expect(
    page.getByRole('heading', {name: 'Unexpected error'}),
  ).toBeHidden({
    timeout: 5_000,
  })
}

async function openEntryByMainfile(
  projectId: string,
  mainfilePath: string,
  page: Page,
) {
  const preloadedEntryId = entryIdByMainfile.get(mainfilePath)
  if (preloadedEntryId) {
    // The fixture setup preloads entry ids via the API, but callers still
    // expect this helper to land on the entry page.
    await page.goto(`/projects/${projectId}/entries/${preloadedEntryId}`)
    await expect(page).toHaveURL(
      new RegExp(`/projects/${projectId}/entries/${preloadedEntryId}$`),
    )
    return preloadedEntryId
  }

  await page.goto(`/projects/${projectId}/entries`)
  const row = mainfileRowLocator(page, mainfilePath)

  const refreshResultsButton = page.getByRole('button', {
    name: 'Refresh results',
  })
  for (let attempt = 0; attempt < 60; attempt++) {
    if (await row.first().isVisible()) {
      break
    }
    if (await refreshResultsButton.isVisible()) {
      await refreshResultsButton.click()
    }
    await page.waitForTimeout(1_500)
  }

  await expect(row.first()).toBeVisible({timeout: 5_000})

  await row.first().click()
  await expect(page).toHaveURL(
    new RegExp(`/projects/${projectId}/entries/[^/]+$`),
  )

  const entryMatch = page.url().match(/\/entries\/([^/?#]+)/)
  if (!entryMatch?.[1]) {
    throw new Error(`Could not extract entry id from URL: ${page.url()}`)
  }
  return entryMatch[1]
}

async function openEntryOverviewByMainfile(
  projectId: string,
  mainfilePath: string,
  page: Page,
) {
  const entryId = await openEntryByMainfile(projectId, mainfilePath, page)
  await page.goto(`/projects/${projectId}/entries/${entryId}`)
  await expect(page).toHaveURL(
    new RegExp(`/projects/${projectId}/entries/${entryId}$`),
  )
  return entryId
}

async function openEntryArchiveByMainfile(
  projectId: string,
  mainfilePath: string,
  page: Page,
) {
  const entryId = await openEntryByMainfile(projectId, mainfilePath, page)
  await openArchivePath(
    page,
    `/projects/${projectId}/entries/${entryId}/archive`,
  )
  return entryId
}

async function assertExactRenderedValuesForDataEntry(
  page: Page,
  projectId: string,
  dataEntryId: string,
) {
  await openArchivePath(
    page,
    `/projects/${projectId}/entries/${dataEntryId}/archive/data`,
  )
  await expect(page.getByText(/^H2O$/)).toBeVisible()

  await openArchivePath(
    page,
    `/projects/${projectId}/entries/${dataEntryId}/archive/data/elements/0`,
  )
  await expect(page.getByText(/^0\.00008375$/)).toBeVisible()

  await openArchivePath(
    page,
    `/projects/${projectId}/entries/${dataEntryId}/archive/data/elements/1`,
  )
  await expect(page.getByText(/^1\.141$/)).toBeVisible()
}

async function createInlineYamlFixtures(): Promise<UploadedFixtures> {
  const tempDir = await mkdtemp(path.join(tmpdir(), 'nomad-custom-schema-'))
  const schemaPath = path.join(tempDir, schemaMainfile)
  const dataPath = path.join(tempDir, dataMainfile)
  await writeFile(schemaPath, customSchemaYaml, 'utf-8')
  await writeFile(dataPath, customDataYaml, 'utf-8')
  return {tempDir, schemaPath, dataPath}
}

async function createProjectAndUploadFixtures(
  fixtures: UploadedFixtures,
  api: ProjectsRestApi,
  projectName: string,
) {
  const project = await api.create({upload_name: projectName})
  if (!project.upload_id) {
    throw new Error('Could not create project for custom schema E2E setup')
  }
  projectId = project.upload_id
  await api.uploadRawFile(projectId, fixtures.schemaPath)
  await api.uploadRawFile(projectId, fixtures.dataPath)

  await expect
    .poll(
      async () => {
        let upload
        let entries
        try {
          upload = await api.getById(projectId)
          entries = await api.getEntries(projectId)
        } catch {
          return 0
        }
        if (!upload) return 0
        if (isExplicitFailureStatus(upload.process_status)) {
          throw new Error(
            `Custom schema upload failed with status ${upload.process_status}`,
          )
        }

        const matched = new Map<string, string>()
        for (const entry of entries) {
          const mainfile = entry.mainfile_path ?? entry.mainfile
          const entryId = entry.entry_id
          if (!mainfile || !entryId) continue
          if (isExplicitFailureStatus(entry.process_status)) {
            throw new Error(
              `Custom schema entry ${mainfile} failed with status ${entry.process_status}`,
            )
          }
          if (isPendingStatus(entry.process_status)) continue

          if (mainfile.endsWith(schemaMainfile)) {
            matched.set(schemaMainfile, entryId)
          }
          if (mainfile.endsWith(dataMainfile)) {
            matched.set(dataMainfile, entryId)
          }
        }

        if (matched.size === 2) {
          entryIdByMainfile.clear()
          for (const [mainfile, entryId] of matched.entries()) {
            entryIdByMainfile.set(mainfile, entryId)
          }
        }

        return matched.size
      },
      {
        timeout: 180_000,
        intervals: [1_000, 2_500, 5_000],
        message: 'Wait for custom schema fixtures to be processed',
      },
    )
    .toBe(2)
}

test.describe(() => {
  test.describe.configure({mode: 'serial', timeout: 240_000})
  // Pin the browser timezone so the datetime quantity renders deterministically.
  // The stored value is 11:06:44 UTC and is expected to display as 13:06:44
  // (UTC+2) regardless of the machine/CI timezone.
  test.use({
    storageState: users['user1'].authFile,
    timezoneId: 'Europe/Berlin',
  })

  test.beforeAll(async ({playwright, browserName}) => {
    test.setTimeout(120_000)
    user1Api = await ProjectsRestApi.build(playwright.request, 'user1')
    uploadedFixtures = await createInlineYamlFixtures()
    await createProjectAndUploadFixtures(
      uploadedFixtures,
      user1Api,
      `custom-schema-e2e-${browserName}-${Date.now()}`,
    )
  })

  test.beforeEach(async ({page}) => {
    test.setTimeout(240_000)
    // eslint-disable-next-line
    page.on('console', (m) => console.log(m.text()))
  })

  test.afterAll(async ({playwright: _playwright}, testInfo) => {
    test.setTimeout(120_000)
    void _playwright
    try {
      if (user1Api && projectId) {
        await user1Api.deleteById(projectId, {timeout: 60_000})
      }
    } catch (error) {
      testInfo.annotations.push({
        type: 'cleanup',
        description: error instanceof Error ? error.message : String(error),
      })
    } finally {
      if (user1Api) {
        await user1Api.dispose()
      }
      if (uploadedFixtures?.tempDir) {
        await rm(uploadedFixtures.tempDir, {recursive: true, force: true})
      }
      uploadedFixtures = undefined
      entryIdByMainfile.clear()
    }
  })

  test('supports direct deep links for custom schema archive routes', async ({
    page,
  }) => {
    const schemaEntryId = await openEntryByMainfile(
      projectId,
      schemaMainfile,
      page,
    )
    await openArchivePath(
      page,
      `/projects/${projectId}/entries/${schemaEntryId}/archive/definitions`,
    )
    await expect(page).toHaveURL(
      new RegExp(
        `/projects/${projectId}/entries/${schemaEntryId}/archive/definitions$`,
      ),
    )

    const dataEntryId = await openEntryByMainfile(projectId, dataMainfile, page)
    await openArchivePath(
      page,
      `/projects/${projectId}/entries/${dataEntryId}/archive/data/elements/0`,
    )
    await expect(page).toHaveURL(
      new RegExp(
        `/projects/${projectId}/entries/${dataEntryId}/archive/data/elements/0$`,
      ),
    )
    await expect(page.getByText(/^0\.00008375$/)).toBeVisible()
  })

  test('renders custom schema package and custom data archive', async ({
    page,
  }) => {
    const schemaEntryId = await openEntryByMainfile(
      projectId,
      schemaMainfile,
      page,
    )
    await expect(page).toHaveURL(
      new RegExp(`/projects/${projectId}/entries/${schemaEntryId}$`),
    )
    await expect(
      page.getByRole('heading', {name: 'Entry overview'}),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', {name: 'Schema definitions'}),
    ).toBeVisible()
    await expect(page.getByText('Schema package')).toBeVisible()
    await expect(page.getByText('Composition')).toBeVisible()
    await expect(page.getByText('Element')).toBeVisible()
    await expect(page.getByText('No items to display.')).toBeHidden()

    const dataEntryId = await openEntryArchiveByMainfile(
      projectId,
      dataMainfile,
      page,
    )

    // the archive tree links to the same section
    const dataLink = page
      .getByTestId('archive-content')
      .getByRole('link', {name: 'Data', exact: true})
    await expect(dataLink).toBeVisible()
    await dataLink.click()
    await expect(page).toHaveURL(/\/archive\/data$/)
    await expect(page.getByText('H2O')).toBeVisible()
    const elementsButton = page.getByRole('button', {
      name: 'Elements',
      exact: true,
    })
    await expect(elementsButton).toBeVisible()
    await elementsButton.click()
    const hElementLink = page.getByRole('link', {name: 'H', exact: true})
    await expect(hElementLink).toBeVisible()
    await expect(page.getByRole('link', {name: 'O', exact: true})).toBeVisible()
    await hElementLink.click()
    await expect(page).toHaveURL(/\/archive\/data\/elements\/0$/)
    await expect(page.getByText(/density/i)).toBeVisible()
    await expect(page.getByText(/isotopes/i)).toBeVisible()

    await assertExactRenderedValuesForDataEntry(page, projectId, dataEntryId)
  })

  test('renders ELN datetime, string and password quantities with preview masking', async ({
    page,
  }) => {
    await openEntryOverviewByMainfile(projectId, dataMainfile, page)

    const previewCheckbox = page.getByRole('checkbox', {name: 'Preview'})
    await expect(previewCheckbox).toBeVisible()

    // --- Normal (edit) mode: time, name and pass render as editable inputs ---
    const timeInput = formControlByLabel(page, 'Time').getByRole('textbox')
    const nameInput = formControlByLabel(page, 'Name').getByRole('textbox')
    const passInput = formControlByLabel(page, 'Pass').locator('input')

    // The custom `format` (yyyy-MM-dd HH:mm:ss) is applied to the picker input.
    await expect(timeInput).toHaveValue('2026-07-09 13:06:44')
    await expect(nameInput).toHaveValue('myname')

    // The password lives in a native `type=password` input, so the plain value
    // "abc" is masked by the browser and is not rendered as text on the page.
    await expect(passInput).toHaveAttribute('type', 'password')
    await expect(passInput).toHaveValue('abc')
    await expect(page.getByText('abc')).toHaveCount(0)

    // --- Preview mode: quantities render as read-only typography ---
    await previewCheckbox.click()

    await expect(page.getByLabel('Time', {exact: true})).toHaveText(
      '2026-07-09 13:06:44',
    )
    await expect(page.getByLabel('Name', {exact: true})).toHaveText('myname')

    // In preview the password value is present in the DOM but visually masked
    // via CSS (-webkit-text-security: disc), matching DisplayString type=password.
    const passText = page.getByText('abc')
    await expect(passText).toBeVisible()
    await expect(passText).toHaveCSS('-webkit-text-security', 'disc')
  })
})
