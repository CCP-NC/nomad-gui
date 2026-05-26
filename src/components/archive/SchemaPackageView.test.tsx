import {render, screen} from '@testing-library/react'

import SchemaPackageView from './SchemaPackageView'
import {isSchemaPackageValue} from './SchemaPackageView.utils'

describe('SchemaPackageView', () => {
  it('renders section definitions from a schema package archive', () => {
    render(
      <SchemaPackageView
        value={{
          name: 'Example schema',
          section_definitions: [
            {
              name: 'Sample',
              quantities: [
                {
                  name: 'label',
                  type: {type_kind: 'python', type_data: 'str'},
                  shape: [],
                },
              ],
              sub_sections: [],
              base_sections: [],
            },
          ],
        }}
      />,
    )

    expect(screen.getByText('Example schema')).toBeInTheDocument()
    expect(screen.getByText('1 section definition')).toBeInTheDocument()
    expect(screen.getByText('Sample')).toBeInTheDocument()
    expect(screen.getByText('1 quantity')).toBeInTheDocument()
  })

  it('detects package-like values', () => {
    expect(isSchemaPackageValue({section_definitions: []})).toBe(true)
    expect(isSchemaPackageValue({data: {}})).toBe(false)
  })
})
