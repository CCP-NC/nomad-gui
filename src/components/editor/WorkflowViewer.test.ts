import {fireEvent} from '@testing-library/react'
import {createElement} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import useApi from '../../api/useApi'
import useEntry from '../../pages/entry/EntryContext'
import {renderWithRouter, waitFor} from '../../utils/test.helper'
import {
  WorkflowView,
  isWorkflowReference,
  resolveSection,
} from './WorkflowViewer'

const {navigate} = vi.hoisted(() => ({navigate: vi.fn()}))

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useNavigate: () => navigate,
}))

vi.mock('../../api/useApi')
vi.mock('../../pages/entry/EntryContext')

describe('isWorkflowReference', () => {
  it.each([
    '#/workflow2',
    '/workflow2',
    '../entries/entry/archive#/workflow2',
    'uploads/upload/entries/entry/archive/workflow2',
  ])('recognizes %s as a workflow reference', (reference) => {
    expect(isWorkflowReference(reference)).toBe(true)
  })

  it.each([
    '#/run/0/calculation/0',
    '../entries/entry/archive#/data',
    'uploads/upload/entries/entry/archive/workflow2/tasks/0',
    'uploads/upload/entries/entry/archive/workflow20',
  ])('does not recognize %s as a workflow reference', (reference) => {
    expect(isWorkflowReference(reference)).toBe(false)
  })

  it('rejects missing references', () => {
    expect(isWorkflowReference()).toBe(false)
  })
})

