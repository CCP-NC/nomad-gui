import {APIRequest, APIRequestContext, Page, expect} from '@playwright/test'
import {readFileSync} from 'fs'
import {basename} from 'path'

import {
  UploadProcData as ProjectProcData,
  UploadProcDataQueryResponse as ProjectProcDataQueryResponse,
} from '../models/UploadProcDataQueryResponse'
import {UploadResponse as ProjectResponse} from '../models/graphResponseModels'
import {UserGroupEdit} from '../models/userGroupEditRequestModels'
import {UserGroup, UserGroupResponse} from '../models/userGroupResponseModels'
import {User, users} from './e2e.data'

interface Params {
  [key: string]: string | number | boolean
}

interface AnyProps {
  [key: string]: unknown
}

// simplified from playwright-core
type PostOptions = {
  data?: string | Buffer | object
  headers?: {[key: string]: string}
  params?: Params | URLSearchParams | string
}

interface projectEdit {
  upload_name: string
}

interface BundleRequest {
  data: AnyProps
  params: Params
}

type GroupId = string
type ProjectId = string
type ProjectEntry = {
  entry_id?: string
  mainfile?: string
  mainfile_path?: string
  process_status?: string
}

function deletionRequestTimeout(deadline: number): number {
  // Keep a usable timeout for the final request instead of passing a 1 ms
  // timeout when the polling deadline is nearly exhausted.
  return Math.min(Math.max(deadline - Date.now(), 1_000), 5_000)
}

function deletionIsPending(project: ProjectProcData): boolean {
  return project.process_running && project.current_process === 'delete_upload'
}

class RestApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: string,
  ) {
    super(message)
    this.name = 'RestApiError'
  }
}

interface Credentials {
  username: string
  password: string
}

// importing ENV from .env throws error:
// > SyntaxError: Cannot use 'import.meta' outside a module
export const apiUrl = (
  process.env.E2E_API_URL ?? 'http://localhost:8000/nomad-oasis/api/v1'
).replace(/\/+$/, '')

export async function getAccessToken({username, password}: Credentials) {
  try {
    const response = await fetch(`${apiUrl}/auth/token`, {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({username, password, grant_type: 'password'}),
    })
    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      throw new Error(
        `HTTP ${response.status} ${response.statusText} at ${apiUrl}/auth/token: ${errorText}`,
      )
    }
    const json = await response.json()
    return json.access_token
  } catch (error) {
    // eslint-disable-next-line
    console.log(error)
    throw error
  }
}

// see https://playwright.dev/docs/auth
export async function setStorageForUser(page: Page, username: string) {
  const user = users[username]

  if (!user) {
    throw new Error(`User ${username} not found`)
  }

  if (!user.authFile) {
    throw new Error(`User ${username} has no authFile`)
  }

  await page.goto('http://localhost:3000/')
  await expect(page).toHaveURL(/http:\/\/localhost:3000/)
  // Dismiss the first-visit home tour so its overlay doesn't block the
  // Login button. Anonymous specs that land on the home page need to do
  // the same explicitly.
  await page.getByRole('button', {name: 'Skip tour'}).click()
  const loginButton = page.getByRole('button', {name: 'Login'})
  await expect(loginButton).toBeVisible()
  await loginButton.click()
  await expect(page).toHaveURL(/http:\/\/localhost:8008\/.*/, {timeout: 10_000})
  await page.getByLabel('Username or email').fill(user.username)
  await page.getByLabel('Password', {exact: true}).fill(user.password)
  await page.getByRole('button', {name: 'Sign In'}).click()
  await expect(page).toHaveURL(/http:\/\/localhost:3000/)
  await expect(page.getByRole('button', {name: 'Profile'})).toBeVisible()
  const token = await getAccessToken(user)
  // This cookie is manually configured to be able to download files
  await page.context().addCookies([
    {
      name: 'Authorization',
      value: `Bearer ${token}`,
      sameSite: 'Lax',
      path: '/nomad-oasis/api/v1',
      domain: '0.0.0.0',
      expires: -1,
    },
  ])
  await page.context().storageState({path: user.authFile})
}

