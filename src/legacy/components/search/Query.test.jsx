/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {ThemeProvider, createTheme} from '@mui/material/styles'
import {ThemeProvider as LegacyThemeProvider} from '@mui/styles'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {Provider} from 'jotai'
import React from 'react'
import {describe, expect, it, vi} from 'vitest'

import {DType} from '../../utils'
import UnitProvider from '../../../components/units/UnitProvider'
import {Quantity} from '../units/Quantity'
import {Filter} from './Filter'
import QueryChips, {QueryChip} from './Query'
import {SearchContext, useSearchContext} from './SearchContext'

// The default app config mock (src/config.tsx) ships an empty units map, a
// storybook-only fallback for when no backend config is injected. A real
// deployment's config always defines a unit per dimension (including
// "dimensionless" - see UnitSystem docs in models/configModels.d.ts), so
// mock a representative one here rather than exercising unit conversion
// against an empty system. "length" is added alongside it so tests can
// exercise unit-aware serialization (e.g. Quantity-valued range filters)
// too, matching how a real deployment config defines one unit per dimension.
vi.mock('../../../config', () => ({
  default: {
    keycloak: {},
    services: {},
    ui: {
      unit_systems: {
        selected: 'Custom',
        items: [
          {
            id: 'Custom',
            label: 'Custom',
            units: {
              dimensionless: {definition: 'dimensionless'},
              length: {definition: 'angstrom'},
            },
          },
        ],
      },
    },
  },
}))

/** Reads and displays the shared editQuery signal, so tests can assert on it. */
function EditQueryProbe() {
  const {useEditQuery} = useSearchContext()
  const editQuery = useEditQuery()
  return <div data-testid='edit-query-probe'>{editQuery ?? ''}</div>
}

const quantity = 'my_float'
const theme = createTheme()

const defaultSearchQuantities = {
  [quantity]: new Filter(undefined, {quantity, dtype: DType.Float}, undefined),
}

function renderQueryChips(initialFilterValues, searchQuantities = defaultSearchQuantities) {
  const queryClient = new QueryClient()
  return render(
    <ThemeProvider theme={theme}>
      <LegacyThemeProvider theme={theme}>
        <QueryClientProvider client={queryClient}>
          <Provider>
            <UnitProvider>
              <SearchContext
                id='entries'
                initialSearchQuantities={searchQuantities}
                initialColumns={Object.keys(searchQuantities).map((search_quantity) => ({
                  search_quantity,
                  selected: true,
                }))}
                initialFilterValues={initialFilterValues}
              >
                <QueryChips />
                <EditQueryProbe />
              </SearchContext>
            </UnitProvider>
          </Provider>
        </QueryClientProvider>
      </LegacyThemeProvider>
    </ThemeProvider>,
  )
}

describe('QueryChips edit action', () => {
  it('removes the chip and sends its query text for editing', async () => {
    const user = userEvent.setup()
    renderQueryChips({[quantity]: 5})

    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByTestId('edit-query-probe')).toHaveTextContent('')

    await user.click(screen.getByText('5'))

    expect(screen.getByTestId('edit-query-probe')).toHaveTextContent(
      `${quantity} = 5`,
    )
    expect(screen.queryByText('5')).not.toBeInTheDocument()
  })
})

describe('QueryChips edit action - Set-valued (multiple) quantity', () => {
  // Mirrors a real multi-valued string quantity, e.g. results.material.elements:
  // dtype String defaults to multiple: true (see Filter.jsx), stored as a Set.
  const setQuantity = 'my_elements'
  const searchQuantities = {
    [setQuantity]: new Filter(
      undefined,
      {quantity: setQuantity, dtype: DType.String, queryMode: 'all'},
      undefined,
    ),
  }

  it('edits a single value out of a multi-valued Set without disturbing the others', async () => {
    const user = userEvent.setup()
    // initialFilterValues takes raw (pre-GUI-normalization) values - an
    // array here, matching the documented contract of parseQueries in
    // SearchContext.tsx ("Arrays are transformed into Sets"). The context
    // wraps this into the Set that createChips/Query.jsx actually renders
    // from.
    renderQueryChips({[setQuantity]: ['H', 'O']}, searchQuantities)

    expect(screen.getByText('H')).toBeInTheDocument()
    expect(screen.getByText('O')).toBeInTheDocument()

    // Set iteration order matches insertion order, so clicking the 'H' chip
    // edits that value.
    await user.click(screen.getByText('H'))

    expect(screen.getByTestId('edit-query-probe')).toHaveTextContent(
      `${setQuantity} = H`,
    )
    expect(screen.queryByText('H')).not.toBeInTheDocument()
    expect(screen.getByText('O')).toBeInTheDocument()
  })
})

