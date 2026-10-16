import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {ComponentProps, ReactElement} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {type Api, ApiContext} from '../../../api/ApiContext'
import {queryKeys} from '../../../api/queryKeys'
import {Section} from '../../../utils/metainfo'
import {addDefinitions} from '../../archive/archive.helper'
import {getArchive} from '../../archive/useArchive'
import {
  QuantitySelectOptions,
  SectionSelectOptions,
} from '../../navigation/useSelect'
import Reference from './Reference'
import {
  relativizeReferenceSelection,
  validateReferenceValue,
} from './Reference.utils'

vi.mock('@tanstack/react-router', () => ({
  Link: ({children, ...props}: ComponentProps<'a'>) => (
    <a {...props}>{children}</a>
  ),
  useNavigate: () => vi.fn(),
  useRouter: () => ({
    buildLocation: ({to}: {to: string}) => ({href: to}),
  }),
}))

vi.mock('../../project/SelectFileFromProjectDialog', () => {
  return {
    default: () => <div>SelectFileFromProjectDialog</div>,
  }
})
vi.mock('./ReferencePreviewDrawer', () => ({
  ReferenceEntityIcon: () => null,
  // Exposes the resolved `fullPageUrl` so the "Open full page" target can be
  // asserted without opening the drawer or hitting the graph api.
  default: ({fullPageUrl}: {fullPageUrl?: string}) => (
    <div data-testid='preview-full-page-url'>{fullPageUrl}</div>
  ),
}))
vi.mock('./ReferenceSelectDialog', () => ({
  default: ({onSelect}: {onSelect: (path: string) => void}) => (
    <button
      title='Pick section'
      type='button'
      onClick={() =>
        onSelect(
          '/projects/TargetUpload/entries/TargetEntry/archive/data/value',
        )
      }
    >
      Select
    </button>
  ),
}))

const initialPath =
  'https://nomad-lab.eu/prod/v1/api/uploads/CurrentUpload/archive/CurrentEntry'

function renderReference(
  ui: ReactElement,
  api: Api = {} as Api,
  queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  }),
) {
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <ApiContext.Provider value={api}>{ui}</ApiContext.Provider>
      </QueryClientProvider>,
    ),
  }
}

