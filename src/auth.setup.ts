import {test as setup} from '@playwright/test'

import {ProjectsRestApi, setStorageForUser} from './utils/e2e.helper'

setup('check api health', async () => {
  const apiUrl = new URL(process.env.E2E_API_URL as string)
  const port = apiUrl.port ? `:${apiUrl.port}` : ''
  const healthUrl = `${apiUrl.protocol}//${apiUrl.hostname}${port}/-/health`

  const timeout = 10_000
  const start = Date.now()

  // Retry until healthy or timeout
  while (Date.now() - start < timeout) {
    try {
      const res = await fetch(healthUrl, {
        method: 'GET',
        headers: {
          accept: 'application/json',
        },
      })
      if (res.ok) return
    } catch {
      // retry
    }
    // eslint-disable-next-line no-console
    console.log('Waiting for API...')
    await new Promise((r) => setTimeout(r, 1000))
  }

  throw new Error(
    `❌ API did not become healthy after ${timeout / 1000}s. HEALTH URL: ${healthUrl}`,
  )
})

setup('authenticate as user0', async ({page}) => {
  await setStorageForUser(page, 'user0')
})

setup('authenticate as user1', async ({page}) => {
  await setStorageForUser(page, 'user1')
})

setup('authenticate as user2', async ({page}) => {
  await setStorageForUser(page, 'user2')
})

setup('authenticate as user3', async ({page}) => {
  await setStorageForUser(page, 'user3')
})

setup('clean up test projects', async ({playwright}) => {
  setup.setTimeout(180_000)
  // This is the only user-wide project cleanup. Individual browser suites
  // must only delete the project they created so parallel browser projects
  // cannot remove each other's fixtures.
  for (const username of ['user0', 'user1']) {
    const projectsApi = await ProjectsRestApi.build(
      playwright.request,
      username,
    )
    try {
      await projectsApi.deleteAll({timeout: 120_000})
    } finally {
      await projectsApi.dispose()
    }
  }
})
