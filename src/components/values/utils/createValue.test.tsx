import {act, fireEvent, render, screen} from '@testing-library/react'

import {TestContainer} from '../containers/testComponents.helper'
import createValue, {ActionKey, Actions} from './createValue'

describe('createValue', () => {
  it('renders from primitive key', () => {
    const element = createValue({
      component: 'Text',
      value: 'Text',
    })
    render(element)
    expect(screen.getByText('Text')).toBeInTheDocument()
  })
  it('renders from primitive dynamic component', () => {
    const element = createValue({
      component: {
        Text: {
          actions: 'CopyToClipboard',
        },
      },
      value: 'Text',
      editable: true,
    })
    render(element)
    expect(screen.getByDisplayValue('Text')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
  it('renders from container key', () => {
    const element = createValue({
      component: 'List',
      value: ['a', 'b'],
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
      value: [1, 101102],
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
      value: [1, 101102],
    })
    render(element)
    expect(screen.getByText('1E0')).toBeInTheDocument()
    expect(screen.getByText('1.011E5')).toBeInTheDocument()
  })
  it.each([
    ['with empty value', true],
    ['without empty value', false],
  ])('renders list %s', (description, provideEmptyValue) => {
    const element = createValue({
      component: {
        List: {
          valueComponent: 'Numeral',
          emptyValue: provideEmptyValue ? 0 : undefined,
        },
      },
      editable: true,
    })
    render(<TestContainer value={[1, 2]}>{element}</TestContainer>)
    expect(screen.getByDisplayValue('1')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2')).toBeInTheDocument()
    const addButton = screen.getByRole('button', {name: 'add item'})
    expect(addButton).toBeInTheDocument()
    act(() => fireEvent.click(addButton))
    if (provideEmptyValue) {
      expect(screen.getByDisplayValue('0')).toBeInTheDocument()
    }
  })
  it.each([
    ['from string', 'CopyToClipboard'],
    ['from list', ['CopyToClipboard']],
    ['from object', {CopyToClipboard: {}}],
  ])('renders actions %s', (description, actions) => {
    const element = createValue({
      component: {
        Text: {
          actions: actions as Actions | ActionKey | ActionKey[],
        },
      },
      value: 'value',
      editable: true,
    })
    render(element)
    expect(screen.getByDisplayValue('value')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
  it.each([
    ['from string', 'CopyToClipboard'],
    ['from list', ['CopyToClipboard']],
    ['from object', {CopyToClipboard: {}}],
  ])('renders label adornments %s', (description, actions) => {
    const element = createValue({
      component: {
        Value: {
          label: 'label',
          labelActions: actions as Actions | ActionKey | ActionKey[],
          valueComponent: 'Text',
        },
      },
      value: 'value',
      editable: true,
    })
    render(element)
    expect(screen.getByDisplayValue('value')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
})
