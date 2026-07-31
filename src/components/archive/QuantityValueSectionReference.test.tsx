import {screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {Quantity, Section, quantityMDef} from '../../utils/metainfo'
import {render} from '../../utils/test.helper'
import useArchive, {Archive} from '../archive/useArchive'
import QuantityValue from './QuantityValue'

const defaultQuantity: Omit<Quantity, 'type'> = {
  m_def: quantityMDef,
  name: 'test',
  shape: [],
}

const sectionReferenceType = {
  type_kind: 'reference' as const,
  type_data: {m_def: '/packages/0/section_definitions/0'} as Section,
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

const navigateMock = vi.fn()

vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<typeof import('@tanstack/react-router')>(
    '@tanstack/react-router',
  )

  return {
    ...actual,
    useNavigate: () => navigateMock,
    useRouter: () => ({
      buildLocation: ({to}: {to: string}) => ({href: to}),
    }),
    // The preview drawer renders a router link, which needs a router context
    // that these component level tests do not provide.
    Link: ({
      to,
      children,
      ...props
    }: {
      to: string
      children: React.ReactNode
    }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  }
})

beforeEach(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(globalThis as any).ENV = {API_URL: 'https://nomad-lab.eu/api/'}
})

afterEach(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (globalThis as any).ENV
})

describe('QuantityReference', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders with correct props passed to Reference component', async () => {
    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={'/data/section'}
        editable={false}
      />,
    )

    expect(screen.getByText('Test')).toBeInTheDocument()
    const link = await screen.findByText('/data/section', {selector: 'a'})
    await waitFor(() => {
      expect(link).toHaveAttribute(
        'href',
        '/projects/test-upload-123/entries/test-entry-456/archive/data/section',
      )
    })
  })

  it('Editable Section Reference component', () => {
    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={'/data/section'}
        editable={true}
      />,
    )

    expect(screen.getByLabelText('Test')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
    expect(screen.getByDisplayValue('/data/section')).toBeInTheDocument()
  })

  it('previews the referenced section in a drawer instead of navigating', async () => {
    render(
      <QuantityValue
        definition={createReferenceQuantity()}
        value={'/data/section'}
        editable={true}
      />,
    )

    const openButton = screen.getByRole('button', {name: 'Open'})
    expect(openButton).toBeInTheDocument()
    await waitFor(() => expect(openButton).toBeEnabled())
    await userEvent.click(openButton)

    const fullPageLink = await screen.findByRole('link', {
      name: 'Open full page',
    })
    expect(fullPageLink).toHaveAttribute(
      'href',
      '/projects/test-upload-123/entries/test-entry-456/archive/data/section',
    )
    expect(navigateMock).not.toHaveBeenCalled()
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
