import {Page, expect, test} from '@playwright/test'
import {mkdtemp, rm, writeFile} from 'fs/promises'
import {tmpdir} from 'os'
import path from 'path'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

const hdf5File = 'hdf5_reference.h5'
const hdf5FixturePath = path.join(__dirname, 'fixtures', hdf5File)
const schemaMainfile = 'hdf5_schema.archive.yaml'
const dataMainfile = 'hdf5_data.archive.yaml'
const datasetPath = '/entry/data/value'
const referenceValue = `${hdf5File}#${datasetPath}`
const quantityLabel = 'Dataset'

function filesHref() {
  const path = `/projects/${projectId}/files/${hdf5File}`
  return new RegExp(`${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)
}

const schemaYaml = `definitions:
  sections:
    HDF5Example:
      base_sections:
        - nomad.datamodel.data.EntryData
      quantities:
        dataset:
          type:
            type_kind: custom
            type_data: nomad.datamodel.hdf5.HDF5Reference
`

const dataYaml = `data:
  m_def: '../upload/raw/${schemaMainfile}#HDF5Example'
  dataset: '${referenceValue}'
`

let projectId: string
let dataEntryId: string
let api: ProjectsRestApi
let tempDir: string | undefined

function fieldFormControl(page: Page, label: string) {
  return page
    .getByText(label, {exact: true})
    .locator(
      'xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," MuiFormControl-root ")][1]',
    )
}

async function createFixtures() {
  tempDir = await mkdtemp(path.join(tmpdir(), 'nomad-hdf5-reference-'))
  const schemaPath = path.join(tempDir, schemaMainfile)
  const dataPath = path.join(tempDir, dataMainfile)
  await writeFile(schemaPath, schemaYaml, 'utf-8')
  await writeFile(dataPath, dataYaml, 'utf-8')
  return {schemaPath, dataPath}
}

async function waitForDataEntry() {
  await expect
    .poll(
      async () => {
        const entries = await api.getEntries(projectId)
        const entry = entries.find((entry) =>
          (entry.mainfile_path ?? entry.mainfile)?.endsWith(dataMainfile),
        )
        if (!entry?.entry_id) return undefined
        if (entry.process_status && entry.process_status !== 'SUCCESS') {
          return undefined
        }
        dataEntryId = entry.entry_id
        return entry.entry_id
      },
      {
        timeout: 180_000,
        intervals: [1_000, 2_500, 5_000],
        message: 'Wait for the HDF5 reference fixtures to be processed',
      },
    )
    .toBeTruthy()
}

test.describe(() => {
  test.describe.configure({mode: 'serial', timeout: 240_000})
  test.use({storageState: users['user1'].authFile})

  test.beforeAll(async ({playwright, browserName}) => {
    test.setTimeout(240_000)
    api = await ProjectsRestApi.build(playwright.request, 'user1')
    const {schemaPath, dataPath} = await createFixtures()
    const project = await api.create({
      upload_name: `hdf5-reference-e2e-${browserName}-${Date.now()}`,
    })
    if (!project.upload_id) {
      throw new Error('Could not create the HDF5 reference test project')
    }
    projectId = project.upload_id
    await api.uploadRawFile(projectId, hdf5FixturePath)
    await api.uploadRawFile(projectId, schemaPath)
    await api.uploadRawFile(projectId, dataPath)
    await waitForDataEntry()
  })

  test.afterAll(async ({playwright: _playwright}, testInfo) => {
    void _playwright
    try {
      if (api && projectId) {
        await api.deleteById(projectId, {timeout: 60_000})
      }
    } catch (error) {
      testInfo.annotations.push({
        type: 'cleanup',
        description: error instanceof Error ? error.message : String(error),
      })
    } finally {
      if (api) await api.dispose()
      if (tempDir) await rm(tempDir, {recursive: true, force: true})
      tempDir = undefined
    }
  })

  test.beforeEach(async ({page}) => {
    test.setTimeout(240_000)
    await page.goto(
      `/projects/${projectId}/entries/${dataEntryId}/archive/data`,
    )
  })

  test('shows the reference path and previews the dataset while editing', async ({
    page,
  }) => {
    const field = fieldFormControl(page, quantityLabel)
    await expect(field.getByRole('textbox')).toHaveValue(referenceValue)

    const metaResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/h5grove/') &&
        response.url().includes(`file=${encodeURIComponent(hdf5File)}`) &&
        response.ok(),
    )

    await field.getByRole('button', {name: 'Open'}).click()

    await expect(page.getByTestId('hdf5-reference-preview')).toBeVisible()
    await expect(
      page.getByRole('link', {name: 'Open full page'}),
    ).toHaveAttribute('href', filesHref())
    await metaResponse

    await page.getByRole('button', {name: 'Close drawer'}).click()
    await expect(page.getByTestId('hdf5-reference-preview')).toBeHidden()
  })

  test('renders the path as a link that opens the preview in read-only mode', async ({
    page,
  }) => {
    await page.getByRole('checkbox', {name: 'Preview'}).click()

    const link = fieldFormControl(page, quantityLabel).getByRole('link')
    await expect(link).toHaveText(referenceValue)
    await expect(link).toHaveAttribute('href', filesHref())

    await link.click()

    await expect(page).toHaveURL(
      new RegExp(`/entries/${dataEntryId}/archive/data(\\?.*)?$`),
    )
    await expect(page.getByTestId('hdf5-reference-preview')).toBeVisible()
  })

  test('allows editing the reference path manually', async ({page}) => {
    const editedReference = `${hdf5File}#/entry/data`
    const input = fieldFormControl(page, quantityLabel).getByRole('textbox')

    await input.fill(editedReference)
    await input.press('Enter')
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()

    await page.reload()
    await expect(
      fieldFormControl(page, quantityLabel).getByRole('textbox'),
    ).toHaveValue(editedReference)

    await input.fill(referenceValue)
    await input.press('Enter')
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
  })
})