export async function logout(page: Page) {
  const profileButton = page.getByRole('button', {name: 'Profile'})
  if (await profileButton.isVisible()) {
    await profileButton.click()
    await page.getByText('Logout').click()
  }
}

class BaseRestApi {
  apiContext: APIRequestContext | null = null
  user: User | null = null
  accessToken?: string

  static async build<T extends BaseRestApi>(
    this: new () => T,
    request: APIRequest,
    username: string,
  ): Promise<T> {
    const instance = new this()
    instance.user = users[username]
    await instance.setNewApiContext(request)
    expect(instance.apiContext).not.toBeNull()
    return instance
  }

  async setNewApiContext(request: APIRequest) {
    if (!this.user) {
      throw new Error('User is not set.')
    }

    await this.dispose()
    const accessToken = await getAccessToken(this.user)
    this.accessToken = accessToken
    this.apiContext = await request.newContext({
      baseURL: apiUrl,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    })
  }

  async dispose(): Promise<void> {
    if (this.apiContext) {
      await this.apiContext.dispose()
      this.apiContext = null
      this.accessToken = undefined
    }
  }

  async baseGetAll(subpath: string): Promise<unknown> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }
    const options = {params: {page_size: 100}}
    const response = await this.apiContext.get(`${apiUrl}${subpath}`, options)
    expect(response.ok()).toBeTruthy()
    return response.json()
  }

  async baseFetch(subpath: string, options: object): Promise<unknown> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }
    const response = await fetch(`${apiUrl}${subpath}`, options)
    return response.json()
  }

  async basePost(subpath: string, options: PostOptions): Promise<unknown> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }
    const response = await this.apiContext.post(`${apiUrl}${subpath}`, options)
    if (!response.ok()) {
      const body = await response.text()
      throw new RestApiError(
        `POST ${subpath} failed with status ${response.status()}: ${body}`,
        response.status(),
        body,
      )
    }
    return await response.json()
  }

  async baseCreate(subpath: string, data: object): Promise<unknown> {
    return this.basePost(subpath, {data: data})
  }

  async baseDelete(subpath: string): Promise<void> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }
    const response = await this.apiContext.delete(`${apiUrl}${subpath}`)
    expect(response.ok()).toBeTruthy()
  }
}

export class GroupsRestApi extends BaseRestApi {
  async getAll(): Promise<UserGroupResponse> {
    return this.baseGetAll(`/groups`) as Promise<UserGroupResponse>
  }

  async getByOwner(): Promise<UserGroup[]> {
    const groups = await this.getAll()
    expect(groups.pagination?.next_page_url).toBeNull()
    return groups.data?.filter((group) => group.owner === this.user?.userId)
  }

  async create(
    groupEdit: UserGroupEdit,
    remove: string = 'members',
  ): Promise<UserGroup> {
    const cleanedEdit = remove ? {...groupEdit, [remove]: undefined} : groupEdit
    return this.baseCreate(`/groups`, cleanedEdit) as Promise<UserGroup>
  }

  async delete(groupId: GroupId): Promise<void> {
    await this.baseDelete(`/groups/${groupId}`)
  }

  async deleteAll(): Promise<GroupId[]> {
    const groups = await this.getByOwner()
    const groupIds = groups.map((group) => group.group_id)
    await Promise.all(groupIds.map((id) => this.delete(id)))

    expect(async () => {
      const groups = await this.getAll()
      expect(groups?.pagination?.total).toBe(0)
    }).toPass()

    return groupIds
  }
}

export class ProjectsRestApi extends BaseRestApi {
  async getAll(): Promise<ProjectProcDataQueryResponse> {
    return this.baseGetAll(`/uploads`) as Promise<ProjectProcDataQueryResponse>
  }

