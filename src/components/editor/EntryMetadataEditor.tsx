import {useMemo} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import entryRoute from '../../pages/entry/entryRoute'
import {LayoutItem} from '../layout/Layout'
import useRouteData from '../routing/useRouteData'
import SectionEditor from './SectionEditor'

export default function EntryMetadataEditor() {
  const data = useRouteData(entryRoute) as MSectionResponse
  const layout = useMemo(
    () =>
      ({
        type: 'card',
        expandedByDefault: true,
        collapsedChildren: [
          {
            type: 'container',
            variant: 'flex',
            children: [
              {
                type: 'quantity',
                grow: true,
                props: {
                  editable: true,
                },
                quantity: 'entry_name',
              },
              {
                xs: 5,
                type: 'quantity',
                format: 'id',
                copyToClipboard: true,
                quantity: 'entry_id',
              },
            ],
          },
        ],
        children: [
          {
            type: 'text',
            content: 'more entry metadata ...',
          },
        ],
      } as LayoutItem),
    [],
  )

  return <SectionEditor data={data} layout={layout} loading={false} />
}
