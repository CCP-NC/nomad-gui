import {Locator, Page, expect, test} from '@playwright/test'
import path from 'path'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi, saveArchiveChanges} from '../../utils/e2e.helper'

let user1Api: ProjectsRestApi
let projectIdToCleanup: string | undefined
let entryIdToUse: string | undefined
const requiredEntryIds: Record<string, string> = {}
const elnMirageMDef = 'nomad_eln_mirage.schema_packages.eln_mirage.ELNMirage'
// References that show the label of the referenced section. The targets are
// created before the shared entry, which references them.
const sectionLabelReferences = [
  {
    quantity: 'edit_section_label_reference',
    label: 'Edit section label reference',
    source: 'label quantity',
    targetMDef:
      'nomad_eln_mirage.schema_packages.eln_mirage.ELNMirageLabeledSection',
    targetData: {title: 'Labeled target'},
    sectionLabel: 'Labeled target',
  },
  {
    quantity: 'edit_entry_data_reference',
    label: 'Edit entry data reference',
    source: 'inherited name quantity',
    targetMDef:
      'nomad_eln_mirage.schema_packages.eln_mirage.ELNMirageNamedSection',
    targetData: {name: 'Named target'},
    sectionLabel: 'Named target',
  },
]
const sectionLabelTargetIds: Record<string, string> = {}
const hdf5File = 'hdf5_reference.h5'
const hdf5FixturePath = path.join(__dirname, 'fixtures', hdf5File)
const nxdataFile = 'hdf5_nxdata.h5'
const nxdataFixturePath = path.join(__dirname, 'fixtures', nxdataFile)

function fieldCombobox(page: Page, label: string): Locator {
  return page
    .getByText(label, {exact: true})
    .locator(
      'xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," MuiFormControl-root ")][1]',
    )
    .getByRole('combobox')
}

function fieldTextbox(page: Page, label: string): Locator {
  return page
    .getByText(label, {exact: true})
    .locator(
      'xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," MuiFormControl-root ")][1]',
    )
    .getByRole('textbox')
}

function fieldRichText(page: Page, label: string): Locator {
  return page
    .getByText(label, {exact: true})
    .locator(
      'xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," MuiFormControl-root ")][1]',
    )
    .locator('[contenteditable="true"]')
}

function fieldFormControl(page: Page, label: string): Locator {
  return page
    .getByText(label, {exact: true})
    .locator(
      'xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," MuiFormControl-root ")][1]',
    )
}

test.beforeEach(async () => {
  test.setTimeout(120000)
})

