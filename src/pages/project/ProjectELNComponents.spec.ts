import {Locator, Page, expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

let user1Api: ProjectsRestApi
let projectIdToCleanup: string | undefined
let entryIdToUse: string | undefined
const elnMirageMDef =
  'nomad_eln_mirage.schema_packages.eln_mirage.ELNMirage'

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

async function saveArchiveChanges(page: Page) {
  const saveResponse = page.waitForResponse((response) => {
    return (
      response.request().method() === 'POST' &&
      /\/entries\/[^/]+\/edit$/.test(response.url()) &&
      response.ok()
    )
  })

  await page.getByRole('button', {name: 'Save'}).click()
  await saveResponse
}

test.beforeEach(async () => {
  test.setTimeout(120000)
})

test.describe(() => {
  test.use({storageState: users['user1'].authFile})

  test.beforeAll(async ({playwright}) => {
    test.setTimeout(180_000)
    user1Api = await ProjectsRestApi.build(playwright.request, 'user1')
    // The backend limits the number of unpublished uploads. Clear stale
    // projects once, then reuse one project for all component cases instead of
    // creating and deleting one upload per test.
    await user1Api.deleteAll({timeout: 60_000})
    const project = await user1Api.create({
      upload_name: `e2e-eln-${Date.now()}`,
    })
    if (!project.upload_id) {
      throw new Error('Creating the ELN component test project returned no id')
    }
    projectIdToCleanup = project.upload_id
    await user1Api.waitForProcessing(projectIdToCleanup)
    // Each case edits a different quantity. Reusing the baseline entry avoids
    // waiting for entry processing in every beforeEach; cases still verify
    // their own save and reload persistence.
    entryIdToUse = await user1Api.createEntry(
      projectIdToCleanup,
      `mirage_${Date.now()}`,
      elnMirageMDef,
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
    if (!projectIdToCleanup || !entryIdToUse) {
      throw new Error('The ELN component test fixtures were not initialized')
    }

    await page.goto(
      `/projects/${projectIdToCleanup}/entries/${entryIdToUse}/archive/data`,
    )
  })

  test('Edit boolean quantity', async ({page}) => {
    await page.getByRole('radio', {name: 'true'}).click()
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel('Edit bool')).toHaveText('true')
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
    await page.reload()
    await expect(page.getByLabel('Edit bool')).toHaveText('true')
    await page.getByRole('checkbox', {name: 'Preview'}).click()

    await page.getByRole('radio', {name: 'false'}).click()
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel('Edit bool')).toHaveText('false')
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
    await page.reload()
    await expect(page.getByLabel('Edit bool')).toHaveText('false')
  })

  test('Edit integer number quantity', async ({page}) => {
    const name = 'Edit number int'
    const value = '123'
    await page.getByRole('textbox', {name}).fill(value)
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit float number quantity', async ({page}) => {
    const name = 'Edit number float'
    const value = '6.28'
    await page.getByRole('textbox', {name}).fill(value)
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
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
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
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
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)

    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await unitCombobox.fill('mm')
    await unitCombobox.press('Enter')
    await expect(unitCombobox).toHaveValue('mm')
    await page.getByRole('textbox', {name}).fill('1500')
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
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
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit URL quantity', async ({page}) => {
    const name = 'Edit url'
    const value = 'http://example.com/path/to/file'
    await page.getByRole('textbox', {name}).fill(value)
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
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
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
    await page.reload()
    await expect(page.getByLabel(name)).toHaveText(value)
  })

  test('Edit radio enum quantity', async ({page}) => {
    const name = 'Edit radio enum'
    const value = 'Green'
    await page.getByRole('radio', {name: value}).click()

    await page.getByRole('checkbox', {name: 'Preview'}).click()
    await expect(page.getByLabel(name)).toHaveText(value)
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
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

    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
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
    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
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

    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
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

    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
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
    // Creating the reference kicks off background refetches, so waiting for
    // the global loading bar to disappear is flakier than waiting for the save
    // request itself to finish.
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

  test('Edit file quantity', async ({page}) => {
    const name = 'Edit file'
    const value = 'mirage.txt'
    const input = page.getByRole('textbox', {name})
    await expect(input).toHaveValue('')
    await input.fill(value)
    await input.blur()

    await page.getByRole('button', {name: 'Save'}).click()
    await expect(page.getByRole('progressbar')).not.toBeVisible()
    await page.reload()
    await expect(page.getByRole('textbox', {name})).toHaveValue(value)
  })

  for (const name of ['Edit user', 'Edit author']) {
    test(`${name} quantity`, async ({page}) => {
      const combobox = fieldCombobox(page, name)
      await combobox.click()
      await combobox.fill('User2')
      await page.getByRole('option', {name: /User2FN/i}).click()
      await expect(combobox).toHaveValue(/User2FN/i)

      await page.getByRole('button', {name: 'Save'}).click()
      await expect(page.getByRole('progressbar')).not.toBeVisible()
      await page.reload()
      await expect(fieldCombobox(page, name)).toHaveValue(/User2FN/i)
    })
  }
})
