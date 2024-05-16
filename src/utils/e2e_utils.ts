import {APIRequestContext, PlaywrightWorkerArgs, expect} from '@playwright/test'

const apiURL = 'http:/localhost:8000/fairdi/nomad/latest/api/v1/'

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

type BeforeFnArgs = Pick<PlaywrightWorkerArgs, 'playwright'> & {
  uploadId: string
  localPath: string
}

export async function beforeFn({
  playwright,
  uploadId,
  localPath,
}: BeforeFnArgs): Promise<APIRequestContext> {
  const accessToken = await getAccessToken()
  const apiContext = await playwright.request.newContext({
    baseURL: apiURL,
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
      accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  })

  try {
    // Deleting old upload in case it exists
    // May lead to race conditions if multiple tests are run in parallel
    await apiContext.delete(`uploads/${uploadId}`)

    const encodedPath = encodeURIComponent(localPath)
    const response = await apiContext.post(
      `uploads/bundle?local_path=${encodedPath}`,
    )

    expect(response.ok()).toBeTruthy()

    return apiContext
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error during API operations:', error)
    throw error
  }
}

type AfterFnArgs = {
  uploadId: string
  apiContext: APIRequestContext
}

export async function afterFn({uploadId, apiContext}: AfterFnArgs) {
  const response = await apiContext.delete(`uploads/${uploadId}`)
  expect(response.ok()).toBeTruthy()
  // Dispose all responses.
  await apiContext.dispose()
}
