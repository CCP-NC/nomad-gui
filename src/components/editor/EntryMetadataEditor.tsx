import {useMemo} from 'react'

import {EntryResponse, MSectionResponse} from '../../models/responseModels'
import entryRoute from '../../pages/entry/entryRoute'
import {assert} from '../../utils/utils'
import ProcessStatus from '../ProcessStatus'
import {LayoutItem} from '../layout/Layout'
import useRouteData from '../routing/useRouteData'
import List from '../values/containers/List'
import Text from '../values/primitives/Text'
import SectionEditor from './SectionEditor'

function DatasetList({data}: {data: EntryResponse}) {
  const value = data.metadata?.datasets as {dataset_name: string}[]
  assert(value !== undefined, 'datasets are required')
  // TODO: It might be better to implement this with a special primitive value
  // component instead of a custom component. Especially, if this should
  // editable at some point.
  const datasetNames = value.map((dataset) => dataset.dataset_name)
  return (
    <List
      fullWidth
      label='datasets'
      value={datasetNames}
      renderValue={() => <Text />}
    />
  )
}

export type EntryMetadataEditorProps = {
  expandedByDefault?: boolean
  editable?: boolean
}

export default function EntryMetadataEditor({
  editable = false,
  expandedByDefault = false,
}: EntryMetadataEditorProps) {
  const data = useRouteData(entryRoute) as EntryResponse
  const layout = useMemo(
    () =>
      ({
        type: 'card',
        variant: 'highlighted',
        expandedByDefault,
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
                    labelActions: [
                      <ProcessStatus key='status' entity={data} />,
                    ],
                  },
                },
              },
              {
                type: 'quantity',
                component: {
                  Id: {
                    abbreviated: true,
                    labelActions: {
                      CopyToClipboard: {},
                    },
                  },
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
            sx: {
              flexWrap: 'wrap',
              alignItems: 'center',
            },
            children: [
              {
                type: 'quantity',
                grow: true,
                property: 'mainfile_path',
                component: {
                  Text: {
                    actions: 'CopyToClipboard',
                  },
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
            md: 6,
            editable: true,
            type: 'quantity',
            label: 'references',
            property: 'metadata.references',
            component: {
              List: {
                valueComponent: {
                  Link: {
                    actions: 'CopyToClipboard',
                  },
                },
                emptyValue: '',
              },
            },
          },
          {
            md: 6,
            type: 'element',
            element: <DatasetList data={data} />,
          },
        ],
      } as LayoutItem),
    [editable, expandedByDefault, data],
  )

  return (
    <SectionEditor
      data={data as MSectionResponse}
      layout={layout}
      loading={false}
    />
  )
}
