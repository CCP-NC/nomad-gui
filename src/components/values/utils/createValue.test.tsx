import {render, screen} from '@testing-library/react'

import createValue from './createValue'

describe('createValue', () => {
  it('renders from primitive key', () => {
    const element = createValue({
      component: 'Text',
      props: {value: 'Text'},
    })
    render(element)
    expect(screen.getByText('Text')).toBeInTheDocument()
  })
  it('renders from primitive dynamic component', () => {
    const element = createValue({
      component: {
        Text: {editable: true},
        CopyToClipboard: {},
      },
      props: {value: 'Text'},
    })
    render(element)
    expect(screen.getByDisplayValue('Text')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
  it('renders from container key', () => {
    const element = createValue({
      component: 'List',
      props: {value: ['a', 'b']},
    })
    render(element)
    expect(screen.getByText('a')).toBeInTheDocument()
    expect(screen.getByText('b')).toBeInTheDocument()
  })
  it('renders from container dynamic component with value key', () => {
    const element = createValue({
      component: {
        List: {
          valueComponent: 'Numeral',
        },
      },
      props: {value: [1, 101102]},
    })
    render(element)
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('101,102')).toBeInTheDocument()
  })
  it('renders from container dynamic component with dynamic component value', () => {
    const element = createValue({
      component: {
        List: {
          valueComponent: {
            Numeral: {
              options: {
                notation: 'scientific',
              },
            },
          },
        },
      },
      props: {value: [1, 101102]},
    })
    render(element)
    expect(screen.getByText('1E0')).toBeInTheDocument()
    expect(screen.getByText('1.011E5')).toBeInTheDocument()
  })
  it('renders list with emptyValue', () => {
    const element = createValue({
      component: {
        List: {
          valueComponent: 'Numeral',
          emptyValue: 0,
        },
      },
      props: {value: [1, 2], editable: true},
    })
    render(element)
    expect(screen.getByDisplayValue('1')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2')).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'add item'})).toBeInTheDocument()
  })
})