  async getById(
    projectId: ProjectId,
    options?: {timeout?: number},
  ): Promise<ProjectProcData | null> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }
    const response = await this.apiContext.get(
      `${apiUrl}/uploads/${projectId}`,
      {
        timeout: options?.timeout ?? 5_000,
      },
    )
    if (response.status() === 404) {
      return null
    }
    expect(response.ok()).toBeTruthy()
    const json = (await response.json()) as {data?: ProjectProcData}
    return json.data ?? null
  }

  async waitForProcessing(
    projectId: ProjectId,
    options?: {timeout?: number},
  ): Promise<void> {
    await expect
      .poll(
        async () => {
          const project = await this.getById(projectId)
          return project?.process_running ?? true
        },
        {
          timeout: options?.timeout ?? 60_000,
          message: `Project ${projectId} did not finish processing`,
        },
      )
      .toBe(false)
  }

  async editMetadata(projectId: ProjectId, metadata: object): Promise<void> {
    await this.basePost(`/uploads/${projectId}/edit`, {data: {metadata}})
  }

  async create(
    uploadEdit: projectEdit,
    createOptions?: {timeout?: number},
  ): Promise<ProjectProcData> {
    const requestOptions = {
      params: uploadEdit as unknown as Params,
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    }
    const timeout = createOptions?.timeout ?? 60_000
    const intervals = [1_000, 2_500, 5_000]
    const deadline = Date.now() + timeout
    let intervalIndex = 0
    let lastError: unknown

    while (Date.now() <= deadline) {
      try {
        return (await this.basePost(
          `/uploads`,
          requestOptions,
        )) as ProjectProcData
      } catch (error) {
        const retryable =
          error instanceof RestApiError &&
          (error.status === 429 ||
            (error.status === 400 && /unpublished uploads/i.test(error.body)))
        if (!retryable) throw error
        lastError = error
      }

      const interval = Math.min(
        intervals[Math.min(intervalIndex, intervals.length - 1)],
        Math.max(deadline - Date.now(), 0),
      )
      intervalIndex += 1
      if (interval > 0) {
        await new Promise((resolve) => setTimeout(resolve, interval))
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error('Timed out while creating a project')
  }

  async getEntries(projectId: ProjectId): Promise<ProjectEntry[]> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }

    const response = await this.apiContext.get(
      `${apiUrl}/uploads/${projectId}/entries`,
      {
        params: {page_size: 100},
      },
    )
    expect(response.ok()).toBeTruthy()
    const json = (await response.json()) as {data?: ProjectEntry[]}
    return json.data ?? []
  }

  async createEntry(
    projectId: ProjectId,
    filename: string,
    mDef: string,
    data: AnyProps = {},
  ): Promise<string> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }

    const response = await this.apiContext.put(
      `${apiUrl}/uploads/${projectId}/raw/`,
      {
        data: {data: {...data, m_def: mDef}},
        params: {
          file_name: `${filename}.archive.json`,
          overwrite_if_exists: false,
          wait_for_processing: true,
        },
      },
    )
    if (!response.ok()) {
      const body = await response.text()
      throw new RestApiError(
        `PUT /uploads/${projectId}/raw/ failed with status ${response.status()}: ${body}`,
        response.status(),
        body,
      )
    }

    const json = (await response.json()) as {
      processing?: {
        entry_id?: string
        entry?: {entry_id?: string}
      }
    }
    const entryId =
      json.processing?.entry_id || json.processing?.entry?.entry_id
    if (!entryId) {
      throw new Error(`Creating entry ${filename} returned no entry id`)
    }
    return entryId
  }

  async postBundle(bundle: BundleRequest): Promise<void> {
    await this.basePost('uploads/import', {
      ...bundle,
      params: {...bundle.params, format: 'bundle'},
    })
  }

  async createProject(
    projectName: string,
    files: string[],
  ): Promise<ProjectResponse> {
    const myHeaders = new Headers()
    myHeaders.append('Authorization', `Bearer ${this.accessToken}`)
    myHeaders.append('accept', 'application/json')
    const formdata = new FormData()

    files.forEach((filePath) => {
      const fileName = basename(filePath)
      const file = new File([readFileSync(filePath)], fileName)
      formdata.append('file', file, fileName)
    })

    const requestOptions = {
      method: 'POST',
      headers: myHeaders,
      body: formdata,
    }

    return this.baseFetch(
      `/uploads?upload_name=${projectName}`,
      requestOptions,
    ) as ProjectResponse
  }

  async uploadRawFile(projectId: ProjectId, filePath: string): Promise<void> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }

    const response = await this.apiContext.put(
      `${apiUrl}/uploads/${projectId}/raw/`,
      {
        data: readFileSync(filePath),
        params: {
          file_name: basename(filePath),
          overwrite_if_exists: false,
          wait_for_processing: true,
        },
      },
    )
    expect(response.ok()).toBeTruthy()
  }

  async delete(
    projectId: ProjectId,
    options?: {timeout?: number},
  ): Promise<boolean> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }

    const response = await this.apiContext.delete(
      `${apiUrl}/uploads/${projectId}`,
      {
        params: {wait_for_processing: false},
        timeout: options?.timeout ?? 5_000,
      },
    )
    if (response.ok()) {
      return true
    }

    if (response.status() === 404) {
      return true
    }

    // Cleanup can race with backend processing. Retry transient process/conflict
    // states from deleteAll(), where the final state is verified.
    if ([400, 403, 409, 422, 500].includes(response.status())) {
      return false
    }

    throw new Error(
      `Failed to delete project ${projectId}: status=${response.status()}`,
    )
  }

  async deleteAll(options?: {timeout?: number}): Promise<ProjectId[]> {
    const timeout = options?.timeout ?? 30_000
    const intervals = [1_000, 2_500, 5_000]
    const deadline = Date.now() + timeout
    let intervalIndex = 0
    let projectIds: ProjectId[] | undefined
    let remaining: ProjectProcData[] = []
    let lastError: unknown

    while (Date.now() <= deadline) {
      try {
        const projectsToDelete = await this.getAll()
        remaining = projectsToDelete.data ?? []
        projectIds ??= remaining
          .map((data) => data.upload_id)
          .filter((id): id is string => !!id)

        if ((projectsToDelete.pagination?.total ?? remaining.length) === 0) {
          return projectIds
        }

        for (const project of remaining) {
          // DELETE connects to Temporal and starts an asynchronous workflow.
          // Once accepted, poll its state instead of submitting another one.
          if (project.upload_id && !deletionIsPending(project)) {
            await this.delete(project.upload_id, {
              timeout: deletionRequestTimeout(deadline),
            })
          }
        }

        const projectsAfterDelete = await this.getAll()
        remaining = projectsAfterDelete.data ?? []
        if ((projectsAfterDelete.pagination?.total ?? remaining.length) === 0) {
          return projectIds
        }
      } catch (error) {
        lastError = error
      }

      const interval = Math.min(
        intervals[Math.min(intervalIndex, intervals.length - 1)],
        Math.max(deadline - Date.now(), 0),
      )
      intervalIndex += 1
      if (interval > 0) {
        await new Promise((resolve) => setTimeout(resolve, interval))
      }
    }

    const remainingSummary = remaining
      .map((project) => {
        const errors = project.errors?.length
          ? ` errors=${JSON.stringify(project.errors)}`
          : ''
        return `${project.upload_id ?? '<missing id>'} (${project.upload_name ?? '<unnamed>'}, status=${project.process_status ?? '<unknown>'}, process=${project.current_process ?? '<none>'}${errors})`
      })
      .join('; ')
    const lastErrorMessage =
      lastError instanceof Error ? ` Last error: ${lastError.message}` : ''

    throw new Error(
      `Make sure that all the projects are being deleted. Remaining projects: ${remainingSummary || '<none>'}.${lastErrorMessage}`,
    )
  }

  async deleteById(
    projectId: ProjectId,
    options?: {timeout?: number},
  ): Promise<ProjectId> {
    const timeout = options?.timeout ?? 30_000
    const intervals = [1_000, 2_500, 5_000]
    const deadline = Date.now() + timeout
    let intervalIndex = 0
    let remaining: ProjectProcData | null = null
    let lastError: unknown

    while (Date.now() <= deadline) {
      try {
        remaining = await this.getById(projectId, {
          timeout: deletionRequestTimeout(deadline),
        })
        if (!remaining) {
          return projectId
        }

        // The endpoint connects to Temporal before it can start a delete
        // workflow. Once one is pending, another DELETE must describe/terminate
        // registered workflows and can block on the same unhealthy service.
        if (!deletionIsPending(remaining)) {
          await this.delete(projectId, {
            timeout: deletionRequestTimeout(deadline),
          })
        }
      } catch (error) {
        lastError = error
      }

      const interval = Math.min(
        intervals[Math.min(intervalIndex, intervals.length - 1)],
        Math.max(deadline - Date.now(), 0),
      )
      intervalIndex += 1
      if (interval > 0) {
        await new Promise((resolve) => setTimeout(resolve, interval))
      }
    }

    const lastErrorMessage =
      lastError instanceof Error ? ` Last error: ${lastError.message}` : ''
    throw new Error(
      `Make sure that project ${projectId} is being deleted. Remaining project: ${remaining ? `${remaining.upload_id ?? '<missing id>'} (${remaining.upload_name ?? '<unnamed>'}, status=${remaining.process_status ?? '<unknown>'}, process=${remaining.current_process ?? '<none>'})` : '<none>'}.${lastErrorMessage}`,
    )
  }
}

