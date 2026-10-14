import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {render} from '../../utils/test.helper'
import PinnedItems from './PinnedItems'

type Item = {id: string; title: string}

function items(count: number): Item[] {
  return Array.from({length: count}, (_, i) => ({
    id: `item-${i}`,
    title: `Item ${i}`,
  }))
}

function renderPinned(
  count: number,
  variant: 'page' | 'menu',
  onUnpin = vi.fn(),
) {
  return render(
    <PinnedItems<Item>
      items={items(count)}
      onUnpin={onUnpin}
      itemLabel='apps'
      variant={variant}
      renderItem={(item) => <span>{item.title}</span>}
    />,
  )
}

/**
 * The theme is built with `cssVariables`, so spacing resolves to
 * `var(--mui-spacing)` rather than to pixels. Turns either form back into the
 * number of spacing units.
 */
function toSpacingUnits(value: string) {
  if (value === 'var(--mui-spacing)') return 1
  const scaled = value.match(/^calc\(([\d.]+) \* var\(--mui-spacing\)\)$/)
  return scaled ? Number(scaled[1]) : value
}

/** The horizontal padding of the first row in spacing units, as `[left, right]`. */
function itemPaddingOf(container: HTMLElement) {
  const style = getComputedStyle(
    container.querySelector('.MuiListItemButton-root')!,
  )
  return [style.paddingLeft, style.paddingRight].map(toSpacingUnits)
}

/**
 * The order the drag handle, the unpin button and the item content appear in
 * within the first row, which is what decides the side they render on.
 */
function actionOrderOf(container: HTMLElement) {
  const row = container.querySelector('.MuiListItemButton-root')!
  return [...row.children]
    .map((child) => {
      if (child.querySelector('[data-testid="DragIndicatorIcon"]')) {
        return 'reorder'
      }
      if (child.querySelector('[aria-label^="Unpin "]')) return 'unpin'
      return 'content'
    })
    .filter((name, index, all) => all.indexOf(name) === index)
}

/**
 * Whether the item actions (drag handle, unpin) stay invisible until the row
 * is hovered. Like the divider rule this is a nested selector that jsdom does
 * not resolve into `getComputedStyle`, so the emitted stylesheet is inspected
 * instead. `visibility` rather than `display`, so that the actions keep
 * reserving their space and the row does not reflow on hover.
 */
function hidesActionsUntilHover(container: HTMLElement) {
  const row = container.querySelector('.MuiListItemButton-root')!
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join('')
  return [...row.classList].some((className) =>
    css.includes(
      `.${className} .reorderable-list-item-actions{visibility:hidden`,
    ),
  )
}

/**
 * Whether the list draws separators between its items. The rule is a nested
 * `& > *:not(:last-child)` selector, which jsdom does not resolve into
 * `getComputedStyle`, so the emitted stylesheet is inspected instead. The page
 * variant asserts the positive case, so this cannot silently stop matching.
 */
function hasDividerRule(container: HTMLElement) {
  const list = container.querySelector('.MuiList-root')!
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join('')
  return [...list.classList].some((className) =>
    css.includes(`.${className}>*:not(:last-child)`),
  )
}

/** The card the items sit on, when the variant renders one. */
function cardOf(container: HTMLElement) {
  return container.querySelector('.MuiPaper-root')
}

describe('page variant', () => {
  it('draws a divider between the items', () => {
    const {container} = renderPinned(2, 'page')
    expect(hasDividerRule(container)).toBe(true)
  })

  it('always shows the item actions', () => {
    const {container} = renderPinned(2, 'page')
    expect(hidesActionsUntilHover(container)).toBe(false)
  })

  it('puts both the unpin button and the drag handle after the content', () => {
    const {container} = renderPinned(2, 'page')
    expect(actionOrderOf(container)).toEqual(['content', 'unpin', 'reorder'])
  })

  it('pads the items horizontally', () => {
    const {container} = renderPinned(2, 'page')
    expect(itemPaddingOf(container)).toEqual([2, 2])
  })

  it('renders the section title and the items', () => {
    renderPinned(2, 'page')
    expect(screen.getByText('Pinned Apps')).toBeInTheDocument()
    expect(screen.getByText('Item 0')).toBeInTheDocument()
  })

  it('shows the empty message when nothing is pinned', () => {
    renderPinned(0, 'page')
    expect(screen.getByText('No pinned apps')).toBeInTheDocument()
  })

  it('shows at most three items before expanding', async () => {
    renderPinned(5, 'page')
    expect(screen.queryByText('Item 3')).not.toBeInTheDocument()

    await userEvent.click(screen.getByText('View all'))
    expect(screen.getByText('Item 4')).toBeInTheDocument()
  })

  it('puts the items on a card and the expand toggle below it', () => {
    const {container} = renderPinned(5, 'page')
    const card = cardOf(container)
    expect(card).toContainElement(screen.getByText('Item 0'))
    expect(card).not.toContainElement(screen.getByText('View all'))
  })
})

describe('menu variant', () => {
  it('renders the items without the page chrome', () => {
    renderPinned(2, 'menu')
    expect(screen.getByText('Item 0')).toBeInTheDocument()
    expect(screen.queryByText('Pinned Apps')).not.toBeInTheDocument()
    expect(screen.queryByText('Clear all')).not.toBeInTheDocument()
  })

  it('draws no divider between the items', () => {
    const {container} = renderPinned(2, 'menu')
    expect(hasDividerRule(container)).toBe(false)
  })

  it('puts the items on no card of their own', () => {
    const {container} = renderPinned(2, 'menu')
    expect(cardOf(container)).toBeNull()
  })

  it('puts the drag handle before the content, unpin after it', () => {
    const {container} = renderPinned(2, 'menu')
    expect(actionOrderOf(container)).toEqual(['reorder', 'content', 'unpin'])
  })

  it('pads the items less tightly than a page', () => {
    const {container} = renderPinned(2, 'menu')
    expect(itemPaddingOf(container)).toEqual([1, 1])
  })

  it('shows the item actions only on hover', () => {
    const {container} = renderPinned(2, 'menu')
    expect(hidesActionsUntilHover(container)).toBe(true)
    // Still reachable: the actions are laid out again on hover and focus
    expect(
      container.querySelectorAll('.reorderable-list-item-actions'),
    ).toHaveLength(4)
  })

  it('renders nothing when nothing is pinned', () => {
    const {container} = renderPinned(0, 'menu')
    expect(container).toBeEmptyDOMElement()
    expect(screen.queryByText('No pinned apps')).not.toBeInTheDocument()
  })

  it('shows more items than the page variant before expanding', async () => {
    renderPinned(7, 'menu')
    expect(screen.getByText('Item 4')).toBeInTheDocument()
    expect(screen.queryByText('Item 5')).not.toBeInTheDocument()

    await userEvent.click(screen.getByText('View all'))
    expect(screen.getByText('Item 6')).toBeInTheDocument()
  })

  it('unpins an item through the remove button', async () => {
    const onUnpin = vi.fn()
    const {container} = renderPinned(2, 'menu', onUnpin)

    await userEvent.click(
      container.querySelectorAll(
        'button[aria-label="Unpin app"]',
      )[1] as HTMLElement,
    )
    expect(onUnpin).toHaveBeenCalledWith({id: 'item-1', title: 'Item 1'})
  })
})
