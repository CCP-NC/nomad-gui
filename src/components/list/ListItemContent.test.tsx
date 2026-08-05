import {renderWithRouter, screen} from '../../utils/test.helper'
import ListItemContent from './ListItemContent'

it('navigates to the given path', async () => {
  await renderWithRouter(
    <ListItemContent path='/projects/p-1'>Item</ListItemContent>,
  )
  expect(screen.getByRole('link')).toHaveAttribute('href', '/projects/p-1')
})

/**
 * A link without a target resolves to the current location, which would make
 * the item announce itself as the current page.
 */
it('is not a link without a path', async () => {
  await renderWithRouter(<ListItemContent>Item</ListItemContent>)
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
  expect(screen.getByText('Item')).toBeInTheDocument()
})
