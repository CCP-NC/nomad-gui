import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {
  type SearchSyntaxKey,
  SearchSyntaxes,
  getIncludedSearchSyntaxKeys,
} from '../../legacy/components/search/SearchSyntaxes'
import SearchBarHelpContent, {
  type SearchSyntaxHelpItem,
} from './SearchBarHelpContent'

function itemsFor(
  keys: readonly SearchSyntaxKey[] = getIncludedSearchSyntaxKeys(),
): SearchSyntaxHelpItem[] {
  return keys.map((key) => {
    const {label, badge, readme, examples} = SearchSyntaxes[key]
    return {key, label, badge, readme, examples}
  })
}

describe('SearchBarHelpContent', () => {
  it('renders intro text and all syntaxes with badges and examples', () => {
    render(<SearchBarHelpContent items={itemsFor()} />)

    expect(
      screen.getByText(/The search bar is a fast way to start a query\./i),
    ).toBeInTheDocument()

    expect(screen.getByText('Value existence')).toBeInTheDocument()
    expect(screen.getByText('field = *')).toBeInTheDocument()
    expect(screen.getByText('authors.name = *')).toBeInTheDocument()

    expect(screen.getByText('Value equality')).toBeInTheDocument()
    expect(screen.getByText('field = value')).toBeInTheDocument()
    expect(screen.getByText('author.name = John Doe')).toBeInTheDocument()

    expect(screen.getByText('Range query (bounded)')).toBeInTheDocument()
    expect(screen.getByText('a ≤ field ≤ b')).toBeInTheDocument()
    expect(
      screen.getByText('0 <= results.material.n_elements <= 2'),
    ).toBeInTheDocument()

    expect(screen.getByText('Range query (half-bounded)')).toBeInTheDocument()
    expect(screen.getByText('field ≤ a')).toBeInTheDocument()
    expect(
      screen.getByText('results.material.n_elements > 2'),
    ).toBeInTheDocument()

    expect(screen.getByText('Free-text query')).toBeInTheDocument()
    expect(screen.getByText('keyword')).toBeInTheDocument()
    expect(screen.getByText('type anything there')).toBeInTheDocument()
  })

  it('renders only included syntaxes when filtered', () => {
    render(<SearchBarHelpContent items={itemsFor(['existence', 'equality'])} />)

    expect(screen.getByText('Value existence')).toBeInTheDocument()
    expect(screen.getByText('Value equality')).toBeInTheDocument()
    expect(screen.queryByText('Range query (bounded)')).not.toBeInTheDocument()
  })

  it('copies example to clipboard when copy button is clicked', async () => {
    const writeText = vi.fn().mockImplementation(() => Promise.resolve())
    Object.assign(window.navigator, {
      clipboard: {
        writeText,
      },
    })

    render(<SearchBarHelpContent items={itemsFor(['existence'])} />)

    const copyButton = screen.getByRole('button', {
      name: 'Copy authors.name = *',
    })
    await userEvent.click(copyButton)
    expect(writeText).toHaveBeenCalledWith('authors.name = *')
    expect(screen.getByText('Copied')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: 'Copy authors.name = *'}),
    ).toBeInTheDocument()
  })

  it('does not show Copied when clipboard write is rejected', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    Object.assign(window.navigator, {
      clipboard: {
        writeText,
      },
    })

    render(<SearchBarHelpContent items={itemsFor(['existence'])} />)

    await userEvent.click(
      screen.getByRole('button', {name: 'Copy authors.name = *'}),
    )
    expect(screen.queryByText('Copied')).not.toBeInTheDocument()
    expect(screen.getByText('Copy')).toBeInTheDocument()
  })
})