describe('resolveSection', () => {
  const query = {sectionKeys: ['inputs', 'tasks', 'outputs']}

  it('keeps non-workflow targets unresolved', async () => {
    const fetchArchive = vi.fn()
    const link = {
      name: 'Calculation',
      section:
        'uploads/upload/entries/non-workflow/archive/run/0/calculation/0',
    }

    const result = await resolveSection(
      {
        section: link.section,
        path: link,
        archive: {},
      } as never,
      query,
      fetchArchive,
    )

    expect(fetchArchive).not.toHaveBeenCalled()
    expect(result?.section).toBe(link)
    expect(result?.entryId).toBe('non-workflow')
  })

  it('returns an already resolved section without fetching', async () => {
    const fetchArchive = vi.fn()
    const source = {
      section: {name: 'Resolved section'},
      path: '#/workflow2',
    }

    const result = await resolveSection(source as never, query, fetchArchive)

    expect(result).toBe(source)
    expect(fetchArchive).not.toHaveBeenCalled()
  })

  it('returns undefined for a missing local section', async () => {
    await expect(
      resolveSection(
        {path: '#/workflow2', archive: {}} as never,
        query,
        vi.fn(),
      ),
    ).resolves.toBeUndefined()
  })

  it('adds entry context metadata to the local workflow archive', async () => {
    const archive = {
      workflow2: {name: 'Local workflow'},
    }

    const result = await resolveSection(
      {
        path: '#/workflow2',
        archive,
        uploadId: 'upload',
        entryId: 'local-workflow',
      } as never,
      query,
      vi.fn(),
    )

    expect(result?.uploadId).toBe('upload')
    expect(result?.entryId).toBe('local-workflow')
    expect(archive).not.toHaveProperty('metadata')
  })

  it('fetches and expands workflow targets', async () => {
    const targetArchive = {
      workflow2: {
        name: 'Referenced workflow',
        inputs: [],
        outputs: [],
        tasks: [],
      },
      metadata: {upload_id: 'upload', entry_id: 'referenced-workflow'},
    }
    const fetchArchive = vi.fn().mockResolvedValue(targetArchive)
    const reference =
      'uploads/upload/entries/referenced-workflow/archive/workflow2'

    const result = await resolveSection(
      {
        section: reference,
        path: {name: 'Workflow', section: reference},
        archive: {},
      } as never,
      query,
      fetchArchive,
    )

    expect(fetchArchive).toHaveBeenCalledWith('referenced-workflow')
    expect(result?.section).toBe(targetArchive.workflow2)
  })

  it.each([
    '/entries/referenced-workflow/archive#/workflow2',
    '../entries/referenced-workflow/archive#/workflow2',
    '../upload/archive/referenced-workflow#/workflow2',
  ])('fetches same-upload workflow reference %s', async (reference) => {
    const targetArchive = {
      workflow2: {
        name: 'Referenced workflow',
        inputs: [],
        outputs: [],
        tasks: [],
      },
      metadata: {upload_id: 'current-upload', entry_id: 'referenced-workflow'},
    }
    const fetchArchive = vi.fn().mockResolvedValue(targetArchive)

    const result = await resolveSection(
      {
        section: reference,
        path: {name: 'Workflow', section: reference},
        archive: {
          metadata: {upload_id: 'current-upload', entry_id: 'current-entry'},
        },
      } as never,
      query,
      fetchArchive,
    )

    expect(fetchArchive).toHaveBeenCalledWith('referenced-workflow')
    expect(result?.section).toBe(targetArchive.workflow2)
    expect(result?.uploadId).toBe('current-upload')
    expect(result?.entryId).toBe('referenced-workflow')
  })

  it('fills empty metadata without mutating the fetched archive', async () => {
    const targetArchive = {
      workflow2: {name: 'Workflow without metadata'},
      metadata: {},
    }
    const fetchArchive = vi.fn().mockResolvedValue(targetArchive)
    const reference =
      'uploads/upload/entries/no-metadata-workflow/archive/workflow2'

    const result = await resolveSection(
      {
        section: reference,
        path: {name: 'Workflow', section: reference},
        archive: {},
      } as never,
      query,
      fetchArchive,
    )

    expect(result?.entryId).toBe('no-metadata-workflow')
    expect(result?.uploadId).toBe('upload')
    expect(targetArchive.metadata).toEqual({})
  })

  it('does not expand an ordinary TaskReference target', async () => {
    const fetchArchive = vi.fn()
    const taskReference = {
      name: 'Calculation task',
      task: '#/run/0/calculation/0',
      inputs: [{name: 'Input', section: '#/data/input'}],
      outputs: [],
    }
    const archive = {
      workflow2: {tasks: [taskReference]},
      metadata: {upload_id: 'upload', entry_id: 'entry'},
    }

    const result = await resolveSection(
      {path: '#/workflow2/tasks/0', archive} as never,
      query,
      fetchArchive,
    )

    expect(fetchArchive).not.toHaveBeenCalled()
    expect(result?.section).toBe(taskReference)
    expect(result?.nChildren).toBe(1)
  })

  it('merges workflow proxy links without mutating the target workflow', async () => {
    const proxyInputs = [{name: 'Proxy input', section: '#/data/proxy-input'}]
    const workflow = {
      name: 'Workflow',
      inputs: [{name: 'Original input', section: '#/data/original-input'}],
      outputs: [],
      tasks: [
        {
          name: 'Nested workflow',
          task: '#/workflow2',
          inputs: proxyInputs,
          outputs: [],
        },
      ],
    }
    const archive = {
      workflow2: workflow,
      metadata: {upload_id: 'upload', entry_id: 'entry'},
    }

    const result = await resolveSection(
      {path: '#/workflow2/tasks/0', archive} as never,
      query,
      vi.fn(),
    )

    expect((result?.section as {inputs: unknown}).inputs).toBe(proxyInputs)
    expect(workflow.inputs).toEqual([
      {name: 'Original input', section: '#/data/original-input'},
    ])
    expect(result?.section).not.toBe(workflow)
  })

  it('delegates repeated workflow lookups to the cache-owning fetcher', async () => {
    const firstArchive = {
      workflow2: {name: 'First version'},
      metadata: {upload_id: 'upload', entry_id: 'cache-owned-workflow'},
    }
    const secondArchive = {
      workflow2: {name: 'Updated version'},
      metadata: {upload_id: 'upload', entry_id: 'cache-owned-workflow'},
    }
    const fetchArchive = vi
      .fn()
      .mockResolvedValueOnce(firstArchive)
      .mockResolvedValueOnce(secondArchive)
    const reference =
      'uploads/upload/entries/cache-owned-workflow/archive/workflow2'
    const source = {
      section: reference,
      path: {name: 'Workflow', section: reference},
      archive: {},
    }

    const first = await resolveSection(source as never, query, fetchArchive)
    const second = await resolveSection(source as never, query, fetchArchive)

    expect(fetchArchive).toHaveBeenCalledTimes(2)
    expect(first?.section).toBe(firstArchive.workflow2)
    expect(second?.section).toBe(secondArchive.workflow2)
  })
})

