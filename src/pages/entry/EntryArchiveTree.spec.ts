import {Page, expect, test} from '@playwright/test'
import {mkdtemp, rm, writeFile} from 'fs/promises'
import {tmpdir} from 'os'
import path from 'path'

import {users} from '../../utils/e2e.data'
import {ProjectsRestApi, saveArchiveChanges} from '../../utils/e2e.helper'

const schemaMainfile = 'tree_schema.archive.yaml'
const dataMainfile = 'tree_data.archive.yaml'
const secretTitle = 'value-that-the-tree-never-loads'
const itemCount = 25
const wideCount = 25
const pad = (index: number) => `${index}`.padStart(2, '0')

// A section with more repeating subsections and more subsections than fit on
// one tree page (20), nested three levels deep.
const schemaYaml = `definitions:
  sections:
    Leaf:
      base_sections:
        - nomad.datamodel.data.ArchiveSection
      quantities:
        name:
          type: str
        value:
          type: np.float64
    Middle:
      base_sections:
        - nomad.datamodel.data.ArchiveSection
      quantities:
        name:
          type: str
          m_annotations:
            eln:
              component: StringEditQuantity
      sub_sections:
        leaves:
          section: Leaf
          repeats: true
    Wide:
      base_sections:
        - nomad.datamodel.data.ArchiveSection
      sub_sections:
${Array.from({length: wideCount}, (_, i) => `        s_${pad(i)}:\n          section: Leaf`).join('\n')}
    TreeRoot:
      base_sections:
        - nomad.datamodel.data.EntryData
      quantities:
        title:
          type: str
      sub_sections:
        items:
          section: Middle
          repeats: true
        wide:
          section: Wide
`

const dataYaml = `data:
  m_def: '../upload/raw/${schemaMainfile}#TreeRoot'
  title: ${secretTitle}
  items:
${Array.from({length: itemCount}, (_, i) =>
  i === 23
    ? `    - name: item-${i}
      leaves:
        - name: leaf-0
          value: 0
        - name: leaf-1
          value: 1
        - name: leaf-2
          value: 2`
    : `    - name: item-${i}`,
).join('\n')}
  wide:
${Array.from({length: wideCount}, (_, i) => `    s_${pad(i)}:\n      name: w-${i}`).join('\n')}
`

let projectId: string | undefined
let entryId: string | undefined
let api: ProjectsRestApi

const archiveUrl = (archivePath = '') =>
  `/projects/${projectId}/entries/${entryId}/archive${archivePath ? `/${archivePath}` : ''}`

