import {act, fireEvent, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {render} from '../../utils/test.helper'
import {ReorderableListItem} from './ReorderableList'
import ReorderableList from './ReorderableList'

/** Helper to render ReorderableList with simple text items. */
function renderSection(
  itemCount: number,
  {
    maxVisibleItems = 3,
    editable = true,
    onClearAll,
    reorderable = false,
    onHover,
    onDropped,
    onCanceled,
    onRemove,
  }: {
    maxVisibleItems?: number
    editable?: boolean
    onClearAll?: () => void
    reorderable?: boolean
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
      maxVisibleItems={maxVisibleItems}
      editable={editable}
      onClearAll={onClearAll}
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

      await user.click(screen.getByText('Show more'))

      expect(screen.getByText('Item 0')).toBeInTheDocument()
      expect(screen.getByText('Item 3')).toBeInTheDocument()
      expect(screen.getByText('Item 4')).toBeInTheDocument()
      expect(screen.getByText('Show less')).toBeInTheDocument()
    })

    it('does not show expand button when items fit within limit', () => {
      renderSection(2, {maxVisibleItems: 3})

      const showMore = screen.getByText('Show more')
      // The button should be disabled when there aren't enough items
      expect(showMore.closest('button')).toBeDisabled()
    })
  })

  describe('editing and removing items', () => {
    it('shows remove buttons for items in editing mode', async () => {
      const onRemove = vi.fn()
      renderSection(3, {onRemove})
      const user = userEvent.setup()

      // Enter editing mode
      await user.click(screen.getByRole('button', {name: 'Edit'}))

      // Remove buttons should now be visible
      const removeButtons = screen.getAllByTestId('ClearIcon')
      expect(removeButtons).toHaveLength(3)
    })

    it('calls onRemove with correct id when remove button is clicked', async () => {
      const onRemove = vi.fn()
      renderSection(3, {onRemove})
      const user = userEvent.setup()

      // Enter editing mode
      await user.click(screen.getByRole('button', {name: 'Edit'}))

      // Click the remove button on the second item
      const removeButtons = screen.getAllByTestId('ClearIcon')
      await user.click(removeButtons[1])

      expect(onRemove).toHaveBeenCalledWith('item-1')
    })

    it('does not show remove buttons when not in editing mode', () => {
      const onRemove = vi.fn()
      renderSection(3, {onRemove})

      expect(screen.queryAllByTestId('ClearIcon')).toHaveLength(0)
    })
  })

  describe('reordering via drag and drop', () => {
    it('shows drag handles in editing mode when reorderable', async () => {
      renderSection(3, {
        reorderable: true,
        onHover: vi.fn(),
        onDropped: vi.fn(),
      })
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', {name: 'Edit'}))

      const dragHandles = screen.getAllByTestId('DragHandleIcon')
      expect(dragHandles).toHaveLength(3)
      // Drag handles should be visible
      for (const handle of dragHandles) {
        expect(handle.closest('[style]') ?? handle.parentElement).toBeVisible()
      }
    })

    it('does not show drag handles when not reorderable', async () => {
      renderSection(3, {reorderable: false})
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', {name: 'Edit'}))

      // Drag handles are in the DOM but hidden when not reorderable
      const dragHandles = screen.getAllByTestId('DragHandleIcon')
      for (const handle of dragHandles) {
        expect(handle.parentElement).not.toBeVisible()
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
      const user = userEvent.setup()

      // Enter editing mode first
      await user.click(screen.getByRole('button', {name: 'Edit'}))

      const dragHandles = screen.getAllByTestId('DragHandleIcon')
      const items = screen.getAllByText(/^Item \d$/)

      act(() => fireEvent.dragStart(dragHandles[0]))
      act(() => fireEvent.dragEnter(items[1]))
      act(() => fireEvent.drop(items[1]))

      expect(onHover).toHaveBeenCalled()
    })
  })
})