describe('WorkflowView rendering', () => {
  const graph = vi.fn()

  beforeEach(() => {
    Object.defineProperties(SVGSVGElement.prototype, {
      width: {
        configurable: true,
        get: () => ({baseVal: {value: 1020}}),
      },
      height: {
        configurable: true,
        get: () => ({baseVal: {value: 300}}),
      },
    })
    graph.mockReset()
    navigate.mockReset()
    vi.mocked(useApi).mockReturnValue({graph} as never)
    vi.mocked(useEntry).mockReturnValue({
      index: {entry_id: 'root-entry'},
    } as never)
  })

  const renderWorkflow = (archive: object) =>
    renderWithRouter(createElement(WorkflowView, {archive: archive as never}))

  const renderedLabels = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('svg text')).map(
      (element) => element.textContent,
    )

  it('renders the graph controls and an empty workflow', async () => {
    const {container} = await renderWorkflow({
      workflow2: {name: 'Empty workflow', inputs: [], tasks: [], outputs: []},
      metadata: {upload_id: 'upload', entry_id: 'root-entry'},
    })

    expect(container.querySelector('svg#svg')).toBeInTheDocument()
    await waitFor(() => {
      expect(container.querySelector('#nodes-filter-enter')).toHaveAttribute(
        'placeholder',
        'Enter indices: (e.g. 5, 4:-1, :50%)',
      )
      expect(
        container.querySelector('#nodes-filter-enter-label'),
      ).toHaveTextContent('No tasks to show')
    })
  })

  it('renders input, task, and output labels without fetching their targets', async () => {
    const {container} = await renderWorkflow({
      workflow2: {
        name: 'Root workflow',
        inputs: [{name: 'Input data', section: '#/data/input'}],
        tasks: [
          {
            name: 'Calculation task',
            inputs: [{name: 'Task input', section: '#/data/input'}],
            outputs: [{name: 'Task output', section: '#/data/output'}],
          },
        ],
        outputs: [{name: 'Output data', section: '#/data/output'}],
      },
      metadata: {upload_id: 'upload', entry_id: 'root-entry'},
    })

    await waitFor(() => {
      const labels = renderedLabels(container)
      expect(labels).toEqual(
        expect.arrayContaining([
          'Root workflow',
          'Input data',
          'Calculation task',
          'Output data',
        ]),
      )
    })
    expect(graph).not.toHaveBeenCalled()
  })

  it('fetches and renders a referenced workflow through the query cache', async () => {
    graph.mockResolvedValue({
      entries: {
        'referenced-entry': {
          archive: {
            workflow2: {
              name: 'Referenced workflow',
              inputs: [],
              tasks: [],
              outputs: [],
            },
            metadata: {
              upload_id: 'upload',
              entry_id: 'referenced-entry',
            },
          },
        },
      },
    })
    const {container} = await renderWorkflow({
      workflow2: {
        name: 'Root workflow',
        inputs: [],
        tasks: [
          {
            name: 'Referenced step',
            task: '/entries/referenced-entry/archive#/workflow2',
            inputs: [],
            outputs: [],
          },
        ],
        outputs: [],
      },
      metadata: {upload_id: 'upload', entry_id: 'root-entry'},
    })

    await waitFor(() => {
      expect(renderedLabels(container)).toContain('Referenced step')
      expect(graph).toHaveBeenCalledTimes(1)
    })

    const taskLabel = Array.from(container.querySelectorAll('svg text')).find(
      (element) => element.textContent === 'Referenced step',
    )
    expect(taskLabel).toBeDefined()
    fireEvent.click(taskLabel as SVGTextElement)
    expect(navigate).toHaveBeenCalledWith({
      to: '/projects/upload/entries/referenced-entry',
    })
  })

  it('resolves entry references when the upload context becomes available', async () => {
    const entryContext: {
      index: {entry_id: string; upload_id?: string}
    } = {index: {entry_id: 'root-entry'}}
    vi.mocked(useEntry).mockImplementation(() => entryContext as never)
    graph.mockResolvedValue({
      entries: {
        'referenced-entry': {
          archive: {
            workflow2: {
              name: 'Referenced workflow',
              inputs: [],
              tasks: [],
              outputs: [],
            },
          },
        },
      },
    })
    const archive = {
      workflow2: {
        name: 'Root workflow',
        inputs: [],
        tasks: [
          {
            name: 'Referenced step',
            task: '/entries/referenced-entry/archive#/workflow2',
            inputs: [],
            outputs: [],
          },
        ],
        outputs: [],
      },
    }

    const rendered = await renderWorkflow(archive)
    expect(graph).not.toHaveBeenCalled()

    entryContext.index = {
      entry_id: 'root-entry',
      upload_id: 'upload',
    }
    rendered.rerender(createElement(WorkflowView, {archive: archive as never}))

    await waitFor(() => {
      expect(graph).toHaveBeenCalledTimes(1)
      expect(renderedLabels(rendered.container)).toContain('Referenced step')
    })
  })

  it('navigates from a task section using an entries reference', async () => {
    const {container} = await renderWorkflow({
      workflow2: {
        name: 'Root workflow',
        inputs: [],
        tasks: [
          {
            name: 'Referenced calculation',
            section: '/entries/referenced-entry/archive#/run/0/calculation/1',
          },
        ],
        outputs: [],
      },
      metadata: {upload_id: 'upload', entry_id: 'root-entry'},
    })

    await waitFor(() => {
      expect(renderedLabels(container)).toContain('Referenced calculation')
    })

    const taskLabel = Array.from(container.querySelectorAll('svg text')).find(
      (element) => element.textContent === 'Referenced calculation',
    )
    expect(taskLabel).toBeDefined()
    fireEvent.click(taskLabel as SVGTextElement)
    expect(navigate).toHaveBeenCalledWith({
      to: '/projects/upload/entries/referenced-entry/archive/run/0/calculation/1',
    })
  })
})
