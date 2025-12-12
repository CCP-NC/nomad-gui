import {render, screen} from '@testing-library/react'
import {RecoilRoot} from 'recoil'
import {describe, expect, test, vi} from 'vitest'

import {Filter} from '../../legacy/components/search/Filter'
import {SearchContext} from '../../legacy/components/search/SearchContext'
import {DType} from '../../legacy/utils'
import UnitProvider from '../units/UnitProvider'
import {SearchResults} from './SearchResults'

vi.mock('../routing/useRoute', () => ({
  default: () => ({
    navigate: vi.fn(),
  }),
}))

vi.mock(
  '../../legacy/components/search/SearchContext',
  async (importOriginal) => {
    const actual = await importOriginal()
    return {
      ...(actual as object),
      useSearchContext: () => ({
        ...(actual as {useSearchContext: () => object}).useSearchContext(),
        useResults: vi.fn(() => ({
          data: [
            {
              my_boolean: true,
              my_float: 1.2345678,
              my_float_array: [1.2345, 2.3456],
              repeated_section: [{my_float: 1.2345}, {my_float: 2.3456}],
              repeated_section_outer: [
                {
                  repeated_section_inner: [
                    {my_float: 1.2345},
                    {my_float: 2.3456},
                  ],
                },
                {
                  repeated_section_inner: [{my_float: 3.456}],
                },
              ],
              data: {
                my_float: 1.2345678,
              },
            },
          ],
          pagination: {total: 1},
          setPagination: () => {},
        })),
      }),
    }
  },
)

const initialSearchQuantities = {
  my_float: new Filter(
    undefined,
    {
      quantity: 'my_float',
      dtype: DType.Float,
    },
    undefined,
  ),
  my_boolean: new Filter(
    undefined,
    {
      quantity: 'my_boolean',
      dtype: DType.Boolean,
    },
    undefined,
  ),
  my_float_array: new Filter(
    undefined,
    {
      quantity: 'my_float_array',
      dtype: DType.Float,
      shape: '*',
    },
    undefined,
  ),
  'repeated_section.my_float': new Filter(
    undefined,
    {
      quantity: 'repeated_section.my_float',
      dtype: DType.Float,
    },
    undefined,
  ),
  'repeated_section_outer.repeated_section_inner.my_float': new Filter(
    undefined,
    {
      quantity: 'repeated_section_outer.repeated_section_inner.my_float',
      dtype: DType.Float,
    },
    undefined,
  ),
  'data.my_float#my_plugin.schema_packages.my_schema.MySchema.my_float':
    new Filter(
      undefined,
      {
        quantity:
          'data.my_float#my_plugin.schema_packages.my_schema.MySchema.my_float',
        dtype: DType.Float,
      },
      undefined,
    ),
}

interface ColumnConfig {
  search_quantity: string
  selected: boolean
  title?: string
  format?: {decimals: number}
}

describe('test search columns', () => {
  test.each([
    [
      'boolean scalar',
      {search_quantity: 'my_boolean', selected: true} as ColumnConfig,
      'My boolean',
      'True',
      true,
    ],
    [
      'float scalar',
      {
        search_quantity: 'my_float',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float',
      '1.23',
      true,
    ],
    [
      'float from repeating section',
      {
        search_quantity: 'repeated_section[*].my_float',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float',
      '1.23, 2.35',
      false,
    ],
    [
      'float from nested repeating section',
      {
        search_quantity:
          'repeated_section_outer[*].repeated_section_inner[*].my_float',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float',
      '1.23, 2.35, 3.46',
      false,
    ],
    [
      'float from array',
      {
        search_quantity: 'my_float_array',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float array',
      '1.23, 2.35',
      false,
    ],
    [
      'custom title',
      {
        search_quantity: 'my_float',
        title: 'Custom',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'Custom',
      '1.23',
      true,
    ],
    [
      'custom quantity',
      {
        search_quantity:
          'data.my_float#my_plugin.schema_packages.my_schema.MySchema.my_float',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float',
      '1.23',
      true,
    ],
  ])(
    '%s',
    async (
      name: string,
      column: ColumnConfig,
      expected_title: string,
      expected_value: string,
      sortable: boolean,
    ) => {
      render(
        <RecoilRoot>
          <UnitProvider>
            {/* @ts-expect-error imported from legacy js without type declaration */}
            <SearchContext
              resource='entries'
              id='entries'
              initialSearchQuantities={initialSearchQuantities}
              initialColumns={[column]}
            >
              <SearchResults />
            </SearchContext>
          </UnitProvider>
        </RecoilRoot>,
      )

      screen.getByText(expected_title)
      screen.getByText(expected_value)

      const pattern = new RegExp(`Sort by ${expected_title} descending`, 'i')
      const sortButton = screen.queryByRole('button', {
        name: pattern,
      })

      if (sortable) {
        expect(sortButton).not.toBeNull()
      } else {
        expect(sortButton).toBeNull()
      }
    },
  )
})
