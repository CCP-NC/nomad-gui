import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from '@mui/material'
import {useCallback, useMemo, useState} from 'react'
import {DndProvider} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'

import SortableItem from '../../values/utils/SortableItem'
import {QuickActionItem} from './useQuickActions'

export type QuickActionsCustomizeDialogProps = {
  open: boolean
  onClose: () => void
  items: QuickActionItem[]
  onToggle: (id: string) => void
  onReorder: (orderedIds: string[]) => void
}

export default function QuickActionsCustomizeDialog({
  open,
  onClose,
  items,
  onToggle,
  onReorder,
}: QuickActionsCustomizeDialogProps) {
  const [hover, setHover] = useState({dragged: 0, dropped: 0})

  const shuffled = useMemo(() => {
    const next = [...items]
    if (next.length === 0) return next
    const moved = next[hover.dragged]
    next.splice(hover.dragged, 1)
    next.splice(hover.dropped, 0, moved)
    return next
  }, [items, hover])

  const handleHover = useCallback(
    (draggedIndex: number, droppedIndex: number) => {
      setHover((prev) =>
        prev.dragged === draggedIndex && prev.dropped === droppedIndex
          ? prev
          : {dragged: draggedIndex, dropped: droppedIndex},
      )
    },
    [],
  )

  const handleDropped = useCallback(() => {
    const changed = items.some(
      (item, index) => item.descriptor.id !== shuffled[index]?.descriptor.id,
    )
    if (changed) {
      onReorder(shuffled.map((item) => item.descriptor.id))
    }
    setHover({dragged: 0, dropped: 0})
  }, [items, shuffled, onReorder])

  const handleCanceled = useCallback(() => {
    setHover({dragged: 0, dropped: 0})
  }, [])

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='xs'>
      <DialogTitle>Customise quick actions</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{mb: 1}}>
          Select which quick actions to show and drag to reorder them.
        </DialogContentText>
        <DndProvider backend={HTML5Backend} context={window}>
          <Box sx={{display: 'flex', flexDirection: 'column'}}>
            {shuffled.map((item, index) => (
              <SortableItem
                key={item.descriptor.id}
                index={index}
                onHover={handleHover}
                onDropped={handleDropped}
                onCanceled={handleCanceled}
                action={
                  <Checkbox
                    edge='end'
                    checked={item.enabled}
                    onChange={() => onToggle(item.descriptor.id)}
                  />
                }
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    flex: 1,
                    py: 1.25,
                    color: 'primary.main',
                    '& .MuiSvgIcon-root': {fontSize: 20},
                    '& img': {height: 20, width: 20, objectFit: 'contain'},
                  }}
                >
                  {item.descriptor.icon}
                  <Typography
                    variant='body2'
                    color='text.primary'
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.descriptor.label}
                  </Typography>
                </Box>
              </SortableItem>
            ))}
          </Box>
        </DndProvider>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Done</Button>
      </DialogActions>
    </Dialog>
  )
}
