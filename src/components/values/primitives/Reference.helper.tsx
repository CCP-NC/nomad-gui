import {Button} from '@mui/material'
import {vi} from 'vitest'

export function createSelectMock(selectPath: string) {
  vi.doMock('../../navigation/Select', () => ({
    SelectDialogButton: ({onSelect}: {onSelect: (path: string) => void}) => {
      return (
        <Button title='Select' onClick={() => onSelect(selectPath)}>
          Select
        </Button>
      )
    },
  }))
}
