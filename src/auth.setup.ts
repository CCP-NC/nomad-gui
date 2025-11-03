import {test as setup} from '@playwright/test'

import {setStorageForUser} from './utils/e2e.helper'

setup('authenticate as user0', async ({page}) => {
  await setStorageForUser(page, 'user0')
})

setup('authenticate as user1', async ({page}) => {
  await setStorageForUser(page, 'user1')
})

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
      if (res.ok) {
        // eslint-disable-next-line no-console
        console.log('✅ API is healthy')
        return
      }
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
