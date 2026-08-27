import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {APIEntryPoint} from '../../models/configModels'
import {
  createMatchMedia,
  renderWithRouter,
  screen,
} from '../../utils/test.helper'
import {
  ApiConfigAction,
  ApiDocumentationAction,
  ApiOpenInNewTabAction,
  ApiPinAction,
  ApiViewAction,
} from './ApiActions'

const defaultApi: APIEntryPoint = {
  name: 'Test API',
  description: 'A test API',
  prefix: 'test-api',
  id_url_safe: 'test-api-id',
}

describe('ApiConfigAction', () => {
  it('renders config button', async () => {
    await renderWithRouter(<ApiConfigAction api={defaultApi} />)
    expect(screen.getByRole('button', {name: /config/i})).toBeInTheDocument()
  })

  it('opens config dialog on click', async () => {
    await renderWithRouter(<ApiConfigAction api={defaultApi} />)
    window.matchMedia = vi.fn(createMatchMedia(500))
    await userEvent.click(screen.getByRole('button', {name: /config/i}))
    expect(screen.getByText('API configuration')).toBeInTheDocument()
    expect(screen.getByText('"test-api"')).toBeInTheDocument()
  })

  it('closes config dialog via close button', async () => {
    await renderWithRouter(<ApiConfigAction api={defaultApi} />)
    window.matchMedia = vi.fn(createMatchMedia(500))
    await userEvent.click(screen.getByRole('button', {name: /config/i}))
    expect(screen.getByText('API configuration')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', {name: /close/i}))
    expect(screen.queryByText('API configuration')).not.toBeInTheDocument()
  })
})

describe('ApiPinAction', () => {
  it('renders pin button', async () => {
    await renderWithRouter(<ApiPinAction />)
    expect(screen.getByRole('button', {name: /pin/i})).toBeInTheDocument()
  })

  it('shows "Pin API" tooltip when not pinned', async () => {
    await renderWithRouter(<ApiPinAction pinned={false} />)
    await userEvent.hover(screen.getByRole('button', {name: /pin/i}))
    const tip = await screen.findByRole('tooltip')
    expect(tip.textContent).toBe('Pin API')
  })

  it('shows "Unpin API" tooltip when pinned', async () => {
    await renderWithRouter(<ApiPinAction pinned={true} />)
    await userEvent.hover(screen.getByRole('button', {name: /pin/i}))
    const tip = await screen.findByRole('tooltip')
    expect(tip.textContent).toBe('Unpin API')
  })

  it('calls onPin when clicked', async () => {
    const onPin = vi.fn()
    await renderWithRouter(<ApiPinAction pinned={false} onPin={onPin} />)
    await userEvent.click(screen.getByRole('button', {name: /pin/i}))
    expect(onPin).toHaveBeenCalled()
  })

  it('does not throw when onPin is undefined', async () => {
    await renderWithRouter(<ApiPinAction pinned={false} />)
    await userEvent.click(screen.getByRole('button', {name: /pin/i}))
  })

  it('swaps the pin icon for the unpin icon when pinned', async () => {
    const {container: unpinnedContainer} = await renderWithRouter(
      <ApiPinAction pinned={false} />,
    )
    expect(
      unpinnedContainer.querySelector('[data-testid="PushPinIcon"]'),
    ).toBeInTheDocument()

    const {container: pinnedContainer} = await renderWithRouter(
      <ApiPinAction pinned={true} />,
    )
    expect(
      pinnedContainer.querySelector('[data-testid="PushPinIcon"]'),
    ).not.toBeInTheDocument()
  })
})

describe('ApiViewAction', () => {
  it('renders view link', async () => {
    await renderWithRouter(<ApiViewAction api={defaultApi} />)
    expect(screen.getByRole('link', {name: /view/i})).toBeInTheDocument()
  })

  it('links to the correct API page', async () => {
    await renderWithRouter(<ApiViewAction api={defaultApi} />)
    expect(screen.getByRole('link', {name: /view/i})).toHaveAttribute(
      'href',
      '/apis/test-api-id',
    )
  })

  it('shows tooltip on hover', async () => {
    await renderWithRouter(<ApiViewAction api={defaultApi} />)
    await userEvent.hover(screen.getByRole('link', {name: /view/i}))
    const tip = await screen.findByRole('tooltip')
    expect(tip.textContent).toBe('Open in an embedded view')
  })
})

describe('ApiDocumentationAction', () => {
  const apiWithDocs: APIEntryPoint = {
    ...defaultApi,
    documentation_absolute_url: 'https://example.com/docs',
  }

  it('renders button when documentation_absolute_url is set', async () => {
    await renderWithRouter(<ApiDocumentationAction api={apiWithDocs} />)
    expect(
      screen.getByRole('button', {name: /open documentation/i}),
    ).toBeInTheDocument()
  })

  it('renders a disabled button when documentation_absolute_url is missing', async () => {
    await renderWithRouter(<ApiDocumentationAction api={defaultApi} />)
    expect(
      screen.getByRole('button', {name: /open documentation/i}),
    ).toBeDisabled()
  })

  it('opens documentation URL in new tab on click', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    await renderWithRouter(<ApiDocumentationAction api={apiWithDocs} />)
    await userEvent.click(
      screen.getByRole('button', {name: /open documentation/i}),
    )
    expect(openSpy).toHaveBeenCalledWith(
      'https://example.com/docs',
      '_blank',
      'noopener,noreferrer',
    )
    openSpy.mockRestore()
  })

  it('shows tooltip on hover', async () => {
    await renderWithRouter(<ApiDocumentationAction api={apiWithDocs} />)
    await userEvent.hover(
      screen.getByRole('button', {name: /open documentation/i}),
    )
    const tip = await screen.findByRole('tooltip')
    expect(tip.textContent).toBe('Open documentation')
  })
})

describe('ApiOpenInNewTabAction', () => {
  it('renders button when prefix is set', async () => {
    await renderWithRouter(<ApiOpenInNewTabAction api={defaultApi} />)
    expect(
      screen.getByRole('button', {name: /open in new tab/i}),
    ).toBeInTheDocument()
  })

  it('renders nothing when prefix is missing', async () => {
    const api: APIEntryPoint = {...defaultApi, prefix: undefined}
    const {container} = await renderWithRouter(
      <ApiOpenInNewTabAction api={api} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('opens correct URL in new tab on click', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    await renderWithRouter(<ApiOpenInNewTabAction api={defaultApi} />)
    await userEvent.click(
      screen.getByRole('button', {name: /open in new tab/i}),
    )
    expect(openSpy).toHaveBeenCalledWith(
      '/fairdi/nomad/latest/test-api',
      '_blank',
      'noopener,noreferrer',
    )
    openSpy.mockRestore()
  })

  it('shows tooltip on hover', async () => {
    await renderWithRouter(<ApiOpenInNewTabAction api={defaultApi} />)
    await userEvent.hover(
      screen.getByRole('button', {name: /open in new tab/i}),
    )
    const tip = await screen.findByRole('tooltip')
    expect(tip.textContent).toBe('Open in new tab')
  })
})