describe('QueryChips edit action - range (comparison) quantity', () => {
  // Mirrors a real unit-aware numeric range quantity, e.g.
  // results.material.topology.cell.a, queried with independent gte/lte bounds.
  const rangeQuantity = 'my_range'
  const searchQuantities = {
    [rangeQuantity]: new Filter(
      undefined,
      {quantity: rangeQuantity, dtype: DType.Float, unit: 'angstrom'},
      undefined,
    ),
  }

  it('edits one bound of a two-sided range without disturbing the other bound', async () => {
    const user = userEvent.setup()
    renderQueryChips(
      {
        [rangeQuantity]: {
          gte: new Quantity(1, 'angstrom'),
          lte: new Quantity(5, 'angstrom'),
        },
      },
      searchQuantities,
    )

    // createRangeChip pushes gte before lte (Query.jsx), so clicking the
    // '>=' chip edits the gte bound.
    await user.click(screen.getByText('>= 1 Å'))

    // Unit-aware exact serialization: converts through the mocked "length"
    // unit system entry and appends the resulting unit label (Å for
    // angstrom), exercising the units-through-serializerExact path noted in
    // finding #2 of the branch review, but for the range branch rather than
    // the scalar branch that was actually fixed/tested there.
    expect(screen.getByTestId('edit-query-probe')).toHaveTextContent(
      `${rangeQuantity} >= 1 Å`,
    )
    // The gte chip is gone, but the lte bound must still be active/rendered.
    expect(screen.queryByText(/^>=/)).not.toBeInTheDocument()
    expect(screen.getByText('<= 5 Å')).toBeInTheDocument()
  })
})

describe('QueryChips edit action - string-valued (non-multiple) quantity', () => {
  // Mirrors a real scalar string quantity, e.g.
  // results.material.symmetry.crystal_system: dtype String but explicitly
  // multiple: false, so the value is a plain string, not wrapped in a Set.
  const stringQuantity = 'my_string'
  const searchQuantities = {
    [stringQuantity]: new Filter(
      undefined,
      {quantity: stringQuantity, dtype: DType.String, multiple: false},
      undefined,
    ),
  }

  it('reconstructs unquoted multi-word query text for editing', async () => {
    const user = userEvent.setup()
    const value = 'graphene sheet'
    renderQueryChips({[stringQuantity]: value}, searchQuantities)

    expect(screen.getByText(value)).toBeInTheDocument()

    await user.click(screen.getByText(value))

    // getSerializer's string branch is the identity function (utils.jsx) -
    // no quoting is added. The search-bar equality grammar (reString in
    // SearchSyntaxes.ts) permits internal whitespace and is documented to be
    // used unquoted (e.g. 'author.name = John Doe'), so this is expected to
    // round-trip correctly for ordinary values.
    expect(screen.getByTestId('edit-query-probe')).toHaveTextContent(
      `${stringQuantity} = ${value}`,
    )
  })

  it('reconstructs query text that a value containing "=" cannot be parsed back from', async () => {
    const user = userEvent.setup()
    // reString (SearchSyntaxes.ts) explicitly excludes '=', '<' and '>' from
    // the value token, so a string value containing one of these characters
    // reconstructs into text that reEquality can no longer match.
    const value = 'a=b'
    renderQueryChips({[stringQuantity]: value}, searchQuantities)

    await user.click(screen.getByText(value))

    const queryText = screen.getByTestId('edit-query-probe').textContent
    expect(queryText).toBe(`${stringQuantity} = ${value}`)
    // This assertion documents the parser-incompatible text this diff's
    // createOnEdit reconstructs. See test-report notes: SearchSyntaxes'
    // reEquality regex cannot match this text back to an equality query, so
    // submitting the edited text sent to the search bar would silently fall
    // through to a free_text query instead of re-targeting `my_string`.
    const reEquality = /^([^\s=<>](?:[^=<>]*[^\s=<>])?)\s*=\s*([^\s=<>](?:[^=<>]*[^\s=<>])?)$/
    expect(reEquality.test(queryText)).toBe(false)
  })
})

