import React from 'react'

import {Route} from '../../hooks/useRoute'
import {components} from '../../utils/mdx/components'
import Page from './Page'

export function mdxPageRoute(path: string, mdx: React.ElementType) {
  return {
    path,
    component: () => <MdxPage mdx={mdx} />,
  } as Route
}

export default function MdxPage({mdx}: {mdx: React.ElementType}) {
  return <Page>{React.createElement(mdx, {components: components})}</Page>
}