/** Toggle Preview, then dismiss the View menu before continuing. */
export async function toggleEntryPreview(page: Page) {
  await page.getByRole('button', {name: 'View options', exact: true}).click()
  const viewOptions = page.getByRole('menu', {
    name: 'View options',
    exact: true,
  })
  await viewOptions
    .getByRole('menuitemcheckbox', {name: 'Preview', exact: true})
    .click()
  await page.keyboard.press('Escape')
  await expect(viewOptions).toBeHidden()
}

export async function saveArchiveChanges(page: Page) {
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

export async function testLoginCard(page: Page) {
  // route is private -> guest sees the login card inside the app
  await expect(page.getByTestId('login-card')).toBeVisible()
  await expect(page.getByTestId('login-button')).toBeVisible()
  const text = 'You need to sign in to access this resource.'
  await expect(page.getByText(text)).toBeVisible()
}

export const testValue = async (
  page: Page,
  label: string,
  value: string,
  options?: {ignoreCase?: boolean},
) => {
  const element = page.getByLabel(label, {exact: true})
  await expect(element).toHaveText(value, {ignoreCase: options?.ignoreCase})
}

export async function testHeading(
  page: Page,
  level: number,
  name: string,
  state: 'visible' | 'hidden' = 'visible',
) {
  const heading = page.getByRole('heading', {level, name})
  await expect(heading).toBeVisible({visible: state == 'visible'})
}

export async function testUserProfile(
  page: Page,
  refUser: User,
  expectEmail = false,
) {
  await testHeading(page, 2, 'User Profile')

  await testValue(page, 'ID', refUser.userId)
  await testValue(page, 'Username', refUser.username)
  if (expectEmail) {
    await testValue(page, 'Email', refUser.email!)
  } else {
    await expect(page.getByLabel('Email')).toBeHidden()
  }
  await testValue(page, 'Full Name', refUser.fullName!, {ignoreCase: true})
  await testValue(page, 'Affiliation', refUser.affiliation!)
  await expect(page.getByLabel('Affiliation address')).toBeVisible()
}
