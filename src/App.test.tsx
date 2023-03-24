import {act, fireEvent, render, screen} from '@testing-library/react'
import App, {BreadCrumbs} from './App'
import {MemoryRouter, Route, Routes, useLocation} from 'react-router-dom'

test('renders hello world', async () => {
  function TestLocation() {
    const location = useLocation()
    return <div data-testid='location'>{location.pathname}</div>
  }

  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () =>
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path='/*' element={<App />} />
        </Routes>
        <TestLocation />
      </MemoryRouter>,
    ),
  )

  const welcomeText = screen.getByText(/Welcome to NOMAD/i)
  expect(welcomeText).toBeInTheDocument()
  const uploadsLink = screen.getByText(/uploads/i)
  expect(uploadsLink).toBeInTheDocument()

  fireEvent.click(uploadsLink)
  const uploadLink = screen.getByText(/p0/i)
  expect(uploadLink).toBeInTheDocument()
  expect(screen.getByTestId('location').textContent).toBe('/uploads')

  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () => fireEvent.click(uploadLink))
  expect(screen.getByText('Upload for p0')).toBeInTheDocument()
})

test('renders all components', async () => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () =>
    render(
      <MemoryRouter initialEntries={['/uploads/p1/entries/e1']}>
        <Routes>
          <Route path='/*' element={<App />} />
        </Routes>
      </MemoryRouter>,
    ),
  )
  expect(screen.getByText('Upload for p1')).toBeInTheDocument()
  expect(screen.getByText('Entry for e1')).toBeInTheDocument()
})

test('breadcrumbs renders', () => {
  render(
    <MemoryRouter initialEntries={['/uploads/p1/entries/e1']}>
      <BreadCrumbs />
    </MemoryRouter>,
  )

  expect(screen.getByText('uploads')).toBeInTheDocument()
  expect(screen.getByText('p1')).toBeInTheDocument()
  expect(screen.getByText('entries')).toBeInTheDocument()
  expect(screen.getByText('e1')).toBeInTheDocument()
})
