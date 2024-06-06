import {useMemo} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import uploadRoute from '../../pages/upload/uploadRoute'
import {LayoutItem} from '../layout/Layout'
import useRouteData from '../routing/useRouteData'
import SectionEditor from './SectionEditor'

export type UploadMetadataEditorProps = {
  expandedByDefault?: boolean
  editable?: boolean
}

export default function UploadMetadataEditor({
  expandedByDefault = false,
  editable = false,
}: UploadMetadataEditorProps) {
  const data = useRouteData(uploadRoute) as MSectionResponse
  const layout = useMemo(
    () =>
      ({
        type: 'card',
        props: {
          sx: {
            backgroundColor: 'background.focus',
            border: 'none',
            height: 'initial',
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
                grow: true,
                type: 'quantity',
                label: 'project name',
                property: 'upload_name',
                props: {
                  editable: editable,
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
                props: {
                  sx: {
                    maxWidth: 230,
                  },
                },
                type: 'quantity',
                formatComponent: 'Id',
                label: 'project id',
                copyToClipboard: true,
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
        ],
      } as LayoutItem),
    [editable, expandedByDefault],
  )

  return <SectionEditor data={data} layout={layout} loading={false} />
}
