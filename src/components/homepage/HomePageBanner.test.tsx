import {useMediaQuery} from '@mui/material'
import {act} from 'react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {fireEvent, render, screen} from '../../utils/test.helper'
import {HomePageBanner} from './HomePageBanner'

function mockOverflow(scrollHeight: number) {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(
    scrollHeight,
  )
  const originalGetComputedStyle = window.getComputedStyle
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
    const style = originalGetComputedStyle.call(window, el, pseudo)
    return new Proxy(style, {
      get(target, prop) {
        if (prop === 'fontSize') return '16px'
        const value = Reflect.get(target, prop)
        return typeof value === 'function' ? value.bind(target) : value
      },
    })
  })
}

vi.mock('@mui/material', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@mui/material')>()),
  useMediaQuery: vi.fn().mockReturnValue(false),
}))

vi.mock('../../assets/utils', () => ({
  getLogoUrl: (name: string) => `/mocked/${name}`,
}))

vi.mock('../../utils/env', () => ({
  ENV: {
    API_URL: 'http://localhost:8000/api/v1',
    BASE_URL: '/',
    DOCS_URL: 'https://docs.example.org/1.4.3',
  },
}))

vi.mock('../markdown/Markdown', () => ({
  default: ({content}: {content: string}) => (
    <div data-testid='markdown'>{content}</div>
  ),
}))

const mockConfig = await vi.hoisted(async () => {
  return {
    default: {
      meta: {
        description: 'Test description text',
      },
    },
  }
})

vi.mock('../../config', () => mockConfig)

describe('HomePageBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the NOMAD logo', () => {
    render(<HomePageBanner />)
    const logo = screen.getByAltText('NOMAD')
    expect(logo).toBeInTheDocument()
    expect(logo).toHaveAttribute('src', '/mocked/nomad_logo_full_light.svg')
  })

  it('renders the description via Markdown', () => {
    render(<HomePageBanner />)
    expect(screen.getByTestId('markdown')).toHaveTextContent(
      'Test description text',
    )
  })

  it('renders API button with correct href', () => {
    render(<HomePageBanner />)
    const apiButton = screen.getByRole('link', {name: 'Go to API dashboard'})
    expect(apiButton).toHaveAttribute(
      'href',
      'http://localhost:8000/api/v1/extensions/docs',
    )
    expect(apiButton).toHaveAttribute('target', '_blank')
  })

  it('renders Documentation button with correct href', () => {
    render(<HomePageBanner />)
    const docsButton = screen.getByRole('link', {
      name: 'Visit the NOMAD documentation',
    })
    expect(docsButton).toHaveAttribute('href', 'https://docs.example.org/1.4.3')
    expect(docsButton).toHaveAttribute('target', '_blank')
  })

  it('renders the Take a tour button with correct attributes', () => {
    render(<HomePageBanner />)
    const tourButton = screen.getByRole('button', {name: 'Show tour'})
    expect(tourButton).toBeInTheDocument()
    expect(tourButton).toHaveTextContent('Take a tour')
  })

  it('renders the banner image', () => {
    render(<HomePageBanner />)
    const images = screen.getAllByRole('img')
    const bannerImg = images.find((img) =>
      img.getAttribute('src')?.includes('banner_light'),
    )
    expect(bannerImg).toBeInTheDocument()
    expect(bannerImg).toHaveAttribute('src', '/mocked/banner_light.jpg')
  })

  it('hides the banner image on xs screen sizes', () => {
    vi.mocked(useMediaQuery).mockReturnValue(true)
    render(<HomePageBanner />)
    const images = screen.getAllByRole('img')
    const bannerImg = images.find((img) =>
      img.getAttribute('src')?.includes('banner_light'),
    )
    expect(bannerImg).toBeUndefined()
  })

  it('shows the banner image on sm and larger screen sizes', () => {
    vi.mocked(useMediaQuery).mockReturnValue(false)
    render(<HomePageBanner />)
    const images = screen.getAllByRole('img')
    const bannerImg = images.find((img) =>
      img.getAttribute('src')?.includes('banner_light'),
    )
    expect(bannerImg).toBeInTheDocument()
  })

  it('hides the Show more link when the description fits', () => {
    mockOverflow(10)
    render(<HomePageBanner />)
    expect(
      screen.queryByRole('button', {name: /show more|show less/i}),
    ).not.toBeInTheDocument()
  })

  it('shows the Show more link when the description overflows', () => {
    mockOverflow(1000)
    render(<HomePageBanner />)
    expect(screen.getByRole('button', {name: 'Show more'})).toBeInTheDocument()
  })

  it('toggles between Show more and Show less when clicked', () => {
    mockOverflow(1000)
    render(<HomePageBanner />)
    const toggle = screen.getByRole('button', {name: 'Show more'})
    act(() => {
      fireEvent.click(toggle)
    })
    expect(screen.getByRole('button', {name: 'Show less'})).toBeInTheDocument()
    act(() => {
      fireEvent.click(screen.getByRole('button', {name: 'Show less'}))
    })
    expect(screen.getByRole('button', {name: 'Show more'})).toBeInTheDocument()
  })

  it('renders empty markdown when description is undefined', async () => {
    const configModule = await import('../../config')
    const original = configModule.default.meta
    configModule.default.meta = undefined as never
    render(<HomePageBanner />)
    expect(screen.getByTestId('markdown')).toHaveTextContent('')
    configModule.default.meta = original
  })
})
