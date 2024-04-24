import {APIRequestContext, expect, test} from '@playwright/test'

const apiURL = 'http:/localhost:8000/fairdi/nomad/latest/api/v1/'
let apiContext: APIRequestContext

const uploadId: string = '0s1ftX6SS8mreFp_2BfBfw'
const localPath = 'examples/example_bundle.zip'

async function getAccessToken() {
  try {
    const response = await fetch(
      `${apiURL}auth/token?username=admin&password=password`,
      {
        method: 'GET',
        headers: {
          accept: 'application/json',
        },
      },
    )
    expect(response.status == 200).toBeTruthy()
    const json = await response.json()
    return json.access_token
  } catch (error) {
    // eslint-disable-next-line
    console.log(error)
  }
}

test.beforeEach(async ({playwright, page, baseURL}) => {
  // eslint-disable-next-line
  page.on('console', (m) => console.log(m.text()))
  const accessToken = await getAccessToken()
  apiContext = await playwright.request.newContext({
    baseURL: apiURL,
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
      accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  })
  // deleting old upload in case it exists
  // may lead to race conditions if multiple tests are run in parralel
  await apiContext.delete(`uploads/${uploadId}`)
  const encodedPath = encodeURIComponent(localPath)
  const response = await apiContext.post(
    `uploads/bundle?local_path=${encodedPath}`,
  )
  expect(response.ok()).toBeTruthy()
  if (baseURL) await page.goto(baseURL)
})

test.afterEach(async () => {
  const response = await apiContext.delete(`uploads/${uploadId}`)
  expect(response.ok()).toBeTruthy()
  // Dispose all responses.
  await apiContext.dispose()
})

test('has title', async ({page}) => {
  await expect(page).toHaveTitle(/NOMAD/)
})

test('uploads link', async ({page}) => {
  await page.getByRole('link', {name: 'Manage data'}).click()

  await expect(page.getByRole('heading', {name: 'Projects'})).toBeVisible()
})
