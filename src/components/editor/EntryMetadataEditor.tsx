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
        props: {
          sx: {
            backgroundColor: 'background.focus',
            border: 'none',
          },
        },
        expandedByDefault: expandedByDefault,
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
                  editable,
                },
                grow: true,
                label: 'entry name',
                property: 'metadata.entry_name',
              },
              {
                type: 'custom',
                component: 'ProcessStatus',
              },
              {
                xs: 5,
                props: {
                  sx: {
                    maxWidth: 230,
                  },
                },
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
    [editable, expandedByDefault],
  )

  return <SectionEditor data={data} layout={layout} loading={false} />
}
