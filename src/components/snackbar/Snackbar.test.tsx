import {Button} from '@mui/material'
import {fireEvent, render, screen, waitFor} from '@testing-library/react'

import SnackBar from './Snackbar'
import SnackbarProvider from './SnackbarProvider'
import {useSnackbar} from './useSnackbar'

const snacks = [
  {
    alertMessage: 'Info snack',
    buttonTestId: 'show-info-snackbar-button',
    variant: 'info',
  },
  {
    alertMessage: 'Error snack',
    buttonTestId: 'show-error-snackbar-button',
    variant: 'error',
  },
  {
    alertMessage: 'Success snack',
    buttonTestId: 'show-success-snackbar-button',
    variant: 'success',
  },
  {
    alertMessage: 'Warning snack',
    buttonTestId: 'show-warning-snackbar-button',
    variant: 'warning',
  },
] as const

const TestComponent = () => {
  const {showSnackbar} = useSnackbar()
  return (
    <div>
      {snacks.map(({alertMessage, buttonTestId, variant}) => (
        <Button
          key={variant}
          onClick={() =>
            showSnackbar(alertMessage, {
              duration: 0,
              variant: variant,
            })
          }
          data-testid={buttonTestId}
        >
          Show {variant.charAt(0).toUpperCase() + variant.slice(1)} Snackbar
        </Button>
      ))}
      <SnackBar />
    </div>
  )
}

describe('Snackbar', () => {
  it('should show snackbars with correct messages and variants', async () => {
    const {getByTestId, findByText} = render(
      <SnackbarProvider>
        <TestComponent />
      </SnackbarProvider>,
    )

    for (const {alertMessage, buttonTestId} of snacks) {
      fireEvent.click(getByTestId(buttonTestId))

      // Assert that the snackbar with the correct message appears
      const alert = await findByText(alertMessage)
      expect(alert).toBeInTheDocument()
    }
  })

  it('should display multiple snackbars simultaneously', async () => {
    render(
      <SnackbarProvider>
        <TestComponent />
      </SnackbarProvider>,
    )

    // Click all buttons to show all snackbars
    for (const {buttonTestId} of snacks) {
      fireEvent.click(screen.getByTestId(buttonTestId))
    }

    // All snackbars should be visible
    for (const {alertMessage} of snacks) {
      expect(await screen.findByText(alertMessage)).toBeInTheDocument()
    }
  })

  it('should dismiss snackbar when close button is clicked', async () => {
    render(
      <SnackbarProvider>
        <TestComponent />
      </SnackbarProvider>,
    )

    fireEvent.click(screen.getByTestId('show-info-snackbar-button'))

    const alert = await screen.findByText('Info snack')
    expect(alert).toBeInTheDocument()

    // Click the close button
    const closeButton = screen.getByRole('button', {name: /close/i})
    fireEvent.click(closeButton)

    await waitFor(() => {
      expect(screen.queryByText('Info snack')).not.toBeInTheDocument()
    })
  })
})
