import {render, screen} from '@testing-library/react'

import {Layout} from './Layout'
import {layoutPropsContext} from './useLayoutProps'

describe('CardItem', () => {
  it('renders a layout with CardItem', () => {
    render(
      <Layout
        layout={{
          type: 'card',
          title: 'test_title',
          children: [{type: 'text', content: 'text_content'}],
        }}
      />,
    )
    expect(screen.getByText('test_title')).toBeInTheDocument()
    expect(screen.getByText('text_content')).toBeInTheDocument()
  })
  it('renders a the remove button', () => {
    render(
      <layoutPropsContext.Provider value={{action: 'action'}}>
        <Layout
          layout={{
            type: 'card',
            children: [{type: 'text', content: 'test_content'}],
          }}
        />
      </layoutPropsContext.Provider>,
    )
    expect(screen.getByText('action')).toBeInTheDocument()
    expect(screen.getByText('test_content')).toBeInTheDocument()
  })
})
