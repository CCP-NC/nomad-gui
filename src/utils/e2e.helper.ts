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
}

interface Credentials {
  username: string
  password: string
}

// importing ENV from .env throws error:
// > SyntaxError: Cannot use 'import.meta' outside a module
const apiUrl =
  process.env.E2E_API_URL ?? 'http://localhost:8000/nomad-oasis/api/v1'

export async function getAccessToken({username, password}: Credentials) {
  try {
    const response = await fetch(`${apiUrl}/auth/token`, {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({username, password, grant_type: 'password'}),
    })
    expect(response.status == 200).toBeTruthy()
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
  await expect(page).toHaveURL(/http:\/\/localhost:8008\/.*/, {timeout: 1000})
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
      this.apiContext.dispose()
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
    expect(response.ok()).toBeTruthy()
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

  async getById(projectId: ProjectId): Promise<ProjectProcData | null> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }
    const response = await this.apiContext.get(`${apiUrl}/uploads/${projectId}`)
    if (response.status() === 404) {
      return null
    }
    expect(response.ok()).toBeTruthy()
    const json = (await response.json()) as {data?: ProjectProcData}
    return json.data ?? null
  }

  async create(uploadEdit: projectEdit): Promise<ProjectProcData> {
    const options = {
      params: uploadEdit as unknown as Params,
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    }
    return this.basePost(`/uploads`, options) as Promise<ProjectProcData>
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

  async postBundle(bundle: BundleRequest): Promise<void> {
    this.basePost(`uploads/bundle`, bundle)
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

  async delete(projectId: ProjectId): Promise<void> {
    if (!this.apiContext) {
      throw new Error('API context is not initialized.')
    }

    const response = await this.apiContext.delete(
      `${apiUrl}/uploads/${projectId}`,
    )
    if (response.ok()) {
      return
    }

    // Cleanup can race with backend state changes. Treat "already gone"/invalid
    // states as cleanup-success and verify final state in deleteAll().
    if ([400, 403, 404, 409, 422].includes(response.status())) {
      return
    }

    throw new Error(
      `Failed to delete project ${projectId}: status=${response.status()}`,
    )
  }

  async deleteAll(): Promise<ProjectId[]> {
    const projects: ProjectProcDataQueryResponse = await this.getAll()
    if (projects?.pagination?.total === 0) return []

    expect(projects.data).toBeDefined()
    const projectIds = projects.data!.map((data) => data.upload_id as string)
    for (const id of projectIds) {
      await this.delete(id)
    }

    await expect
      .poll(
        async () => {
          const projectsAfterDelete = await this.getAll()
          return projectsAfterDelete?.pagination?.total
        },
        {
          intervals: [1_000, 5_000, 10_000],
          timeout: 30_000,
          message: 'Make sure that all the projects are being deleted',
        },
      )
      .toBe(0)

    return projectIds
  }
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
  await testHeading(page, 3, 'User Profile')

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
