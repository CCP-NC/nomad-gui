import {useMemo} from 'react'

import {MSectionResponse, UploadResponse} from '../../models/responseModels'
import uploadRoute from '../../pages/upload/uploadRoute'
import {assert} from '../../utils/utils'
import ProcessStatus from '../ProcessStatus'
import Visibility from '../Visibility'
import {LayoutItem} from '../layout/Layout'
import useRouteData from '../routing/useRouteData'
import List from '../values/containers/List'
import Text from '../values/primitives/Text'
import SectionEditor from './SectionEditor'

function AuthorList({data}: {data: UploadResponse}) {
  assert(data.main_author !== undefined, 'upload main_author is required')
  assert(data.coauthors !== undefined, 'upload coauthors are required')
  const authors = [data.main_author, ...data.coauthors]
  // TODO: It might be better to use a special comma separated list layout
  // instead of a custom component. Especially, if this should be editable
  // as some point.
  return (
    <List
      variant='inline'
      label='authors'
      value={authors.map((author) => author.name)}
      renderValue={() => <Text />}
    />
  )
}

export type UploadMetadataEditorProps = {
  expandedByDefault?: boolean
  editable?: boolean
  /**
   * If true, the editor will be displayed as the main metadata editor
   * for the page and it will be differently styled and not collapsed
   * by default.
   */
  main?: boolean
}

export default function UploadMetadataEditor({
  expandedByDefault = false,
  editable = false,
  main = false,
}: UploadMetadataEditorProps) {
  expandedByDefault = main ? true : expandedByDefault
  const data = useRouteData(uploadRoute) as UploadResponse
  const layout = useMemo(
    () =>
      ({
        type: 'card',
        variant: 'highlighted',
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
                grow: true,
                type: 'quantity',
                label: 'project name',
                property: 'upload_name',
                editable: editable,
                component: {
                  Text: {
                    variant: main ? 'h1' : 'standard',
                    labelActions: (
                      <>
                        <ProcessStatus key='status' entity={data} />
                        <Visibility key='visibility' upload={data} />
                      </>
                    ),
                  },
                },
              },
              {
                xs: 5,
                type: 'quantity',
                component: {
                  Id: {
                    abbreviated: true,
                    labelActions: 'CopyToClipboard',
                  },
                },
                label: 'project id',
                property: 'upload_id',
              },
            ],
          },
        ],
        children: [
          {
            xs: 12,
            type: 'container',
            variant: 'flex',
            children: [
              {
                grow: true,
                type: 'element',
                element: <AuthorList data={data} />,
              },
              {
                type: 'quantity',
                label: 'created at',
                property: 'upload_create_time',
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
        ],
      } as LayoutItem),
    [editable, expandedByDefault, main, data],
  )

  return (
    <SectionEditor
      data={data as MSectionResponse}
      layout={layout}
      loading={false}
    />
  )
}
