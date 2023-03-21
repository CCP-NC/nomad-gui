import React from 'react'
import {act, fireEvent, render, screen} from '@testing-library/react'
import App from './App'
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
  const location = screen.getByTestId('location')
  expect(location.textContent).toBe('/uploads')
})
