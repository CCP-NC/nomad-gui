import {useMemo} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import uploadRoute from '../../pages/upload/uploadRoute'
import {LayoutItem} from '../layout/Layout'
import useRouteData from '../routing/useRouteData'
import SectionEditor from './SectionEditor'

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
  const data = useRouteData(uploadRoute) as MSectionResponse
  const layout = useMemo(
    () =>
      ({
        type: 'card',
        sx: {
          backgroundColor: 'background.focus',
          border: 'none',
          height: 'initial',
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
                grow: true,
                type: 'quantity',
                label: 'project name',
                property: 'upload_name',
                editable: editable,
                component: {
                  Text: {
                    variant: main ? 'h1' : 'standard',
                  },
                },
              },
              {
                type: 'custom',
                component: 'Visibility',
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
                  Id: {abbreviated: true},
                  CopyToClipboard: {},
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
                type: 'custom',
                component: 'UploadAuthors',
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
    [editable, expandedByDefault, main],
  )

  return <SectionEditor data={data} layout={layout} loading={false} />
}