describe('QueryChips edit action - section (nested sub-field) quantity', () => {
  // Mirrors a real nested/repeatable section, e.g. results.material.topology,
  // whose value is an object mapping sub-quantity key -> value. `section` is
  // driven by `!isNil(def?.nested)` (Filter.jsx), so def.nested must be set.
  const sectionQuantity = 'my_section'
  const searchQuantities = {
    [sectionQuantity]: new Filter(
      {nested: true, name: sectionQuantity},
      {quantity: sectionQuantity},
      undefined,
    ),
    [`${sectionQuantity}.a`]: new Filter(
      undefined,
      {quantity: `${sectionQuantity}.a`, dtype: DType.String, multiple: false},
      undefined,
    ),
    [`${sectionQuantity}.b`]: new Filter(
      undefined,
      {quantity: `${sectionQuantity}.b`, dtype: DType.String, multiple: false},
      undefined,
    ),
  }

  it('edits a single sub-field of a section without disturbing sibling sub-fields', async () => {
    const user = userEvent.setup()
    renderQueryChips(
      {[sectionQuantity]: {a: 'foo', b: 'bar'}},
      searchQuantities,
    )

    expect(screen.getByText('foo')).toBeInTheDocument()
    expect(screen.getByText('bar')).toBeInTheDocument()

    await user.click(screen.getByText('foo'))

    expect(screen.getByTestId('edit-query-probe')).toHaveTextContent(
      `${sectionQuantity}.a = foo`,
    )
    expect(screen.queryByText('foo')).not.toBeInTheDocument()
    expect(screen.getByText('bar')).toBeInTheDocument()
  })
})

describe('QueryChip', () => {
  it('does not make a locked chip clickable for editing', async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()
    render(
      <QueryChip label='5' onDelete={() => {}} onEdit={onEdit} locked />,
    )
    await user.click(screen.getByText('5'))
    expect(onEdit).not.toHaveBeenCalled()
  })

  it('invokes onEdit when the chip is clicked and not locked', async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()
    render(<QueryChip label='5' onDelete={() => {}} onEdit={onEdit} />)
    await user.click(screen.getByText('5'))
    expect(onEdit).toHaveBeenCalledTimes(1)
  })
})

function AddDynamicFilterButton() {
  const {useSetFiltersData, useUpdateFilter} = useSearchContext()
  const setFiltersData = useSetFiltersData()
  const updateFilter = useUpdateFilter()
  const addFilter = () => {
    setFiltersData((old) => ({
      ...old,
      dynamic_filter: new Filter(
        undefined,
        {quantity: 'dynamic_filter', dtype: DType.Int},
        undefined,
      ),
    }))
    updateFilter(['dynamic_filter', 5])
  }
  return <button onClick={addFilter}>add dynamic filter</button>
}

function renderQueryWithDynamicFilter() {
  const queryClient = new QueryClient()
  return render(
    <ThemeProvider theme={theme}>
      <LegacyThemeProvider theme={theme}>
        <QueryClientProvider client={queryClient}>
          <Provider>
            <UnitProvider>
              <SearchContext id='entries' initialSearchQuantities={defaultSearchQuantities}>
                <QueryChips />
                <AddDynamicFilterButton />
              </SearchContext>
            </UnitProvider>
          </Provider>
        </QueryClientProvider>
      </LegacyThemeProvider>
    </ThemeProvider>,
  )
}

describe('Query - Clear query button', () => {
  it('clears a filter that was added after the button was first rendered', async () => {
    const user = userEvent.setup()
    renderQueryWithDynamicFilter()

    await user.click(screen.getByText('add dynamic filter'))
    // The query chip is rendered
    expect(await screen.findByText('5')).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: 'Clear query'}))
    expect(screen.queryByText('5')).not.toBeInTheDocument()
  })
})
