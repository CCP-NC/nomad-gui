import {ThemeProvider, createTheme} from '@mui/material/styles'
import {ThemeProvider as LegacyThemeProvider} from '@mui/styles'
import {fireEvent, render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import InputPeriodicTable from './InputPeriodicTable'

const {setFilter} = vi.hoisted(() => ({setFilter: vi.fn()}))

vi.mock('react-resize-detector', () => ({
  useResizeDetector: () => ({width: 600, height: 300, ref: {current: null}}),
}))

vi.mock('../SearchContext', () => ({
  useSearchContext: () => ({
    useSearchQuantityDefinition: () => ({
      searchQuantityDefinition: {label: 'Elements'},
    }),
    useAgg: () => ({
      data: [
        {value: 'Na', count: 2},
        {value: 'Bi', count: 1},
      ],
    }),
    useFilterState: () => [new Set(['Na']), setFilter],
    useIsStatisticsEnabled: () => false,
  }),
}))

describe('InputPeriodicTable', () => {
  beforeEach(() => setFilter.mockClear())

  it('updates multiple selections without mutating the previous filter', () => {
    const theme = createTheme({palette: {FilledInput: {bg: '#eee'}}})
    render(
      <ThemeProvider theme={theme}>
        <LegacyThemeProvider theme={theme}>
          <InputPeriodicTable
            searchQuantity='test'
            visible
            showHeader={false}
            height='300px'
          />
        </LegacyThemeProvider>
      </ThemeProvider>,
    )

    fireEvent.click(screen.getByTestId('Bismuth'))

    const oldFilter = new Set(['Na'])
    expect(setFilter.mock.calls[0][0](oldFilter)).toEqual(
      new Set(['Na', 'Bi']),
    )
    expect(oldFilter).toEqual(new Set(['Na']))
  })
})
