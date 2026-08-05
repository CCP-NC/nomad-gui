import {act, fireEvent, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {render} from '../../utils/test.helper'
import {ReorderableListContent, ReorderableListItem} from './ReorderableList'
import ReorderableList from './ReorderableList'

/** Helper to render ReorderableList with simple text items. */
function renderSection(
  itemCount: number,
  {
    maxVisibleItems = 3,
    editing = true,
    onClearAll,
    reorderable = false,
    disablePaper,
    onHover,
    onDropped,
    onCanceled,
    onRemove,
  }: {
    maxVisibleItems?: number
    editing?: boolean
    onClearAll?: () => void
    reorderable?: boolean
    disablePaper?: boolean
    onHover?: (draggedIndex: number, targetIndex: number | undefined) => void
    onDropped?: (
      draggedIndex: number | undefined,
      droppedIndex: number | undefined,
    ) => void
    onCanceled?: (draggedIndex: number | undefined) => void
    onRemove?: (id: string) => void
  } = {},
) {
  const items = Array.from({length: itemCount}, (_, i) => ({
    id: `item-${i}`,
    label: `Item ${i}`,
  }))

  return render(
    <ReorderableList
      title='Test Section'
      reservedSlots={3}
      isEmpty={itemCount === 0}
      editing={editing}
      onClearAll={onClearAll}
    >
      <ReorderableListContent
        maxVisibleItems={maxVisibleItems}
        editing={editing}
        disablePaper={disablePaper}
      >
        {items.map((item, index) => (
          <ReorderableListItem
            key={item.id}
            onRemove={onRemove ? () => onRemove(item.id) : undefined}
            index={reorderable ? index : undefined}
            onHover={onHover}
            onDropped={onDropped}
            onCanceled={onCanceled}
          >
            <span>{item.label}</span>
          </ReorderableListItem>
        ))}
      </ReorderableListContent>
    </ReorderableList>,
  )
}

describe('ReorderableList', () => {
  describe('expansion', () => {
    it('shows only maxVisibleItems when collapsed', () => {
      renderSection(5, {maxVisibleItems: 3})

      expect(screen.getByText('Item 0')).toBeInTheDocument()
      expect(screen.getByText('Item 1')).toBeInTheDocument()
      expect(screen.getByText('Item 2')).toBeInTheDocument()
      expect(screen.queryByText('Item 3')).not.toBeInTheDocument()
      expect(screen.queryByText('Item 4')).not.toBeInTheDocument()
    })

    it('shows all items after expanding', async () => {
      renderSection(5, {maxVisibleItems: 3})
      const user = userEvent.setup()

      await user.click(screen.getByText('View all'))

      expect(screen.getByText('Item 0')).toBeInTheDocument()
      expect(screen.getByText('Item 3')).toBeInTheDocument()
      expect(screen.getByText('Item 4')).toBeInTheDocument()
      expect(screen.getByText('View less')).toBeInTheDocument()
    })

    it('does not show expand button when items fit within limit', () => {
      renderSection(2, {maxVisibleItems: 3})
      expect(screen.queryByText('View all')).not.toBeInTheDocument()
    })
  })

  describe('card', () => {
    it('puts the items on a card and the expand toggle below it', () => {
      const {container} = renderSection(5, {maxVisibleItems: 3})
      const card = container.querySelector('.MuiPaper-root')

      expect(card).toContainElement(screen.getByText('Item 0'))
      expect(card).not.toContainElement(screen.getByText('View all'))
    })

    it('leaves the card out when disabled', () => {
      const {container} = renderSection(5, {
        maxVisibleItems: 3,
        disablePaper: true,
      })

      expect(container.querySelector('.MuiPaper-root')).toBeNull()
      expect(screen.getByText('Item 0')).toBeInTheDocument()
    })
  })

  describe('editing and removing items', () => {
    it('shows remove buttons for items mode', async () => {
      const onRemove = vi.fn()
      renderSection(3, {onRemove})

      // Remove buttons should now be visible
      const removeButtons = screen.getAllByTestId('ClearIcon')
      expect(removeButtons).toHaveLength(3)
    })

    it('calls onRemove with correct id when remove button is clicked', async () => {
      const onRemove = vi.fn()
      renderSection(3, {onRemove})
      const user = userEvent.setup()

      // Click the remove button on the second item
      const removeButtons = screen.getAllByTestId('ClearIcon')
      await user.click(removeButtons[1])

      expect(onRemove).toHaveBeenCalledWith('item-1')
    })
  })

  describe('reordering via drag and drop', () => {
    it('shows drag handles in editing mode when reorderable', async () => {
      renderSection(3, {
        reorderable: true,
        onHover: vi.fn(),
        onDropped: vi.fn(),
      })

      const dragHandles = screen.getAllByTestId('DragIndicatorIcon')
      expect(dragHandles).toHaveLength(3)
      // Drag handles should be visible
      for (const handle of dragHandles) {
        expect(handle.closest('[style]') ?? handle.parentElement).toBeVisible()
      }
    })

    it('calls onHover during drag over another item', async () => {
      const onHover = vi.fn()
      const onDropped = vi.fn()
      renderSection(3, {
        reorderable: true,
        onHover,
        onDropped,
      })

      const dragHandles = screen.getAllByTestId('DragIndicatorIcon')
      const items = screen.getAllByText(/^Item \d$/)

      act(() => fireEvent.dragStart(dragHandles[0]))
      act(() => fireEvent.dragEnter(items[1]))
      act(() => fireEvent.drop(items[1]))

      expect(onHover).toHaveBeenCalled()
    })
  })
})