describe('Reference', () => {
  const graphApi = {
    graph: vi.fn(),
  }

  it('relativizes app archive routes in the same entry', async () => {
    await expect(
      relativizeReferenceSelection(
        '/projects/CurrentUpload/entries/CurrentEntry/archive/results/material',
        initialPath,
      ),
    ).resolves.toBe('#/results/material')
  })

  it('relativizes absolute archive urls in the same upload', async () => {
    await expect(
      relativizeReferenceSelection(
        'https://nomad-lab.eu/prod/v1/api/uploads/CurrentUpload/archive/OtherEntry#/workflow2',
        initialPath,
      ),
    ).resolves.toBe('../upload/archive/OtherEntry#/workflow2')
  })

  it('relativizes app archive routes in a different upload', async () => {
    await expect(
      relativizeReferenceSelection(
        '/projects/OtherUpload/entries/OtherEntry/archive/measurements/0',
        initialPath,
      ),
    ).resolves.toBe('../uploads/OtherUpload/archive/OtherEntry#/measurements/0')
  })

  it('accepts valid archive references', async () => {
    graphApi.graph.mockResolvedValue({
      entries: {
        CurrentEntry: {
          archive: addDefinitions({
            results: {
              material: {
                formula: 'Fe2O3',
              },
            },
          }),
        },
      },
    })
    await expect(
      validateReferenceValue(
        '#/results/material',
        initialPath,
        {entity: 'section'} as SectionSelectOptions,
        graphApi,
      ),
    ).resolves.toBeUndefined()
  })

  it('rejects non-archive references', async () => {
    await expect(
      validateReferenceValue('../upload/raw/some/file.txt', initialPath),
    ).resolves.toContain('Expected archive or metainfo reference')
  })

  it('rejects stale section target paths', async () => {
    graphApi.graph.mockResolvedValue({
      entries: {
        CurrentEntry: {
          archive: {
            m_def: {
              name: 'EntryArchive',
              all_properties: {},
            },
          },
        },
      },
    })

    await expect(
      validateReferenceValue(
        '#/results/missing',
        initialPath,
        {entity: 'section'},
        graphApi,
      ),
    ).resolves.toContain('Could not resolve the target path')
  })

  it('rejects wrong target definitions for section references', async () => {
    graphApi.graph.mockResolvedValue({
      entries: {
        CurrentEntry: {
          archive: {
            data: {
              m_def: {
                name: 'OtherSection',
                all_properties: {},
              },
            },
            m_def: {
              name: 'EntryArchive',
              all_properties: {
                data: {
                  m_def: 'nomad.metainfo.metainfo.SubSection',
                  name: 'data',
                  sub_section: {
                    m_def: '/definitions/OtherSection',
                    name: 'OtherSection',
                    all_properties: {},
                  },
                },
              },
            },
          },
        },
      },
    })

    await expect(
      validateReferenceValue(
        '#/data',
        initialPath,
        {
          entity: 'section',
          sectionDefinition: '/definitions/ExpectedSection',
        } as SectionSelectOptions,
        graphApi,
      ),
    ).resolves.toContain('Expected section definition')
  })

  it('accepts matching quantity definitions', async () => {
    graphApi.graph.mockResolvedValue({
      entries: {
        CurrentEntry: {
          archive: {
            data: {
              value: 42,
              m_def: {
                name: 'Data',
                all_properties: {
                  value: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'value',
                    m_parent_index: 0,
                  },
                },
              },
            },
            m_def: {
              name: 'EntryArchive',
              all_properties: {
                data: {
                  m_def: 'nomad.metainfo.metainfo.SubSection',
                  name: 'data',
                  sub_section: {
                    m_def: '/definitions/Data',
                    name: 'Data',
                    all_properties: {
                      value: {
                        m_def: 'nomad.metainfo.metainfo.Quantity',
                        name: 'value',
                        m_parent_index: 0,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    })

    await expect(
      validateReferenceValue(
        '#/data/value',
        initialPath,
        {
          entity: 'quantity',
          quantityDefinition: '/definitions/Data/quantities/0',
        } as QuantitySelectOptions,
        graphApi,
      ),
    ).resolves.toBeUndefined()
  })

  it('links a quantity reference to its containing section', async () => {
    // Quantities have no page of their own, so "Open full page" must drop the
    // trailing quantity segment and point at the section that contains it.
    renderReference(
      <Reference
        value='#/data/value'
        initialPath={initialPath}
        selectOptions={
          {
            entity: 'quantity',
            quantityDefinition: '/definitions/Data/quantities/0',
          } as QuantitySelectOptions
        }
      />,
      graphApi as never,
    )

    await waitFor(() => {
      expect(screen.getByTestId('preview-full-page-url').textContent).toBe(
        '/projects/CurrentUpload/entries/CurrentEntry/archive/data',
      )
    })
  })

  it('links a section reference to its own full page', async () => {
    renderReference(
      <Reference
        value='#/data/value'
        initialPath={initialPath}
        selectOptions={{entity: 'section'} as SectionSelectOptions}
      />,
      graphApi as never,
    )

    await waitFor(() => {
      expect(screen.getByTestId('preview-full-page-url').textContent).toBe(
        '/projects/CurrentUpload/entries/CurrentEntry/archive/data/value',
      )
    })
  })

  it('shows the resolved section label when requested while retaining the reference link', async () => {
    const archive = getArchive('CurrentEntry')
    archive.archive = {data: {value: {name: 'Sample A'}}}
    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    queryClient.setQueryData(
      queryKeys.archive.detail('CurrentEntry', 'data/value'),
      {entryId: 'CurrentEntry', path: 'data/value'},
    )

    renderReference(
      <Reference
        value='#/data/value'
        initialPath={initialPath}
        selectOptions={{entity: 'section'} as SectionSelectOptions}
        sectionLabelDefinition={
          {
            name: 'Sample',
            more: {label_quantity: 'name'},
          } as unknown as Section
        }
      />,
      graphApi as never,
      queryClient,
    )

    const link = await screen.findByText('Sample A', {selector: 'a'})
    expect(link).toHaveAttribute(
      'href',
      '/projects/CurrentUpload/entries/CurrentEntry/archive/data/value',
    )
  })

  it('shows the label in an idle editable field and the path while editing', async () => {
    getArchive('CurrentEntry').archive = {data: {value: {name: 'Sample A'}}}
    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    queryClient.setQueryData(
      queryKeys.archive.detail('CurrentEntry', 'data/value'),
      {entryId: 'CurrentEntry', path: 'data/value'},
    )
    const onChange = vi.fn()

    renderReference(
      <Reference
        value='#/data/value'
        onChange={onChange}
        editable
        initialPath={initialPath}
        selectOptions={{entity: 'section'} as SectionSelectOptions}
        sectionLabelDefinition={
          {name: 'Sample', more: {label_quantity: 'name'}} as Section
        }
      />,
      graphApi as never,
      queryClient,
    )

    const input = screen.getByRole('textbox')
    await waitFor(() => expect(input).toHaveValue('Sample A'))
    await userEvent.click(input)
    expect(input).toHaveValue('#/data/value')
    await userEvent.tab()
    expect(input).toHaveValue('Sample A')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('loads the referenced section label from its archive', async () => {
    const target = addDefinitions({
      data: {element: {chemical_symbol: 'Fe'}},
    })
    graphApi.graph.mockResolvedValue({
      entries: {CurrentEntry: {archive: target}},
      source: {entries: {CurrentEntry: {archive: target}}},
    })
    getArchive('CurrentEntry').archive = {}

    renderReference(
      <Reference
        value='#/data/element'
        initialPath={initialPath}
        selectOptions={{entity: 'section'} as SectionSelectOptions}
        sectionLabelDefinition={
          {
            name: 'Element',
            more: {label_quantity: 'chemical_symbol'},
          } as unknown as Section
        }
      />,
      graphApi as never,
    )

    await waitFor(() => expect(graphApi.graph).toHaveBeenCalled())
    await waitFor(() =>
      expect(getArchive('CurrentEntry').getValue('data/element')).toEqual(
        expect.objectContaining({chemical_symbol: 'Fe'}),
      ),
    )
    expect(await screen.findByText('Fe', {selector: 'a'})).toHaveAttribute(
      'href',
      '/projects/CurrentUpload/entries/CurrentEntry/archive/data/element',
    )
  })

  it('stores selected paths as relative references', async () => {
    const handleChange = vi.fn()
    const handleError = vi.fn()
    graphApi.graph.mockResolvedValue({
      entries: {
        TargetEntry: {
          archive: {
            data: {
              value: {
                m_def: {
                  name: 'Target',
                  all_properties: {},
                },
              },
            },
            m_def: {
              name: 'EntryArchive',
              all_properties: {
                data: {
                  m_def: 'nomad.metainfo.metainfo.SubSection',
                  name: 'data',
                  sub_section: {
                    m_def: '/definitions/Data',
                    name: 'Data',
                    all_properties: {
                      value: {
                        m_def: 'nomad.metainfo.metainfo.SubSection',
                        name: 'value',
                        sub_section: {
                          m_def: '/definitions/Value',
                          name: 'Value',
                          all_properties: {},
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    })

    renderReference(
      <Reference
        editable
        initialPath={initialPath}
        selectOptions={{entity: 'section'}}
        onChange={handleChange}
        onError={handleError}
      />,
      graphApi as never,
    )

    fireEvent.click(screen.getByRole('button', {name: 'Select section'}))
    fireEvent.click(screen.getByTitle('Pick section'))

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith(
        '../uploads/TargetUpload/archive/TargetEntry#/data/value',
      )
    })
    expect(handleError).toHaveBeenLastCalledWith(undefined)
  })

  it('clears the current reference value', async () => {
    const handleChange = vi.fn()
    const handleError = vi.fn()

    renderReference(
      <Reference
        editable
        value={'../uploads/CurrentUpload/archive/CurrentEntry#data'}
        initialPath={initialPath}
        selectOptions={{entity: 'section'}}
        onChange={handleChange}
        onError={handleError}
      />,
    )

    await userEvent.click(screen.getByRole('button', {name: 'Clear'}))

    expect(handleError).toHaveBeenLastCalledWith(undefined)
    expect(handleChange).toHaveBeenLastCalledWith(undefined)
  })

  it('creates and assigns a new reference', async () => {
    const handleChange = vi.fn()
    const handleError = vi.fn()
    const api = {
      get: vi
        .fn()
        .mockResolvedValue([
          {upload_id: 'CurrentUpload', upload_name: 'Current upload'},
        ]),
      put: vi.fn().mockResolvedValue({
        processing: {
          upload_id: 'CurrentUpload',
          entry: {
            entry_id: 'CreatedEntry',
            process_status: 'SUCCESS',
          },
        },
      }),
    } as unknown as Api
    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries')

    render(
      <QueryClientProvider client={queryClient}>
        <ApiContext.Provider value={api}>
          <Reference
            editable
            initialPath={initialPath}
            selectOptions={{entity: 'section'}}
            createTarget={{
              definitionUrl: '/packages/0/section_definitions/0',
              currentProjectId: 'CurrentUpload',
              archivePath: 'data',
            }}
            onChange={handleChange}
            onError={handleError}
          />
        </ApiContext.Provider>
      </QueryClientProvider>,
    )

    fireEvent.click(
      screen.getByRole('button', {name: 'Create and assign a new reference'}),
    )
    await screen.findByRole('dialog', {name: /Create new reference/})
    fireEvent.change(screen.getByLabelText('Name'), {
      target: {value: 'created-reference'},
    })
    fireEvent.click(screen.getByRole('button', {name: 'Create'}))

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        'uploads/CurrentUpload/raw/?file_name=created-reference.archive.json&overwrite_if_exists=false&wait_for_processing=true',
        {
          data: {
            m_def: '/packages/0/section_definitions/0',
          },
        },
      )
    })

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith(
        '../uploads/CurrentUpload/archive/CreatedEntry#data',
      )
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'CurrentUpload'],
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'CurrentUpload', 'files', ''],
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['entry-schemas', 'uploaded'],
    })
    expect(handleError).toHaveBeenLastCalledWith(undefined)
  })

  it('loads lazy definition choices when creating a reference', async () => {
    const getDefinitionChoices = vi.fn().mockReturnValue([
      {
        label: 'Base',
        definitionUrl: '/packages/0/section_definitions/0',
        createDefinition: 'nomad.datamodel.data.ArchiveSection',
      },
      {
        label: 'Subtype',
        definitionUrl: '/packages/0/section_definitions/1',
        createDefinition:
          'nomad_json_parser.schema_packages.jsonimport.JsonMapper',
        definitionId: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      },
    ])
    const api = {
      get: vi.fn().mockResolvedValue([]),
    } as unknown as Api

    renderReference(
      <Reference
        editable
        initialPath={initialPath}
        selectOptions={{entity: 'section'}}
        createTarget={{
          definitionUrl: '/packages/0/section_definitions/0',
          getDefinitionChoices,
        }}
      />,
      api,
    )

    expect(getDefinitionChoices).not.toHaveBeenCalled()
    fireEvent.click(
      screen.getByRole('button', {name: 'Create and assign a new reference'}),
    )
    await screen.findByRole('dialog', {name: /Create new reference/})

    expect(getDefinitionChoices).toHaveBeenCalledTimes(1)
    expect(
      screen.getByRole('combobox', {name: 'Inheriting classes'}),
    ).toBeInTheDocument()
  })

  it('creates a new reference in the selected target upload', async () => {
    const handleChange = vi.fn()
    const api = {
      get: vi.fn().mockResolvedValue([
        {upload_id: 'CurrentUpload', upload_name: 'Current upload'},
        {upload_id: 'OtherUpload', upload_name: 'Other upload'},
      ]),
      put: vi.fn().mockResolvedValue({
        processing: {
          upload_id: 'OtherUpload',
          entry: {
            entry_id: 'CreatedInOtherUpload',
            process_status: 'SUCCESS',
          },
        },
      }),
    } as unknown as Api
    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries')

    render(
      <QueryClientProvider client={queryClient}>
        <ApiContext.Provider value={api}>
          <Reference
            editable
            initialPath={initialPath}
            selectOptions={{entity: 'section'}}
            createTarget={{
              definitionUrl: '/packages/0/section_definitions/0',
              currentProjectId: 'CurrentUpload',
              archivePath: 'data',
            }}
            onChange={handleChange}
          />
        </ApiContext.Provider>
      </QueryClientProvider>,
    )

    fireEvent.click(
      screen.getByRole('button', {name: 'Create and assign a new reference'}),
    )
    await screen.findByRole('dialog', {name: /Create new reference/})

    await userEvent.click(screen.getByRole('combobox', {name: 'Target upload'}))
    await userEvent.click(screen.getByRole('option', {name: 'Other upload'}))

    fireEvent.change(screen.getByLabelText('Name'), {
      target: {value: 'cross-upload-reference'},
    })
    fireEvent.click(screen.getByRole('button', {name: 'Create'}))

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        'uploads/OtherUpload/raw/?file_name=cross-upload-reference.archive.json&overwrite_if_exists=false&wait_for_processing=true',
        {
          data: {
            m_def: '/packages/0/section_definitions/0',
          },
        },
      )
    })

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith(
        '../uploads/OtherUpload/archive/CreatedInOtherUpload#data',
      )
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'OtherUpload'],
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'OtherUpload', 'files', ''],
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['entry-schemas', 'uploaded'],
    })
  })

  it('loads target upload options from paginated upload responses', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({
        data: [
          {upload_id: 'CurrentUpload', upload_name: 'Current upload'},
          {upload_id: 'OtherUpload', upload_name: 'Other upload'},
        ],
      }),
      put: vi.fn(),
    } as unknown as Api
    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })

    render(
      <QueryClientProvider client={queryClient}>
        <ApiContext.Provider value={api}>
          <Reference
            editable
            initialPath={initialPath}
            selectOptions={{entity: 'section'}}
            createTarget={{
              definitionUrl: '/packages/0/section_definitions/0',
              currentProjectId: 'CurrentUpload',
              archivePath: 'data',
            }}
          />
        </ApiContext.Provider>
      </QueryClientProvider>,
    )

    fireEvent.click(
      screen.getByRole('button', {name: 'Create and assign a new reference'}),
    )
    await screen.findByRole('dialog', {name: /Create new reference/})
    await userEvent.click(screen.getByRole('combobox', {name: 'Target upload'}))

    expect(
      await screen.findByRole('option', {name: 'Current upload (This upload)'}),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('option', {name: 'Other upload'}),
    ).toBeInTheDocument()
  })

  it('creates a reference with the selected subtype', async () => {
    const handleChange = vi.fn()
    const api = {
      get: vi
        .fn()
        .mockResolvedValue([
          {upload_id: 'CurrentUpload', upload_name: 'Current upload'},
        ]),
      put: vi.fn().mockResolvedValue({
        processing: {
          upload_id: 'CurrentUpload',
          entry: {
            entry_id: 'SubtypeEntry',
            process_status: 'SUCCESS',
          },
        },
      }),
    } as unknown as Api
    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })

    render(
      <QueryClientProvider client={queryClient}>
        <ApiContext.Provider value={api}>
          <Reference
            editable
            initialPath={initialPath}
            selectOptions={{entity: 'section'}}
            createTarget={{
              definitionUrl: '/packages/0/section_definitions/0',
              currentProjectId: 'CurrentUpload',
              archivePath: 'data',
              definitionChoices: [
                {
                  label: 'Base',
                  definitionUrl: '/packages/0/section_definitions/0',
                  createDefinition: 'nomad.datamodel.data.ArchiveSection',
                },
                {
                  label: 'Subtype',
                  definitionUrl: '/packages/0/section_definitions/1',
                  createDefinition:
                    'nomad_json_parser.schema_packages.jsonimport.JsonMapper',
                  definitionId: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
                },
              ],
            }}
            onChange={handleChange}
          />
        </ApiContext.Provider>
      </QueryClientProvider>,
    )

    fireEvent.click(
      screen.getByRole('button', {name: 'Create and assign a new reference'}),
    )
    await screen.findByRole('dialog', {name: /Create new reference/})
    await userEvent.click(
      screen.getByRole('combobox', {name: 'Inheriting classes'}),
    )
    await userEvent.click(screen.getByRole('option', {name: 'Subtype'}))
    fireEvent.change(screen.getByLabelText('Name'), {
      target: {value: 'subtype-reference'},
    })
    fireEvent.click(screen.getByRole('button', {name: 'Create'}))

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        'uploads/CurrentUpload/raw/?file_name=subtype-reference.archive.json&overwrite_if_exists=false&wait_for_processing=true',
        {
          data: {
            m_def: 'nomad_json_parser.schema_packages.jsonimport.JsonMapper',
            m_def_id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
          },
        },
      )
    })
    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith(
        '../uploads/CurrentUpload/archive/SubtypeEntry#data',
      )
    })
  })
})
