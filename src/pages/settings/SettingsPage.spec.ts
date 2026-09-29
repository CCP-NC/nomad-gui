import {Page, expect, test} from '@playwright/test'

import {users} from '../../utils/e2e.data'
import {
  testHeading,
  testLoginCard,
  testUserProfile,
} from '../../utils/e2e.helper'

const user1 = users.user1
const user0 = users.user0

/**
 * The token search field. The toolbar declares it at two PageActions
 * breakpoints, and PageActions switches between layouts in CSS, so both are in
 * the DOM and only the one matching the container width is shown. Filtering to
 * the visible one keeps this pointing at the field the user actually sees —
 * `.first()` would be wrong, since it would pick whichever layout is declared
 * first rather than whichever is active.
 */
function tokenSearchField(page: Page) {
  return page.getByPlaceholder('Search token name').filter({visible: true})
}

async function testPersonalAccessTokensPage(page: Page) {
  await testHeading(page, 2, 'Personal Access Tokens')
  await expect(
    page.getByRole('button', {name: 'Create new token'}),
  ).toBeVisible()
  await expect(
    page.getByText(
      'Personal access tokens let scripts and external tools access NOMAD on your behalf.',
    ),
  ).toBeVisible()

  await expect(tokenSearchField(page)).toBeVisible()
  await expect(page.getByRole('button', {name: /^All/})).toBeVisible()
  await expect(page.getByRole('button', {name: /^Active/})).toBeVisible()
  await expect(page.getByRole('button', {name: /^Expiring/})).toBeVisible()
  await expect(page.getByRole('button', {name: /^Revoked/})).toBeVisible()
  await expect(page.getByRole('button', {name: /^Expired/})).toBeVisible()
}

async function testCreatePersonalAccessTokenForm(page: Page) {
  await page.getByRole('button', {name: 'Create new token'}).click()

  await expect(page.getByLabel('Token name')).toBeVisible()
  await expect(
    page.locator('label').filter({hasText: 'Expiration date'}).first(),
  ).toBeVisible()
  await expect(page.getByLabel('Description', {exact: true})).toBeVisible()
  await expect(page.getByRole('heading', {name: 'Scopes'})).toBeVisible()
  await expect(page.getByRole('button', {name: 'Read only'})).toBeVisible()
  await expect(page.getByRole('button', {name: 'Unselect all'})).toBeVisible()
  await expect(page.getByPlaceholder('Search scopes')).toBeVisible()
  await expect(page.getByRole('button', {name: 'Create token'})).toBeVisible()
  await expect(page.getByRole('button', {name: 'Cancel'})).toBeVisible()
}

test.describe(() => {
  test.use({storageState: {cookies: [], origins: []}})
  test.skip('SettingsPage as guest', async ({page}) => {
    await page.goto(`/settings`)
    await testLoginCard(page)
    await page.goto(`/settings/profile`)
    await testLoginCard(page)
    await page.goto(`/settings/tokens`)
    await testLoginCard(page)
    await page.goto(`/settings/appearance`)
    await testLoginCard(page)
  })

  test('PAT page not available before login', async ({page}) => {
    await page.goto('/settings/tokens')
    await expect(
      page.getByRole('heading', {name: 'Authentication required'}),
    ).toBeVisible()
    await expect(
      page.getByText('You need to sign in to access this resource.'),
    ).toBeVisible()
    await expect(page.getByRole('button', {name: 'sign in'})).toBeVisible()
  })
})

test.describe(() => {
  test.use({storageState: user1.authFile})
  test('ProfileSubmenu as user1', async ({page}) => {
    await page.goto('/')
    await page.getByRole('button', {name: 'Skip tour'}).click()
    await page.getByRole('button', {name: 'Profile'}).click()
    await expect(page.getByRole('menuitem', {name: 'Profile'})).toBeVisible()
    await expect(page.getByRole('menuitem', {name: 'Settings'})).toBeVisible()
    await expect(page.getByRole('menuitem', {name: 'Logout'})).toBeVisible()
  })

  test('ProfileSubpage as user1', async ({page}) => {
    await page.goto('/settings/profile')

    await testHeading(page, 2, 'User Profile')
    await expect(
      page.getByRole('link', {name: 'Edit Profile'}),
    ).toHaveAttribute('href', /\/account$/)
    await testUserProfile(page, user1, true)
  })

  test('TokensSubpage as user1', async ({page}) => {
    await page.goto('/settings/tokens')
    await testPersonalAccessTokensPage(page)
    await testCreatePersonalAccessTokenForm(page)
  })

  test('AppearanceSubpage as user1', async ({page}) => {
    await page.goto('/settings/appearance')
    await testHeading(page, 2, 'Appearance')
  })
})