test.describe(() => {
  test.use({storageState: users['user1'].authFile})

  test.beforeAll(async ({playwright, browserName}) => {
    test.setTimeout(180_000)
    user1Api = await ProjectsRestApi.build(playwright.request, 'user1')
    const project = await user1Api.create({
      upload_name: `e2e-eln-${browserName}-${Date.now()}`,
    })
    if (!project.upload_id) {
      throw new Error('Creating the ELN component test project returned no id')
    }
    projectIdToCleanup = project.upload_id
    await user1Api.waitForProcessing(projectIdToCleanup)
    for (const {quantity, targetMDef, targetData} of sectionLabelReferences) {
      sectionLabelTargetIds[quantity] = await user1Api.createEntry(
        projectIdToCleanup,
        `${quantity}_target_${Date.now()}`,
        targetMDef,
        targetData,
      )
    }
    // Each case edits a different quantity. Reusing the baseline entry avoids
    // waiting for entry processing in every beforeEach; cases still verify
    // their own save and reload persistence.
    entryIdToUse = await user1Api.createEntry(
      projectIdToCleanup,
      `mirage_${Date.now()}`,
      elnMirageMDef,
      {
        edit_required: 'Provided for component tests',
        edit_required_eln: 'Provided for component tests',
        ...Object.fromEntries(
          sectionLabelReferences.map(({quantity}) => [
            quantity,
            `../upload/archive/${sectionLabelTargetIds[quantity]}#/data`,
          ]),
        ),
      },
    )
    requiredEntryIds.edit_required = await user1Api.createEntry(
      projectIdToCleanup,
      `mirage_required_${Date.now()}`,
      elnMirageMDef,
      {edit_required_eln: 'Provided to isolate the direct argument'},
    )
    requiredEntryIds.edit_required_eln = await user1Api.createEntry(
      projectIdToCleanup,
      `mirage_required_eln_${Date.now()}`,
      elnMirageMDef,
      {edit_required: 'Provided to isolate the ELN annotation'},
    )
  })

  test.afterAll(async ({playwright}, testInfo) => {
    test.setTimeout(120_000)
    void playwright
    try {
      if (projectIdToCleanup) {
        await user1Api.deleteById(projectIdToCleanup, {timeout: 60_000})
      }
    } catch (error) {
      testInfo.annotations.push({
        type: 'cleanup',
        description: error instanceof Error ? error.message : String(error),
      })
    } finally {
      await user1Api.dispose()
    }
  })

  test.beforeEach(async ({page}) => {
    if (
      !projectIdToCleanup ||
      !entryIdToUse ||
      sectionLabelReferences.some(
        ({quantity}) => !sectionLabelTargetIds[quantity],
      ) ||
      !requiredEntryIds.edit_required ||
      !requiredEntryIds.edit_required_eln
    ) {
      throw new Error('The ELN component test fixtures were not initialized')
    }

    await page.goto(
      `/projects/${projectIdToCleanup}/entries/${entryIdToUse}/archive/data`,
    )
    await expect(page.getByRole('checkbox', {name: 'Preview'})).toBeVisible()
  })

  for (const {quantity, label, source} of [
    {
      quantity: 'edit_required',
      label: 'Edit required',
      source: 'Quantity argument',
    },
    {
      quantity: 'edit_required_eln',
      label: 'Edit required eln',
      source: 'ELN annotation',
    },
  ]) {
    test(`Enforce required quantity from ${source}`, async ({page}) => {
      await page.goto(
        `/projects/${projectIdToCleanup}/entries/${requiredEntryIds[quantity]}/archive/data`,
      )
      const field = page.getByRole('textbox', {name: label, exact: true})
      const fieldControl = page
        .getByText(label, {exact: true})
        .locator(
          'xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," MuiFormControl-root ")][1]',
        )
      await expect(field).toBeVisible()
      await expect(
        fieldControl.getByText('REQUIRED', {exact: true}),
      ).toBeVisible()

      // Make an unrelated change so that saving is enabled while the required
      // quantity is still empty.
      await page
        .getByRole('textbox', {name: 'Edit str'})
        .fill('Try to save without the required value')
      await page.getByRole('button', {name: 'Save'}).click()
      await expect(
        page.getByText(
          'Changes cannot be saved. 1 required quantity is missing.',
          {exact: true},
        ),
      ).toBeVisible()

      await field.fill('Required value')
      await saveArchiveChanges(page)
    })
  }

  test('Edit boolean quantity', async ({page}) => {
    await page.getByRole('button', {name: 'Yes', exact: true}).click()
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel('Edit bool')).toHaveText('true')
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel('Edit bool')).toHaveText('true')
    await page.getByRole('checkbox', {name: 'Preview'}).click()

    await page.getByRole('button', {name: 'No', exact: true}).click()
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel('Edit bool')).toHaveText('false')
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel('Edit bool')).toHaveText('false')
  })

  test('Edit integer number quantity', async ({page}) => {
    const name = 'Edit number int'
    const value = '123'
    await page.getByRole('textbox', {name}).fill(value)
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit float number quantity', async ({page}) => {
    const name = 'Edit number float'
    const value = '6.28'
    await page.getByRole('textbox', {name}).fill(value)
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit number with shape quantity', async ({page}) => {
    const values = ['10', '20', '30']
    const list = page.getByTestId('list-container')
    const addButton = list.getByRole('button', {name: 'Add item'})
    await expect(addButton).toBeVisible()

    for (let i = 0; i < values.length; i++) {
      await addButton.click()
      await list.getByRole('textbox').nth(i).fill(values[i])
    }

    await page.getByRole('checkbox', {name: 'Preview'}).click()
    for (const value of values) {
      await expect(list.getByText(value, {exact: true})).toBeVisible()
    }
    await saveArchiveChanges(page)
    await page.reload()
    for (const value of values) {
      await expect(list.getByText(value, {exact: true})).toBeVisible()
    }
  })

  test('Edit number with unit quantity', async ({page}) => {
    const name = 'Edit number with unit'
    const value = '2.5'
    const unitCombobox = fieldCombobox(page, name)
    await page.getByRole('textbox', {name}).fill(value)
    await expect(unitCombobox).toHaveValue('m')
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await expect(unitCombobox).toHaveValue('m')
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)

    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await unitCombobox.fill('mm')
    await unitCombobox.press('Enter')
    await expect(unitCombobox).toHaveValue('mm')
    await page.getByRole('textbox', {name}).fill('1500')
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await saveArchiveChanges(page)
    await page.reload()
    await expect(unitCombobox).toHaveValue('m')
    await expect(page.getByLabel(name)).toHaveText('1.5')
  })

  test('Edit string quantity', async ({page}) => {
    const name = 'Edit str'
    const value = 'http://example.com/path/to/file'
    await page.getByRole('textbox', {name}).fill(value)
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit URL quantity', async ({page}) => {
    const name = 'Edit url'
    const value = 'http://example.com/path/to/file'
    await page.getByRole('textbox', {name}).fill(value)
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit enum quantity', async ({page}) => {
    const name = 'Edit enum'
    const value = 'Option 5'
    const combobox = fieldCombobox(page, name)
    await combobox.click()
    await page.getByRole('option', {name: value, exact: true}).click()
    await expect(combobox).toHaveValue(value)

    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit radio enum quantity', async ({page}) => {
    const name = 'Edit radio enum'
    const value = 'Green'
    await page.getByRole('radio', {name: value}).click()

    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit slider quantity', async ({page}) => {
    const slider = page.getByRole('slider')
    await expect(slider).toHaveAttribute('aria-valuemin', '0')
    await expect(slider).toHaveAttribute('aria-valuemax', '10')

    await slider.focus()
    for (let i = 0; i < 7; i++) {
      await slider.press('ArrowRight')
    }
    await expect(slider).toHaveAttribute('aria-valuenow', '7')

    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '7')
  })

  test('Edit autocomplete quantity', async ({page}) => {
    const name = 'Edit autocomplete'
    const value = 'Cherry'

    const combobox = fieldCombobox(page, name)
    await combobox.click()
    await page.getByRole('option', {name: value, exact: true}).click()
    await expect(combobox).toHaveValue(value)

    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit datetime quantity', async ({page, browserName}) => {
    // MUI X's masked, sectioned date field cannot be reliably driven via
    // keyboard or fill() in Playwright on Firefox (a known limitation of the
    // sectioned input, not a product issue). The persistence logic is
    // browser-independent and is covered on Chromium.
    test.skip(
      browserName === 'firefox',
      'MUI X masked date input is not drivable via Playwright on Firefox',
    )
    const name = 'Edit datetime'
    const value = '06/22/2026 10:30 AM'
    const input = fieldTextbox(page, name)
    await input.click()
    await input.pressSequentially(value)
    await expect(input).toHaveValue(value)

    await saveArchiveChanges(page)
    await page.reload()
    await expect(fieldTextbox(page, name)).toHaveValue(value)
  })

  test('Edit rich text quantity', async ({page}) => {
    const name = 'Edit rich text'
    const value = 'Hello rich text'
    const editor = fieldRichText(page, name)
    await editor.click()
    await page.keyboard.insertText(value)
    await expect(editor).toContainText(value)
    await editor.blur()

    await saveArchiveChanges(page)
    await page.reload()
    await expect(fieldRichText(page, name)).toContainText(value)
  })

  test('Edit reference quantity', async ({page}) => {
    const name = 'Edit reference'
    const input = page.getByRole('textbox', {name})
    await expect(input).toHaveValue('')

    await page
      .getByRole('button', {name: 'Create and assign a new reference'})
      .click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox', {name: 'Name'}).fill('ref_target')

    const schemaRefetch = page
      .waitForResponse(
        (response) => {
          const pathname = new URL(response.url()).pathname
          return (
            response.request().method() === 'POST' &&
            pathname.endsWith('/entries/query') &&
            response.ok()
          )
        },
        {timeout: 10000},
      )
      .catch(() => undefined)

    await dialog.getByRole('button', {name: 'Create', exact: true}).click()
    await schemaRefetch
    await expect(dialog).not.toBeVisible()

    await expect(input).not.toHaveValue('')
    await saveArchiveChanges(page)
    const refreshedPage = await page.context().newPage()
    try {
      await refreshedPage.goto(page.url(), {waitUntil: 'domcontentloaded'})
      await expect(refreshedPage.getByRole('textbox', {name})).not.toHaveValue(
        '',
      )
    } finally {
      await refreshedPage.close()
    }
  })

  for (const {
    quantity,
    label,
    source,
    sectionLabel,
  } of sectionLabelReferences) {
    test(`Show section label from ${source} on reference quantity`, async ({
      page,
    }) => {
      const targetEntryId = sectionLabelTargetIds[quantity]
      const rawReference = `../upload/archive/${targetEntryId}#/data`
      const input = fieldTextbox(page, label)

      // Unfocused, the field shows the label resolved from the target archive.
      await expect(input).toHaveValue(sectionLabel)

      // Focused, the raw reference is shown so that it can be edited.
      await input.focus()
      await expect(input).toHaveValue(rawReference)
      await input.blur()
      await expect(input).toHaveValue(sectionLabel)

      // Preview mode links to the target using its label.
      await page.getByRole('checkbox', {name: 'Preview'}).click()
      const link = fieldFormControl(page, label).getByRole('link')
      await expect(link).toHaveText(sectionLabel)
      await expect(link).toHaveAttribute(
        'href',
        new RegExp(`/entries/${targetEntryId}/archive/data$`),
      )
    })
  }

  test('Edit file quantity', async ({page}) => {
    const name = 'Edit file'
    const value = 'mirage.txt'
    const input = page.getByRole('textbox', {name})
    await expect(input).toHaveValue('')
    await input.fill(value)
    await input.blur()

    await saveArchiveChanges(page)
    await page.reload()
    await expect(page.getByRole('textbox', {name})).toHaveValue(value)
  })

  test('Edit HDF5 reference quantity', async ({page}) => {
    const name = 'Edit hdf5 reference'
    const value = `${hdf5File}#/entry/data/value`
    const fileHref = new RegExp(
      `/projects/${projectIdToCleanup}/files/${hdf5File}$`,
    )
    // The referenced file has to exist in the project for the preview to load.
    await user1Api.uploadRawFile(projectIdToCleanup as string, hdf5FixturePath)

    const field = fieldFormControl(page, name)
    const input = field.getByRole('textbox')
    await expect(input).toHaveValue('')
    await input.fill(value)
    await input.press('Enter')
    await expect(input).toHaveValue(value)

    // Editing mode: the "Open" button previews the referenced dataset.
    await field.getByRole('button', {name: 'Open'}).click()
    await expect(page.getByTestId('hdf5-reference-preview')).toBeVisible()
    await expect(
      page.getByRole('link', {name: 'Open full page'}),
    ).toHaveAttribute('href', fileHref)
    await page.getByRole('button', {name: 'Close drawer'}).click()
    await expect(page.getByTestId('hdf5-reference-preview')).toBeHidden()

    // Preview mode: the reference is rendered as a link to the file.
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    const link = fieldFormControl(page, name).getByRole('link')
    await expect(link).toHaveText(value)
    await expect(link).toHaveAttribute('href', fileHref)
    await page.getByRole('checkbox', {name: 'Preview'}).click()

    await saveArchiveChanges(page)
    await page.reload()
    await expect(fieldTextbox(page, name)).toHaveValue(value)
  })

  test('Preview HDF5 reference to an annotated NXdata group', async ({
    page,
    browserName,
  }) => {
    const name = 'Edit hdf5 reference'
    const value = `${nxdataFile}#/entry/plot`
    await user1Api.uploadRawFile(
      projectIdToCleanup as string,
      nxdataFixturePath,
    )

    const field = fieldFormControl(page, name)
    const input = field.getByRole('textbox')
    await input.fill(value)
    await input.press('Enter')
    await field.getByRole('button', {name: 'Open'}).click()

    const preview = page.getByTestId('hdf5-reference-preview')
    await expect(preview).toBeVisible()
    // H5Web picks the NeXus visualization from the group's `signal`/`axes`
    // attributes and labels the axes with the datasets' `long_name`.
    await expect(preview.getByRole('tab', {name: 'NX Line'})).toHaveAttribute(
      'aria-selected',
      'true',
    )
    // The plot itself (including the axis labels) is drawn by H5Web in a
    // WebGL canvas, which headless Firefox cannot create on the CI runners.
    // Selecting the visualization above only needs the group's attributes and
    // is therefore verified in all browsers.
    if (browserName !== 'firefox') {
      await expect(
        preview.getByRole('figure', {name: 'my_y_label (m)'}),
      ).toBeVisible()
      await expect(preview.getByText('my_x_label (s)')).toBeVisible()
    }

    await page.getByRole('button', {name: 'Close drawer'}).click()
    await expect(preview).toBeHidden()
  })

  for (const name of ['Edit user', 'Edit author']) {
    test(`${name} quantity`, async ({page}) => {
      const combobox = fieldCombobox(page, name)
      await combobox.click()
      await combobox.fill('User2')
      await page.getByRole('option', {name: /User2FN/i}).click()
      await expect(combobox).toHaveValue(/User2FN/i)

      await saveArchiveChanges(page)
      await page.reload()
      await expect(fieldCombobox(page, name)).toHaveValue(/User2FN/i)
    })
  }
})
