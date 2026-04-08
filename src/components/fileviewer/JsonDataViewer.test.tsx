import {fireEvent, render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import JsonDataViewer from './JsonDataViewer'
import {createMatchMedia} from '../../utils/test.helper'

describe('JsonDataViewer', () => {
  beforeEach(() => {
    window.matchMedia = vi.fn(createMatchMedia(500))
  })

  const mockData = {
    test_id: '123',
    simple_value: 'hello',
    nested_object: {
      key: 'value',
    },
    list_of_tags: ['tag1', 'tag2'],
    published: true,
  }

  it('renders title and summary', () => {
    render(<JsonDataViewer data={mockData} title="Test Viewer" />)
    expect(screen.getByText('Test Viewer')).toBeInTheDocument()
    // 3 fields (test_id, simple_value, published) and 2 sections (nested_object, list_of_tags)
    expect(screen.getByText(/3 fields, 2 sections/i)).toBeInTheDocument()
  })

  it('transforms keys to labels correctly', () => {
    render(<JsonDataViewer data={mockData} />)
    // test_id -> test id
    expect(screen.getByText('test id')).toBeInTheDocument()
    // simple_value -> simple value
    expect(screen.getByText('simple value')).toBeInTheDocument()
  })

  it('renders scalar values', () => {
    render(<JsonDataViewer data={mockData} />)
    expect(screen.getByText('123')).toBeInTheDocument()
    expect(screen.getByText('hello')).toBeInTheDocument()
    expect(screen.getByText('true')).toBeInTheDocument()
  })

  it('toggles raw JSON view', () => {
    render(<JsonDataViewer data={mockData} />)

    // Initially in field view, should see label
    expect(screen.getByText('test id')).toBeInTheDocument()

    // Find and click the raw view button (CodeIcon)
    const toggleButton = screen.getByRole('button', {name: /raw json/i})
    fireEvent.click(toggleButton)

    // In raw view, JsonViewer exposes key-pair test ids per key.
    expect(screen.getByTestId('data-key-pairtest_id')).toBeInTheDocument()

    // Toggle back
    const fieldViewButton = screen.getByRole('button', {name: /field view/i})
    fireEvent.click(fieldViewButton)
    expect(screen.getByText('test id')).toBeInTheDocument()
  })

  it('displays "No data" for empty or invalid data', () => {
    // @ts-expect-error: testing invalid input
    render(<JsonDataViewer data={null} />)
    expect(screen.getByText('No data')).toBeInTheDocument()

    // @ts-expect-error: testing invalid input
    render(<JsonDataViewer data={[]} />)
    expect(screen.getAllByText('No data')).toHaveLength(2)
  })

  it('renders tag list preview', () => {
    render(<JsonDataViewer data={mockData} />)
    expect(screen.getByText('2 fields')).toBeInTheDocument()
  })

  it('renders object preview', () => {
    render(<JsonDataViewer data={mockData} />)
    expect(screen.getByText('1 field')).toBeInTheDocument()
  })

  it('renders empty arrays as 0 fields', () => {
    render(<JsonDataViewer data={{empty_values: []}} />)
    expect(screen.getByText('0 fields')).toBeInTheDocument()
  })

  it('shows collapsed field count but full values when table is expanded', () => {
    render(
      <JsonDataViewer
        data={{
          structures: [
            {
              lattice_vectors: [
                [0, 2.7, 2.7],
                [2.7, 0, 2.7],
                [2.7, 2.7, 0],
              ],
              dimension: 3,
            },
          ],
        }}
      />,
    )

    // collapsed summary for table
    expect(screen.getByText('1 record')).toBeInTheDocument()

    // expand the table row and show full value in cell
    fireEvent.click(screen.getByText('structures'))
    expect(
      screen.getByText('[[0,2.7,2.7],[2.7,0,2.7],[2.7,2.7,0]]'),
    ).toBeInTheDocument()
  })
})
