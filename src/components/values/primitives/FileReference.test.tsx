import {Button} from '@mui/material'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {PropsWithChildren} from 'react'
import {describe, expect, it, vi} from 'vitest'

import Router from '../../routing/Router'
import {Route} from '../../routing/types'
import FileReference from './FileReference'

vi.mock('../../navigation/Select', () => ({
  SelectDialogButton: ({onSelect}: {onSelect: (path: string) => void}) => {
    return (
      <Button
        title='Select'
        onClick={() => onSelect('/uploads/uploadId/files/testFile.png')}
      >
        Select file
      </Button>
    )
  },
}))

vi.mock('../../routing/useRouteData', () => ({
  default: () => ({
    upload_id: 'uploadId',
    mainfile_path: '/mainfile',
  }),
}))

describe('FileReference', () => {
  const testValue = './testFile.txt'

  const renderOptions = {
    wrapper: ({children}: PropsWithChildren) => {
      const recursiveRoute: Route = {
        path: ':id',
        component: () => children,
      }
      recursiveRoute.children = [recursiveRoute]
      const route = {
        path: '',
        children: [recursiveRoute],
      }
      return <Router route={route} />
    },
  }
  it('displays value', async () => {
    render(<FileReference value={testValue} />, renderOptions)
    const text = screen.getByText(testValue)
    expect(text.closest('a')).toHaveAttribute('href', testValue)
  })
  it('displays value editable and edit false', () => {
    render(
      <FileReference value={testValue} editable edit={false} />,
      renderOptions,
    )
    const text = screen.getByText(testValue)
    expect(text.closest('a')).toHaveAttribute('href', testValue)
  })
  it('allows to edit', async () => {
    const handleChange = vi.fn()
    const handleError = vi.fn()
    render(
      <FileReference
        editable
        value={testValue}
        onChange={handleChange}
        onError={handleError}
      />,
      renderOptions,
    )
    const input = screen.getByDisplayValue(testValue) as HTMLInputElement
    await userEvent.type(input, '{backspace}{backspace}{backspace}png{enter}')
    expect(handleChange).toHaveBeenCalledWith('./testFile.png')

    await userEvent.type(
      input,
      '{backspace}'.repeat(testValue.length) + '{enter}',
    )
    expect(handleChange).toHaveBeenCalledWith(undefined)

    expect(handleError).not.toHaveBeenCalled()
  })
  it('allows to open the file', async () => {
    const open = vi.spyOn(window.history, 'pushState')
    open.mockImplementation(() => null)
    render(<FileReference value={testValue} editable />, renderOptions)
    await userEvent.click(screen.getByRole('button', {name: 'Open'}))
    expect(open).toHaveBeenCalledWith(null, '', '/testFile.txt')
  })
  it('allows to select a file', async () => {
    const handleChange = vi.fn()
    const handleError = vi.fn()
    render(
      <FileReference
        editable
        value={testValue}
        onChange={handleChange}
        onError={handleError}
      />,
      renderOptions,
    )
    await userEvent.click(screen.getByRole('button', {name: 'Select file'}))
    expect(handleChange).toHaveBeenCalledWith('./testFile.png')
    expect(handleError).not.toHaveBeenCalled()
  })
})
