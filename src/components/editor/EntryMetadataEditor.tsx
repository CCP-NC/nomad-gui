import {useMemo} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import entryRoute from '../../pages/entry/entryRoute'
import {LayoutItem} from '../layout/Layout'
import useRouteData from '../routing/useRouteData'
import SectionEditor from './SectionEditor'

export type EntryMetadataEditorProps = {
  expandedByDefault?: boolean
  editable?: boolean
}

export default function EntryMetadataEditor({
  editable = false,
  expandedByDefault = false,
}: EntryMetadataEditorProps) {
  const data = useRouteData(entryRoute) as MSectionResponse
  const layout = useMemo(
    () =>
      ({
        type: 'card',
        sx: {
          backgroundColor: 'background.focus',
          border: 'none',
        },
        expandedByDefault: expandedByDefault,
        collapsedChildren: [
          {
            type: 'container',
            variant: 'flex',
            sx: {
              flexWrap: 'wrap',
              alignItems: 'center',
            },
            children: [
              {
                type: 'quantity',
                editable,
                grow: true,
                label: 'entry name',
                property: 'metadata.entry_name',
                component: {
                  Text: {
                    variant: 'h1',
                  },
                },
              },
              {
                type: 'custom',
                component: 'ProcessStatus',
              },
              {
                xs: 5,
                sx: {
                  maxWidth: 230,
                },
                type: 'quantity',
                component: {
                  Id: {
                    abbreviated: true,
                  },
                  CopyToClipboard: {},
                },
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
                component: {
                  Text: {},
                  CopyToClipboard: {},
                },
              },
              {
                type: 'quantity',
                label: 'created at',
                property: 'entry_create_time',
                component: {
                  Datetime: {
                    variant: 'datetime',
                  },
                },
              },
              {
                type: 'quantity',
                label: 'last change',
                property: 'complete_time',
                component: {
                  Datetime: {
                    variant: 'datetime',
                  },
                },
              },
            ],
          },
          {
            xs: 6,
            editable: true,
            type: 'quantity',
            label: 'references',
            property: 'metadata.references',
            component: {
              List: {
                value: {
                  Link: {},
                  CopyToClipboard: {},
                },
                emptyValue: '',
              },
            },
          },
          {
            xs: 6,
            type: 'custom',
            property: 'metadata.datasets',
            component: 'EntryDatasets',
          },
        ],
      } as LayoutItem),
    [editable, expandedByDefault],
  )

  return <SectionEditor data={data} layout={layout} loading={false} />
}
