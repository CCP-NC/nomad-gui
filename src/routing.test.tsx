import {act, render, screen} from '@testing-library/react'
import {MemoryRouter} from 'react-router-dom'
import {useRoute, Entities} from './routing'

async function renderRoute(entity: keyof Entities, route: string) {
  function TestComponent() {
    const route = useRoute()
    const {uploadId, entryId} = route
    if (!route[entity]) {
      return null
    }
    return (
      <div data-testid='testComponent'>
        <div data-testid='uploadId'>{uploadId}</div>
        <div data-testid='entryId'>{entryId}</div>
      </div>
    )
  }

  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () =>
    render(
      <MemoryRouter initialEntries={[route]}>
        <TestComponent />
      </MemoryRouter>,
    ),
  )
}

test('renders route with upload', async () => {
  await renderRoute('upload', '/uploads/p1')
  expect(screen.getByTestId('uploadId').textContent).toBe('p1')
})

test('renders route with entry', async () => {
  await renderRoute('entry', '/uploads/p1/entries/e1')
  expect(screen.getByTestId('uploadId').textContent).toBe('p1')
  expect(screen.getByTestId('entryId').textContent).toBe('e1')
})

test('does not render route with no match', async () => {
  await renderRoute('entry', '/uploads/p1/entries')
  expect(screen.queryByTestId('testComponent')).not.toBeInTheDocument()
})
