import {Page, expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi} from '../../utils/e2e.helper'

// One project owned by user1, shared with a coauthor and a reviewer. user0 has
// no role in it.
const roles = {
  owner: users.user1,
  coauthor: users.user2,
  reviewer: users.user3,
  none: users.user0,
}

let projectsApi: ProjectsRestApi | undefined
let projectId: string | undefined

test.beforeAll(async ({playwright, browserName}) => {
  projectsApi = await ProjectsRestApi.build(
    playwright.request,
    roles.owner.username,
  )
  const project = await projectsApi.create({
    upload_name: `roles-${browserName}-${Date.now()}`,
  })
  projectId = project.upload_id
  await projectsApi.editMetadata(projectId!, {
    coauthors: [roles.coauthor.userId],
    reviewers: [roles.reviewer.userId],
  })
})

test.afterAll(async () => {
  if (!projectsApi) return
  try {
    if (projectId) expect(await projectsApi.delete(projectId)).toBe(true)
  } finally {
    await projectsApi.dispose()
    projectsApi = undefined
    projectId = undefined
  }
})

async function isDataciteEnabled(page: Page) {
  return page.evaluate(
    () =>
      !!(window as unknown as {nomadConfig?: {datacite?: {enabled?: boolean}}})
        .nomadConfig?.datacite?.enabled,
  )
}

async function expectSettingsTab(page: Page, visible: boolean) {
  await page.goto(`/projects/${projectId}`)
  await expect(page.getByRole('tab', {name: 'Overview'})).toBeVisible()
  await expect(page.getByRole('tab', {name: 'Settings'})).toHaveCount(
    visible ? 1 : 0,
  )
}

async function expectDoiSettingsLink(page: Page, visible: boolean) {
  if (!page.url().endsWith(`/projects/${projectId}`)) {
    await page.goto(`/projects/${projectId}`)
  }
  await expect(page.getByText('Publication')).toBeVisible()
  await expect(page.getByRole('link', {name: 'go to Settings'})).toHaveCount(
    visible ? 1 : 0,
  )
}

async function expectSettingsNavigation(page: Page) {
  await page.goto(`/projects/${projectId}/settings`)
  for (const name of ['General', 'Collaborators', 'Visibility']) {
    await expect(page.getByRole('treeitem', {name})).toBeVisible()
  }
}

async function expectNoSettings(page: Page, message: string) {
  await page.goto(`/projects/${projectId}/settings`)
  await expect(page.getByText(message, {exact: true})).toBeVisible()
  await expect(page.getByRole('treeitem', {name: 'General'})).toHaveCount(0)
}

test.describe('owner', () => {
  test.use({storageState: roles.owner.authFile})

  test('has the settings tab and all settings enabled', async ({page}) => {
    await expectSettingsTab(page, true)
    await expectSettingsNavigation(page)

    await expect(page.getByRole('button', {name: 'Save'})).toBeEnabled()
    await expect(page.getByRole('button', {name: /^Publish/})).toBeEnabled()
    await expect(
      page.getByRole('button', {name: 'Transfer Ownership'}),
    ).toBeEnabled()
    await expect(
      page.getByRole('button', {name: 'Delete Project'}),
    ).toBeEnabled()
    await expect(page.getByText(/Only the project owner/)).toHaveCount(0)
    if (await isDataciteEnabled(page)) {
      // Assigning a DOI also requires a published project
      await expect(page.getByRole('button', {name: 'Assign DOI'})).toBeVisible()
    }
  })

  test('sees the DOI settings link on the overview', async ({page}) => {
    await page.goto(`/projects/${projectId}`)
    await expectDoiSettingsLink(page, await isDataciteEnabled(page))
  })
})

test.describe('coauthor', () => {
  test.use({storageState: roles.coauthor.authFile})

  test('has the settings tab with owner-only actions disabled', async ({
    page,
  }) => {
    await expectSettingsTab(page, true)
    await expectSettingsNavigation(page)

    await expect(page.getByRole('button', {name: 'Save'})).toBeEnabled()
    await expect(page.getByRole('button', {name: /^Publish/})).toBeEnabled()
    await expect(
      page.getByRole('button', {name: 'Transfer Ownership'}),
    ).toBeDisabled()
    await expect(
      page.getByText('Only the project owner can transfer ownership.'),
    ).toBeVisible()
    await expect(
      page.getByRole('button', {name: 'Delete Project'}),
    ).toBeDisabled()
    await expect(
      page.getByText('Only the project owner can delete this project.'),
    ).toBeVisible()
    if (await isDataciteEnabled(page)) {
      await expect(
        page.getByRole('button', {name: 'Assign DOI'}),
      ).toBeDisabled()
      await expect(
        page.getByText('Only the project owner can assign a DOI.'),
      ).toBeVisible()
    }
  })

  test('can open the collaborators and visibility settings', async ({page}) => {
    await page.goto(`/projects/${projectId}/settings/collaborators`)
    await expect(page.getByRole('button', {name: 'Save'})).toBeEnabled()

    await page.goto(`/projects/${projectId}/settings/visibility`)
    await expect(page.getByRole('button', {name: 'Save'})).toBeEnabled()
  })

  test('does not see the DOI settings link on the overview', async ({page}) => {
    await expectDoiSettingsLink(page, false)
  })
})

test.describe('reviewer', () => {
  test.use({storageState: roles.reviewer.authFile})

  test('has no settings tab and no settings page', async ({page}) => {
    await expectSettingsTab(page, false)
    await expectNoSettings(page, 'Page not found')
  })

  test('does not see the DOI settings link on the overview', async ({page}) => {
    await expectDoiSettingsLink(page, false)
  })
})

test.describe('user without a role', () => {
  test.use({storageState: roles.none.authFile})

  test('has no settings page', async ({page}) => {
    // The unpublished project is private, so the project page itself is not
    // accessible and there is no tab to check. Signed-in users without access
    // see "Unauthorized" instead of the sign-in prompt.
    await expectNoSettings(page, 'Unauthorized')
  })
})
