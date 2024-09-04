import {APIRequestContext, test} from '@playwright/test'

import {afterFn, beforeFn} from '../../utils/e2e.helper'

let apiContext: APIRequestContext

const uploadId: string = '0s1ftX6SS8mreFp_2BfBfw'
const localPath = 'data/example_bundle.zip'

test.beforeEach(async ({playwright, page, baseURL}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))
  apiContext = await beforeFn({
    playwright: playwright,
    uploadId: uploadId,
    localPath: localPath,
  })
  if (baseURL) await page.goto(baseURL)
})

test.afterEach(async () => {
  afterFn({uploadId: uploadId, apiContext: apiContext})
})

// test('has title', async ({page}) => {
//   await expect(page).toHaveTitle(/NOMAD/)
// })
//
// test('uploads link', async ({page}) => {
//   await page.getByRole('link', {name: 'Manage data'}).click()
//
//   await expect(page.getByRole('heading', {name: 'Projects'})).toBeVisible()
// })