/** Matches the URL of an archive path, regardless of the base path. */
const archiveUrlPattern = (archivePath: string) =>
  new RegExp(
    `${archiveUrl(archivePath).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
  )

function tree(page: Page) {
  return page.getByTestId('archive-tree').getByRole('tree')
}

/** A tree node that links to a section. */
function treeLink(page: Page, name: string) {
  return tree(page).getByRole('link', {name, exact: true})
}

/** The tree item of a node, found by its label. */
function treeNode(page: Page, label: string) {
  return tree(page)
    .getByRole('treeitem')
    .filter({has: page.getByText(label, {exact: true})})
    .last()
}

/** The expand/collapse toggle of a node, absent for leaves. Only the row of
 * the node is searched, not the rows of its expanded children. */
function treeToggle(page: Page, label: string) {
  return treeNode(page, label)
    .locator(':scope > :not([role="group"])')
    .getByRole('button', {name: /^(expand|collapse) item$/i})
}

function treePagination(page: Page, id: string) {
  return page
    .getByTestId('archive-tree')
    .getByTestId(`pagination-${id}-container`)
}

async function undo(page: Page) {
  await page.getByRole('button', {name: /^Undo \(/}).click()
}

async function expectSelected(page: Page, name: string) {
  // the tree view marks the selected item as checked
  const selected = tree(page).getByRole('treeitem', {checked: true})
  await expect(selected).toHaveCount(1)
  await expect(selected.getByRole('link').first()).toHaveText(name)
}

async function expectTreeLabels(page: Page, labels: string[]) {
  for (const label of labels) {
    await expect(tree(page).getByText(label, {exact: true})).toBeVisible()
  }
}

async function openArchive(page: Page, archivePath = '') {
  await page.goto(archiveUrl(archivePath))
  await expect(tree(page)).toBeVisible()
}

test.describe('Archive tree', () => {
  test.describe.configure({mode: 'serial', timeout: 240_000})
  test.use({storageState: users.user1.authFile})

  test.beforeAll(async ({playwright, browserName}) => {
    test.setTimeout(240_000)
    api = await ProjectsRestApi.build(playwright.request, 'user1')
    const tempDir = await mkdtemp(path.join(tmpdir(), 'nomad-archive-tree-'))
    try {
      const schemaPath = path.join(tempDir, schemaMainfile)
      const dataPath = path.join(tempDir, dataMainfile)
      await writeFile(schemaPath, schemaYaml, 'utf-8')
      await writeFile(dataPath, dataYaml, 'utf-8')

      const project = await api.create({
        upload_name: `e2e-archive-tree-${browserName}-${Date.now()}`,
      })
      projectId = project.upload_id
      if (!projectId) throw new Error('Could not create the project')
      await api.uploadRawFile(projectId, schemaPath)
      await api.uploadRawFile(projectId, dataPath)

      await expect
        .poll(
          async () => {
            const entries = await api.getEntries(projectId!)
            const entry = entries.find(
              (entry) =>
                (entry.mainfile_path ?? entry.mainfile)?.endsWith(
                  dataMainfile,
                ) && entry.process_status === 'SUCCESS',
            )
            entryId = entry?.entry_id
            return entryId
          },
          {timeout: 180_000, intervals: [1_000, 2_500, 5_000]},
        )
        .toBeTruthy()
    } finally {
      await rm(tempDir, {recursive: true, force: true})
    }
  })

  test.afterAll(async () => {
    try {
      if (projectId) await api.deleteById(projectId, {timeout: 60_000})
    } finally {
      await api.dispose()
    }
  })

  test('loads the tree and the section with one request', async ({page}) => {
    const archiveRequests: string[] = []
    page.on('request', (request) => {
      const body = request.postData() || ''
      if (
        request.url().endsWith('/graph/query') &&
        body.includes('"archive"') &&
        !body.includes('auto_from_layout')
      ) {
        archiveRequests.push(body)
      }
    })

    await openArchive(page)
    await expect(treeLink(page, 'Data')).toBeVisible()
    await expect(treeLink(page, 'Metadata')).toBeVisible()
    expect(archiveRequests).toHaveLength(1)
    // the content request of the root already covers the tree
    expect(archiveRequests[0]).not.toContain('include_quantities')

    // clicking a section sends one request for its content and the tree
    await treeLink(page, 'Data').click()
    await expect(page).toHaveURL(archiveUrlPattern('data'))
    await expect(treeLink(page, 'Wide')).toBeVisible()
    expect(archiveRequests).toHaveLength(2)
    // the displayed section asks for the quantities the tree excludes
    expect(archiveRequests[1]).toContain('"include_quantities":true')
  })

  test('loads only the structure when expanding a node', async ({page}) => {
    const structureResponses: Promise<string>[] = []
    page.on('response', (response) => {
      const body = response.request().postData() || ''
      if (
        response.url().endsWith('/graph/query') &&
        body.includes('include_quantities') &&
        !body.includes('include_definition')
      ) {
        structureResponses.push(response.text())
      }
    })

    await openArchive(page)
    // the request of the root walks `data` and its subsections
    await treeToggle(page, 'Data').click()
    await expect(treeLink(page, 'Wide')).toBeVisible()
    await treeToggle(page, 'Items').click()
    await expectTreeLabels(page, ['item-0', 'item-19'])
    await treePagination(page, 'data/items')
      .getByRole('button', {name: 'go-to-next-page'})
      .click()
    // the subsections of an item were only referenced, its structure is loaded
    await treeToggle(page, 'item-23').click()
    await expect(treeNode(page, 'Leaves')).toBeVisible()
    // A referenced child can be visible before its structure response finishes.
    // Wait for the response bodies, including the labels of the loaded leaves.
    await expect
      .poll(async () => (await Promise.all(structureResponses)).join())
      .toContain('"name":"leaf-0"')
    for (const response of await Promise.all(structureResponses)) {
      expect(response).not.toContain(secretTitle)
      expect(response).not.toContain('"value":')
    }
  })

  test('keeps the layout in place while loading', async ({page}) => {
    // Load the parent entry first. A direct cold load can show the entry's
    // pending component instead of the archive's pending component.
    await page.goto(`/projects/${projectId}/entries/${entryId}`)
    await expect(
      page.getByRole('button', {name: 'View options', exact: true}),
    ).toBeVisible()

    // Hold the displayed section until its skeleton has been measured. A fixed
    // delay can expire before a slower browser even renders the archive page.
    let releaseArchive!: () => void
    const pendingArchive = new Promise<void>((resolve) => {
      releaseArchive = resolve
    })
    const archiveQueryUrl = '**/graph/query'
    await page.route(archiveQueryUrl, async (route) => {
      const body = route.request().postData() || ''
      if (body.includes('include_definition')) {
        await pendingArchive
      }
      await route.continue()
    })
    try {
      await page.getByRole('tab', {name: 'Archive', exact: true}).click()

      // The tree column and its header are in place before anything is loaded.
      const column = page.getByTestId('archive-tree')
      await expect(column.getByText('Archive', {exact: true})).toBeVisible()
      await expect(page.getByTestId('archive-tree-loading')).toBeVisible()
      const content = page.getByTestId('archive-content')
      const treeBefore = await column.boundingBox()
      const contentBefore = await content.boundingBox()
      if (!treeBefore || !contentBefore) {
        throw new Error('The archive loading layout must be visible')
      }

      releaseArchive()
      await expect(treeLink(page, 'Data')).toBeVisible()
      await expect(page.getByTestId('archive-tree-loading')).toBeHidden()
      await expect
        .poll(async () => {
          const treeAfter = await column.boundingBox()
          const contentAfter = await content.boundingBox()
          return {
            treeX: treeAfter?.x,
            treeWidth: treeAfter?.width,
            contentX: contentAfter?.x,
          }
        })
        .toEqual({
          treeX: treeBefore.x,
          treeWidth: treeBefore.width,
          contentX: contentBefore.x,
        })
    } finally {
      releaseArchive()
      // Let held handlers finish before removing routes, including on failure.
      await page.unrouteAll({behavior: 'wait'})
    }
  })

  test('collapses and expands the tree', async ({page}) => {
    await openArchive(page)
    const column = page.getByTestId('archive-tree')
    const content = page.getByTestId('archive-content')
    const expandButton = page.getByRole('button', {name: 'Expand archive tree'})
    await expect(expandButton).toBeHidden()
    const treeBox = await column.boundingBox()

    await page.getByRole('button', {name: 'Collapse archive tree'}).click()
    await expect(column).toBeHidden()
    await expect(expandButton).toBeVisible()
    // the content takes the space of the tree
    await expect
      .poll(async () => (await content.boundingBox())?.x)
      .toBe(treeBox?.x)

    await expandButton.click()
    await expect(column).toBeVisible()
    await expect(expandButton).toBeHidden()
  })

  test('expands and paginates repeating subsections', async ({page}) => {
    await openArchive(page, 'data')
    await expectSelected(page, 'Data')
    const items = treeNode(page, 'Items')

    // clicking a repeating subsection expands it
    await items.getByText('Items', {exact: true}).click()
    await expectTreeLabels(page, ['item-0', 'item-19'])
    const pagination = treePagination(page, 'data/items')
    await expect(pagination).toContainText('1-20 of 25')

    await pagination.getByRole('button', {name: 'go-to-next-page'}).click()
    await expect(pagination).toContainText('21-25 of 25')
    await expectTreeLabels(page, ['item-20', 'item-24'])
    await expect(tree(page).getByText('item-0', {exact: true})).toBeHidden()

    // only items with subsections can be expanded, known before expanding
    await expect(treeToggle(page, 'item-20')).toHaveCount(0)
    await expect(treeToggle(page, 'item-23')).toHaveCount(1)

    // clicking a section navigates to it
    await treeLink(page, 'item-23').click()
    await expect(page).toHaveURL(archiveUrlPattern('data/items/23'))
    await expectSelected(page, 'item-23')
    await expect(treeNode(page, 'Leaves')).toBeVisible()

    // the browser history moves the selection
    await page.goBack()
    await expect(page).toHaveURL(archiveUrlPattern('data'))
    await expectSelected(page, 'Data')
  })

  test('opens deep links to nested sections', async ({page}) => {
    await openArchive(page, 'data/items/23/leaves/1')
    await expectSelected(page, 'leaf-1')
    await expect(treePagination(page, 'data/items')).toContainText(
      '21-25 of 25',
    )
    // the siblings are labeled by their label quantities, loaded with the tree
    await expectTreeLabels(page, ['item-23', 'leaf-0', 'leaf-1', 'leaf-2'])
    await expect(page.getByRole('heading', {name: 'Leaf'})).toBeVisible()
  })

  test('keeps loaded nodes when navigating elsewhere', async ({page}) => {
    await openArchive(page, 'data/items/23')
    const items = treePagination(page, 'data/items')
    await expect(items).toContainText('21-25 of 25')
    await expect(treeToggle(page, 'item-23')).toHaveCount(1)

    // the listings of the new path do not touch the loaded nodes
    await treeLink(page, 'Wide').click()
    await expect(page).toHaveURL(archiveUrlPattern('data/wide'))
    await expect(items).toContainText('21-25 of 25')
    await expect(treeToggle(page, 'item-23')).toHaveCount(1)
    await expect(treeToggle(page, 'item-20')).toHaveCount(0)

    await treeLink(page, 'Data').click()
    await expect(page).toHaveURL(archiveUrlPattern('data'))
    await expect(items).toContainText('21-25 of 25')
    await expect(treeToggle(page, 'item-23')).toHaveCount(1)
    await expect(treeToggle(page, 'Wide')).toHaveCount(1)
  })

  test('expands sections whose children were only referenced', async ({
    page,
  }) => {
    await openArchive(page)
    await treeToggle(page, 'Data').click()
    await expect(treeLink(page, 'Wide')).toBeVisible()
    await expect(treeToggle(page, 'Wide')).toHaveCount(1)
    await expect(treeToggle(page, 'Items')).toHaveCount(1)

    await treeToggle(page, 'Items').click()
    await expectTreeLabels(page, ['item-0', 'item-19'])
    await expect(treeToggle(page, 'item-0')).toHaveCount(0)
    const pagination = treePagination(page, 'data/items')
    await pagination.getByRole('button', {name: 'go-to-next-page'}).click()
    await expect(treeToggle(page, 'item-23')).toHaveCount(1)

    await treeToggle(page, 'item-23').click()
    await expect(treeNode(page, 'Leaves')).toBeVisible()
    await expect(treeToggle(page, 'Leaves')).toHaveCount(1)
  })

  test('paginates sections with many subsections', async ({page}) => {
    await openArchive(page, 'data/wide/s_22')
    await expectSelected(page, 'S 22')
    const pagination = treePagination(page, 'data/wide')
    await expect(pagination).toContainText('21-25 of 25')
    await expect(treeLink(page, 'S 00')).toBeHidden()

    await pagination.getByRole('button', {name: 'go-to-previous-page'}).click()
    await expect(pagination).toContainText('1-20 of 25')
    await expect(treeLink(page, 'S 00')).toBeVisible()
    await expect(treeLink(page, 'S 22')).toBeHidden()
    // a section without subsections has no toggle
    await expect(treeToggle(page, 'S 00')).toHaveCount(0)
    await expect(treeToggle(page, 'Wide')).toHaveCount(1)
  })

  test('shows unsaved changes', async ({page}) => {
    await openArchive(page, 'data')
    await expect(
      page.getByRole('button', {name: 'Save', exact: true}),
    ).toBeVisible()

    // add an item through the section panel, which navigates to it
    await page.getByTestId('data/items-add-subsection-button').click()
    await expect(page).toHaveURL(archiveUrlPattern('data/items/25'))
    // the new item has no label quantity yet, it is labeled by its index
    await expectSelected(page, '25')
    await expect(treePagination(page, 'data/items')).toContainText(
      '21-26 of 26',
    )
    // the new item has no subsections
    await expect(treeToggle(page, '25')).toHaveCount(0)

    // editing the identifying quantity updates the tree label
    await page.getByRole('textbox', {name: 'Name'}).fill('new-item')
    await expectSelected(page, 'new-item')

    // undo removes the item again
    await undo(page)
    await undo(page)
    await expect(treePagination(page, 'data/items')).toContainText('of 25')
    await expect(treeLink(page, '25')).toBeHidden()
  })

  test('adds and removes sections in the tree', async ({page}) => {
    await openArchive(page, 'data')
    await expect(
      page.getByRole('button', {name: 'Save', exact: true}),
    ).toBeVisible()
    const treeColumn = page.getByTestId('archive-tree')

    // only sections below `data` can be changed
    await treeNode(page, 'Data').hover()
    await expect(
      treeColumn.getByTestId('tree-data-remove-subsection-button'),
    ).toHaveCount(0)

    // a repeating subsection offers to add an item, which is then shown
    await treeNode(page, 'Items').hover()
    await treeColumn
      .getByTestId('tree-data/items-add-subsection-button')
      .click()
    await expect(page).toHaveURL(archiveUrlPattern('data/items/25'))
    await expectSelected(page, '25')
    await expect(treePagination(page, 'data/items')).toContainText(
      '21-26 of 26',
    )

    // removing the displayed item leaves it
    await treeNode(page, '25').hover()
    await treeColumn
      .getByTestId('tree-data/items/25-remove-subsection-button')
      .click()
    await expect(page).toHaveURL(archiveUrlPattern('data'))
    await expect(treePagination(page, 'data/items')).toContainText('of 25')

    await undo(page)
    await undo(page)
  })

  test('drops a saved section that was removed and saved again', async ({
    page,
  }) => {
    await openArchive(page, 'data')
    await page.getByTestId('data/items-add-subsection-button').click()
    await expect(page).toHaveURL(archiveUrlPattern('data/items/25'))
    await saveArchiveChanges(page)
    await expect(treePagination(page, 'data/items')).toContainText('of 26')

    // remove the saved item in the tree and save again
    const treeColumn = page.getByTestId('archive-tree')
    await treeNode(page, '25').hover()
    await treeColumn
      .getByTestId('tree-data/items/25-remove-subsection-button')
      .click()
    await expect(page).toHaveURL(archiveUrlPattern('data'))
    await saveArchiveChanges(page)

    // the tree is loaded again without the item, not only after a reload
    await expect(treePagination(page, 'data/items')).toContainText('of 25')
    await expect(treeLink(page, '25')).toBeHidden()
  })

  test('shows saved changes', async ({page}) => {
    await openArchive(page, 'data')
    await page.getByTestId('data/items-add-subsection-button').click()
    await expect(page).toHaveURL(archiveUrlPattern('data/items/25'))
    await page.getByRole('textbox', {name: 'Name'}).fill('saved-item')
    await expectSelected(page, 'saved-item')
    await saveArchiveChanges(page)

    await page.reload()
    await expect(tree(page)).toBeVisible()
    await expectSelected(page, 'saved-item')
    await expect(treePagination(page, 'data/items')).toContainText(
      '21-26 of 26',
    )
  })
})