test.describe(() => {
  test.use({storageState: user0.authFile})

  // e2e tests for PAT page
  test('No token available when login first time', async ({page}) => {
    await page.goto('/settings/tokens')

    await expect(
      page.getByRole('heading', {name: 'Personal Access Tokens'}),
    ).toBeVisible()

    // "active" should be default chip
    await expect(page).toHaveURL(/summaryFilter=active/)

    // Check all chips (all/active/expiring/revoked/expired)
    const filters = [
      {label: /^All\b/i, summaryFilter: 'all'},
      {label: /^Active\b/i, summaryFilter: 'active'},
      {label: /^Expiring\b/i, summaryFilter: 'expiringSoon'},
      {label: /^Revoked\b/i, summaryFilter: 'revoked'},
      {label: /^Expired\b/i, summaryFilter: 'expired'},
    ] as const

    for (const filter of filters) {
      await page.getByRole('button', {name: filter.label}).click()
      await expect(page).toHaveURL(
        new RegExp(`summaryFilter=${filter.summaryFilter}`),
      )
      await expect(
        page.getByText('No personal access tokens found.'),
      ).toBeVisible()
    }
  })
})

test.describe(() => {
  test.use({storageState: user1.authFile})

  test('Check create new token form', async ({page}) => {
    await page.goto('/settings/tokens')

    await page.getByRole('button', {name: /^Create new token\b/i}).click()

    const createTokenSection = page.locator('.MuiCard-root', {
      has: page.getByRole('button', {name: /Create token/i}),
    })
    await expect(createTokenSection).toBeVisible()

    // "token name" is required field (otherwise "create token" button would be disabled)
    await createTokenSection.getByLabel(/Token name/i).fill('e2e-token')

    // Check visibility of most components
    await expect(createTokenSection.getByLabel(/Token name/i)).toBeVisible()
    await expect(
      createTokenSection
        .locator('label')
        .filter({hasText: /Expiration date/i})
        .first(),
    ).toBeVisible()
    await expect(createTokenSection.getByLabel(/Description/i)).toBeVisible()

    await expect(
      createTokenSection.getByRole('heading', {name: /Scopes/i}),
    ).toBeVisible()
    await expect(
      createTokenSection.getByText(
        'Select the backend scopes granted to this token.',
      ),
    ).toBeVisible()
    await expect(
      createTokenSection.getByPlaceholder('Search scopes'),
    ).toBeVisible()
    await expect(
      createTokenSection.getByRole('button', {name: /Read only/i}),
    ).toBeVisible()
    await expect(
      createTokenSection.getByRole('button', {name: /Unselect all/i}),
    ).toBeVisible()
    await expect(createTokenSection.getByText(/^uploads$/i)).toBeVisible()

    // "No expiration" option depends on configured max PAT lifetime
    const patMaxLifetime = await page.evaluate(() => {
      const config = (window as unknown as {nomadConfig?: {auth?: unknown}})
        .nomadConfig
      const auth = config?.auth as
        | {pat_max_lifetime?: number | null}
        | undefined
      return auth?.pat_max_lifetime ?? null
    })
    const noExpirationCheckbox = createTokenSection.getByRole('checkbox', {
      name: /no expiration/i,
    })
    if (patMaxLifetime == null) {
      await expect(noExpirationCheckbox).toBeVisible()
      await noExpirationCheckbox.click()
      await expect(
        page.getByText(
          'Setting no expiration is possible, but an expiration date is recommended for security.',
        ),
      ).toBeVisible()
    } else {
      await expect(noExpirationCheckbox).toHaveCount(0)
    }

    // TODO: why is checkbox unstable?
    const scopeCheckbox = (scope: string) =>
      createTokenSection
        .getByText(scope, {exact: true})
        .locator(
          'xpath=ancestor::div[1]/preceding-sibling::span[1]//input[@type="checkbox"]',
        )
        .first()

    // Check functionality of "read only" and "unselect all" buttons
    const readOnlyButton = createTokenSection.getByRole('button', {
      name: /Read only/i,
    })
    const unselectAllButton = createTokenSection.getByRole('button', {
      name: /Unselect all/i,
    })
    const createTokenButton = createTokenSection.getByRole('button', {
      name: /Create token/i,
    })

    await readOnlyButton.click()
    await expect(scopeCheckbox('uploads:read')).toBeChecked()
    await expect(scopeCheckbox('uploads:write')).not.toBeChecked()
    await expect(createTokenButton).toBeEnabled()

    await unselectAllButton.click()
    await expect(scopeCheckbox('uploads:read')).not.toBeChecked()
    await expect(scopeCheckbox('uploads:write')).not.toBeChecked()
    await expect(createTokenButton).toBeDisabled()

    // Check group selection behavior: clicking "uploads" selects all uploads scopes.
    await createTokenSection
      .getByText(/^uploads$/i)
      .first()
      .click()
    await expect(scopeCheckbox('uploads:read')).toBeChecked()
    await expect(scopeCheckbox('uploads:write')).toBeChecked()
    await expect(scopeCheckbox('uploads:publish')).toBeChecked()
    await expect(scopeCheckbox('uploads:process')).toBeChecked()
    await expect(scopeCheckbox('uploads:assign_doi')).toBeChecked()

    // Check scope-search behavior
    const searchScopesInput =
      createTokenSection.getByPlaceholder('Search scopes')

    await expect(createTokenSection.getByText(/^uploads$/i)).toBeVisible()

    await searchScopesInput.fill('nonexistent')
    await expect(
      createTokenSection.getByText('No scopes match your search.'),
    ).toBeVisible()

    await searchScopesInput.fill('uploads')
    await expect(createTokenSection.getByText('uploads:read')).toBeVisible()
    await expect(createTokenSection.getByText('uploads:write')).toBeVisible()

    await createTokenSection.getByRole('button', {name: /Cancel/i}).click()
  })

  test('Create -> rotate -> revoke PAT flow', async ({page}) => {
    test.setTimeout(60_000)
    await page.goto('/settings/tokens')

    const tokenName = `e2e-pat-${Date.now()}`
    const searchInput = tokenSearchField(page)

    await searchInput.fill(tokenName)
    await expect(
      page.getByText('No personal access tokens found.'),
    ).toBeVisible()
    await searchInput.fill('')

    // Create PAT
    await page.getByRole('button', {name: /^Create new token\b/i}).click()
    await page.getByLabel(/Token name/i).fill(tokenName)
    await page.getByRole('button', {name: /Read only/i}).click()
    await page.getByRole('button', {name: /Create token/i}).click()

    // Create success dialog
    const createSuccessDialog = page.getByRole('dialog')
    await expect(
      createSuccessDialog.getByRole('heading', {
        name: 'Personal access token created',
      }),
    ).toBeVisible()
    await expect(
      createSuccessDialog.getByText(
        'This token is only shown once. Copy it now before closing this dialog.',
      ),
    ).toBeVisible()
    await expect(createSuccessDialog.getByText(/^nomad_pat_/i)).toBeVisible()
    await expect(
      createSuccessDialog.getByRole('button', {name: /Copy token/i}),
    ).toBeVisible()
    await createSuccessDialog.getByRole('button', {name: /^Close$/i}).click()

    // Ensure just created PAT is shown in table
    await searchInput.fill(tokenName)
    await expect(page).toHaveURL(new RegExp(`search=${tokenName}`))
    const tokenRow = page.locator('tr', {hasText: tokenName}).first()
    await expect(tokenRow).toBeVisible()

    // Rotate PAT
    const rotateButton = tokenRow.getByRole('button', {name: 'Rotate token'})
    await rotateButton.click()
    const rotateDialog = page.getByRole('dialog')
    await expect(
      rotateDialog.getByRole('heading', {
        name: new RegExp(`Rotate the token '${tokenName}'\\?`),
      }),
    ).toBeVisible()
    await expect(
      rotateDialog.getByText(
        'Rotating revokes the current token and replaces it with a new one',
      ),
    ).toBeVisible()
    await expect(
      rotateDialog.getByText('This action cannot be undone'),
    ).toBeVisible()
    await rotateDialog.getByRole('button', {name: /^Rotate$/i}).click()

    // Rotate success dialog
    const rotateSuccessDialog = page.getByRole('dialog')
    await expect(
      rotateSuccessDialog.getByRole('heading', {
        name: 'Personal access token rotated',
      }),
    ).toBeVisible()
    await expect(
      rotateSuccessDialog.getByText(
        'This token is only shown once. Copy it now before closing this dialog.',
      ),
    ).toBeVisible()
    await rotateSuccessDialog.getByRole('button', {name: /^Close$/i}).click()

    // Revoke PAT dialog
    await searchInput.fill(tokenName)
    await expect(page).toHaveURL(new RegExp(`search=${tokenName}`))
    const tokenRowAfterRotate = page.locator('tr', {hasText: tokenName}).first()
    await expect(tokenRowAfterRotate).toBeVisible()
    const revokeButton = tokenRowAfterRotate.getByRole('button', {
      name: 'Revoke token',
    })
    await revokeButton.click()
    const revokeDialog = page.getByRole('dialog')
    await expect(
      revokeDialog.getByRole('heading', {
        name: new RegExp(`Revoke the token '${tokenName}'\\?`),
      }),
    ).toBeVisible()
    await expect(
      revokeDialog.getByText('This action cannot be undone'),
    ).toBeVisible()
    await revokeDialog.getByRole('button', {name: /^Revoke$/i}).click()

    // Verify both token appears as "revoked"
    await page.getByRole('button', {name: /^Revoked\b/i}).click()
    await searchInput.fill(tokenName)
    await expect(page).toHaveURL(new RegExp(`search=${tokenName}`))
    const revokedRow = page.locator('tr', {hasText: tokenName}).first()
    await expect(revokedRow).toBeVisible()
    await expect(revokedRow.getByText('Revoked')).toBeVisible()
    const revokedRows = page
      .locator('tr', {hasText: tokenName})
      .filter({hasText: 'Revoked'})
    await expect(revokedRows).toHaveCount(2)
  })

  test('PAT created by user1 is not visible to user0', async ({
    page,
    browser,
  }) => {
    test.setTimeout(60_000)
    await page.goto('/settings/tokens')

    const tokenName = `e2e-cross-user-${Date.now()}`
    const searchInput = tokenSearchField(page)

    // Create PAT as user 1
    await page.getByRole('button', {name: /^Create new token\b/i}).click()
    await page.getByLabel(/Token name/i).fill(tokenName)
    await page.getByRole('button', {name: /Read only/i}).click()
    await page.getByRole('button', {name: /Create token/i}).click()

    await expect(
      page.getByRole('heading', {name: 'Personal access token created'}),
    ).toBeVisible()
    await page.getByRole('button', {name: /^Close$/i}).click()

    await searchInput.fill(tokenName)
    await expect(page.locator('tr', {hasText: tokenName}).first()).toBeVisible()

    // Switch to user 0 and ensure it's not visible
    const user0Context = await browser.newContext({
      baseURL: 'http://localhost:3000',
      storageState: user0.authFile,
    })
    try {
      const user0Page = await user0Context.newPage()
      await user0Page.goto('/settings/tokens')
      await testPersonalAccessTokensPage(user0Page)
      await tokenSearchField(user0Page).fill(tokenName)
      await expect(
        user0Page.getByText('No personal access tokens found.'),
      ).toBeVisible()
      await expect(user0Page.locator('tr', {hasText: tokenName})).toHaveCount(0)
    } finally {
      await user0Context.close()
    }
  })
})
