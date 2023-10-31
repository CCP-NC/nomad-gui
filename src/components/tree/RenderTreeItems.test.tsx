import React from 'react'
import {render} from '@testing-library/react'
import RenderTreeItems from './RenderTreeItems'

describe('RenderTreeItems', () => {
  it('renders a tree item with the correct label', () => {
    const item = {
      key1: 'value1',
      key2: 'value2',
    }
    const parentKeys = ['parentKey']
    const index = 'testIndex'

    const {getByText} = render(
      <RenderTreeItems item={item} index={index} parentKeys={parentKeys} />,
    )

    // Ensure that the label is rendered correctly
    expect(getByText('testIndex')).toBeInTheDocument()
  })

  it('renders child tree items for an object', () => {
    const item = {
      a: {},
      a2: {},
    }
    const parentKeys: Array<string> = []
    const index = ''

    const {getAllByRole} = render(
      <RenderTreeItems item={item} index={index} parentKeys={parentKeys} />,
    )

    // Ensure that child tree items are rendered for each key in the object
    expect(getAllByRole('treeitem')).toHaveLength(Object.keys(item).length)
  })
})
