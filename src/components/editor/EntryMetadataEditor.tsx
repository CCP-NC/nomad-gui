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
            props: {
              sx: {
                flexWrap: 'wrap',
                alignItems: 'center',
              },
            },
            children: [
              {
                type: 'quantity',
                props: {
                  editable: true,
                },
                grow: true,
                property: 'entry_name',
              },
              {
                type: 'custom',
                component: 'ProcessStatus',
              },
              {
                xs: 5,
                type: 'quantity',
                formatComponent: 'Id',
                copyToClipboard: true,
                property: 'entry_id',
              },
            ],
          },
        ],
        children: [
          {
            type: 'container',
            variant: 'flex',
            xs: 12,
            children: [
              {
                type: 'quantity',
                grow: true,
                property: 'mainfile_path',
              },
              {
                type: 'quantity',
                label: 'created at',
                property: 'entry_create_time',
                formatComponent: 'DateTime',
              },
              {
                type: 'quantity',
                label: 'last change',
                property: 'complete_time',
                formatComponent: 'DateTime',
              },
            ],
          },
          {
            xs: 6,
            type: 'quantity',
            label: 'references',
            property: 'metadata.references',
            props: {
              editable: true,
            },
            formatComponent: 'Text',
            layoutComponent: 'List',
          },
          {
            xs: 6,
            type: 'custom',
            property: 'metadata.datasets',
            component: 'EntryDatasets',
          },
        ],
      } as LayoutItem),
    [],
  )

  return <SectionEditor data={data} layout={layout} loading={false} />
}
