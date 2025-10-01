import {test as setup} from '@playwright/test'

import {setStorageForUser} from './utils/e2e.helper'

setup('authenticate as user0', async ({page}) => {
  await setStorageForUser(page, 'user0')
})

setup('authenticate as user1', async ({page}) => {
  await setStorageForUser(page, 'user1')
})
