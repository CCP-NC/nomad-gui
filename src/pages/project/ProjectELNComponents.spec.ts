import {expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

let user1Api: ProjectsRestApi
let projectIdToCleanup: string | undefined

function projectIdFromUrl(url: string) {
  return new URL(url).pathname.match(/\/projects\/([^/]+)/)?.[1]
}

test.beforeEach(async ({page, playwright}) => {
  test.setTimeout(60_000)
  projectIdToCleanup = undefined
  user1Api = await ProjectsRestApi.build(playwright.request, 'user1')

  await page.goto('/')
  await page.getByRole('button', {name: 'Skip tour'}).click()
})

test.afterEach(async ({page: _page}, testInfo) => {
  void _page
  try {
    if (projectIdToCleanup) {
      await user1Api.deleteById(projectIdToCleanup, {timeout: 20_000})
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

test.describe(() => {
  test.use({storageState: users['user1'].authFile})

  test.beforeEach(async ({page}) => {
    // Create new project, entry ELNMirage
    await page.getByRole('link', {name: 'Projects'}).click()
    await page.getByRole('button', {name: 'New Project'}).click()
    await page.getByRole('button', {name: 'New Entry'}).click()

    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox', {name: 'Search'}).fill('Mirage')

    const table = dialog.getByRole('table')
    await table.getByRole('cell', {name: 'ELNMirage', exact: true}).click()
    await dialog.getByRole('button', {name: 'Next', exact: true}).click()
    await dialog.getByRole('textbox', {name: 'filename'}).fill('mirage_1')
    await dialog.getByRole('button', {name: 'Create'}).click()
    await expect(page).toHaveURL(/\/projects\/[^/]+/)
    projectIdToCleanup = projectIdFromUrl(page.url())

    // Check new preview is empty
    await page.getByRole('checkbox', {name: 'Preview'}).click()
    const data = page.getByRole('heading', {name: 'ELNMirage'})
    await expect(data).toBeVisible()
    const quantities = data.getByRole('heading', {name: 'Quantities'})
    await expect(quantities).not.toBeVisible()
    const subsections = data.getByRole('heading', {name: 'Subsections'})
    await expect(subsections).not.toBeVisible()
    await page.getByRole('checkbox', {name: 'Preview'}).click()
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
    const unitCombobox = page.getByRole('combobox')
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
})
