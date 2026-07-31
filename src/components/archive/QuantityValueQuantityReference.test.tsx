import {fireEvent, screen, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import useApi from '../../api/useApi'
import {Quantity, quantityMDef, subSectionMDef} from '../../utils/metainfo'
import {render} from '../../utils/test.helper'
import useArchive, {Archive} from '../archive/useArchive'
import QuantityValue from './QuantityValue'
import {ReactNode} from 'react'

const defaultQuantity: Omit<Quantity, 'type'> = {
  m_def: quantityMDef,
  name: 'test',
  shape: [],
}

const sectionReferenceType = {
  type_kind: 'quantity_reference' as const,
  type_data: '/packages/0/section_definitions/0/quantities/0',
}

const createReferenceQuantity = (overrides: Partial<Quantity> = {}) => ({
  ...defaultQuantity,
  type: sectionReferenceType,
  m_annotations: {
    eln: [
      {
        component: 'ReferenceEditQuantity',
        ...overrides.m_annotations?.eln?.[0],
      },
    ],
  },
  ...overrides,
})

const mockArchive = {
  entry: {
    upload_id: 'test-upload-123',
    entry_id: 'test-entry-456',
  },
}

vi.mock('../archive/useArchive', async () => {
  const actual = await vi.importActual<typeof Archive>('../archive/useArchive')

  return {
    ...actual,
    default: vi.fn(() => ({
      ...mockArchive,
      isLoading: false,
      error: null,
      refresh: vi.fn(),
    })),
  }
})
vi.mock('../../api/useApi')
vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<typeof import('@tanstack/react-router')>(
    '@tanstack/react-router',
  )
  return {
    ...actual,
    useRouter: () => ({
      buildLocation: ({to}: {to: string}) => ({href: to}),
    }),
    Link: ({
      to,
      children,
      ...props
    }: {
      to: string
      children: ReactNode
    }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  }
})

function mockGraphResponse(value?: number | string) {
  const dataDefinition = {
    all_properties: {
      name: {
        m_def: quantityMDef,
        type: {type_data: 'float', type_kind: 'python'},
        name: 'name',
      },
      comment: {
        m_def: quantityMDef,
        type: {type_data: 'str', type_kind: 'python'},
        name: 'comment',
      },
    },
    quantities: [{name: 'name'}, {name: 'comment'}],
  }

  return {
    entries: {
      'test-entry-456': {
        archive: {
          m_def: {
            all_properties: {
              data: {
                m_def: subSectionMDef,
                sub_section: dataDefinition,
              },
            },
          },
          data: {
            m_def: dataDefinition,
            name: value,
          },
        },
      },
    },
  }
}

beforeEach(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(globalThis as any).ENV = {API_URL: 'https://nomad-lab.eu/api/'}
})

afterEach(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (globalThis as any).ENV
})

describe('QuantityReference', () => {
  const mockApi = {
    graph: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.mocked(useApi).mockReturnValue(mockApi as any)
  })

  it('renders with correct props passed to Reference component', async () => {
    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={'/data/name'}
        editable={false}
      />,
    )

    expect(screen.getByText('Test')).toBeInTheDocument()
    const link = await screen.findByText('/data/name', {selector: 'a'})
    expect(link).toHaveAttribute(
      'href',
      '/projects/test-upload-123/entries/test-entry-456/archive/data/name',
    )
  })

  it('handles click events on the reference link', async () => {
    mockApi.graph.mockResolvedValue(mockGraphResponse(100))
    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={'/data/name'}
        editable={false}
      />,
    )

    const link = await screen.findByText('/data/name', {selector: 'a'})
    fireEvent.click(link)
    await waitFor(() => {
      expect(screen.getByText('100')).toBeInTheDocument()
    })
    expect(mockApi.graph).toHaveBeenCalledWith({
      entries: {
        'test-entry-456': {
          archive: {
            m_def: '*',
            data: {
              m_def: '*',
              name: '*',
            },
          },
        },
      },
    })
  })

  it('handles API errors gracefully', async () => {
    mockApi.graph.mockRejectedValue(new Error('API Error.'))
    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={'/data/name'}
        editable={false}
      />,
    )

    const link = await screen.findByText('/data/name', {selector: 'a'})
    fireEvent.click(link)
    await waitFor(() => {
      expect(
        screen.getByText('Could not resolve the url /data/name. API Error.'),
      ).toBeInTheDocument()
    })
  })

  it('handles missing definition error', async () => {
    mockApi.graph.mockResolvedValue(mockGraphResponse(100))
    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={'/data/wrongPath'}
        editable={false}
      />,
    )

    const link = await screen.findByText('/data/wrongPath', {selector: 'a'})
    fireEvent.click(link)
    await waitFor(() => {
      expect(
        screen.getByText(
          'Could not resolve the url /data/wrongPath. Could not resolve the definition.',
        ),
      ).toBeInTheDocument()
    })
  })

  it('handles wrong definition error', async () => {
    mockApi.graph.mockResolvedValue(mockGraphResponse(100))
    render(
      <QuantityValue
        definition={createReferenceQuantity({
          type: {
            type_kind: 'quantity_reference' as const,
            type_data: '/packages/0/section_definitions/0/quantities/1',
          },
        })}
        value={'/data/name'}
        editable={false}
      />,
    )

    const link = await screen.findByText('/data/name', {selector: 'a'})
    fireEvent.click(link)
    await waitFor(() => {
      expect(
        screen.getByText(
          'Could not resolve the url /data/name. The URL points to an incorrect definition.',
        ),
      ).toBeInTheDocument()
    })
  })

  it('Show no Value for missing url', async () => {
    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={undefined}
        editable={false}
      />,
    )

    await waitFor(() => {
      expect(screen.getByText('no value')).toBeInTheDocument()
    })
  })

  it('Show no Value for missing resolved value', async () => {
    mockApi.graph.mockResolvedValue(mockGraphResponse(undefined))
    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={'/data/name'}
        editable={false}
      />,
    )

    const link = await screen.findByText('/data/name', {selector: 'a'})
    fireEvent.click(link)
    await waitFor(() => {
      expect(screen.getByText('no value')).toBeInTheDocument()
    })
  })

  it('handles missing archive data gracefully', () => {
    vi.mocked(useArchive).mockReturnValue(undefined as unknown as Archive)

    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={'/data/section'}
        editable={false}
      />,
    )

    const link = screen.getByText('/data/section', {selector: 'a'})
    expect(link).toBeInTheDocument()
  })
})
