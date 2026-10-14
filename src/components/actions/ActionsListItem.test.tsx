import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {type ActionSchema} from '../../hooks/useActions'
import {UserStorageProvider} from '../userStorage/UserStorageProvider'
import {MockAuthProvider} from '../userStorage/testUtils'
import ActionsListItem from './ActionsListItem'

const schema: ActionSchema = {
  action_id: 'test.action',
  name: 'Test Action',
  description: 'This is a test action description.',
  plugin_package: undefined,
  task_queue: undefined,
  json_schema: {type: 'object', properties: {}},
  uiSchema: {},
}

describe('ActionsListItem', () => {
  it('pins the action without selecting it', async () => {
    const user = userEvent.setup()
    const onPin = vi.fn()
    const onSelect = vi.fn()

    render(
      <MockAuthProvider>
        <UserStorageProvider>
          <ActionsListItem schema={schema} onPin={onPin} onSelect={onSelect} />
        </UserStorageProvider>
      </MockAuthProvider>,
    )

    await user.click(
      screen.getByRole('button', {name: 'Pin action Test Action'}),
    )

    expect(onPin).toHaveBeenCalledTimes(1)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('selects the action when the row is clicked', async () => {
    const user = userEvent.setup()
    const onPin = vi.fn()
    const onSelect = vi.fn()

    render(
      <MockAuthProvider>
        <UserStorageProvider>
          <ActionsListItem schema={schema} onPin={onPin} onSelect={onSelect} />
        </UserStorageProvider>
      </MockAuthProvider>,
    )

    await user.click(screen.getByText('Test Action'))

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onPin).not.toHaveBeenCalled()
  })

  it('reaches the row and the pin button separately with Tab', async () => {
    const user = userEvent.setup()
    const onPin = vi.fn()
    const onSelect = vi.fn()

    render(
      <MockAuthProvider>
        <UserStorageProvider>
          <ActionsListItem schema={schema} onPin={onPin} onSelect={onSelect} />
        </UserStorageProvider>
      </MockAuthProvider>,
    )

    await user.tab()
    expect(
      screen.getByRole('button', {name: 'Select action Test Action'}),
    ).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)

    await user.tab()
    expect(
      screen.getByRole('button', {name: 'Pin action Test Action'}),
    ).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onPin).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})
