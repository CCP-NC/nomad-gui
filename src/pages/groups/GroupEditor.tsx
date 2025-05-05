import {Alert, Button, Collapse} from '@mui/material'
import {useCallback, useMemo, useState} from 'react'

import {Layout, LayoutItem} from '../../components/layout/Layout'
import {editableLayout} from '../../components/layout/useLayoutProps'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import useApi from '../../hooks/useApi'
import {GroupResponse, Members} from '../../models/graphResponseModels'
import {UserGroupEdit} from '../../models/userGroupEditRequestModels'
import {AddGroupMember} from './AddGroupMember'
import {DeleteGroup} from './DeleteGroup'
import {GroupMembersTable} from './GroupMembersTable'
import groupRoute from './groupRoute'

// routeData: GroupResponse with owner and members being full user objects
// stateData: Same as routeData, some fields are editable

export default function GroupEditor({editable = false}) {
  const {reload} = useRoute()
  const api = useApi()
  const routeData = useRouteData(groupRoute) as GroupResponse

  const [isEditMode, setIsEditMode] = useState(false)
  const [stateData, setStateData] = useState(routeData)
  const [isChanged, setIsChanged] = useState(false)
  const [error, setError] = useState('')

  const handleCancel = useCallback(() => {
    setError('')
    setStateData(routeData)
    setIsChanged(false)
    setIsEditMode(false)
    reload()
  }, [reload, routeData])

  const handleSave = useCallback(async () => {
    const editData: UserGroupEdit = {
      group_name: stateData.group_name,
      members:
        stateData.members?.map((member) => member.user_id as string) || [],
    }

    if (!api) {
      setError('API is not available')
      return
    }

    try {
      const response = await api.post(
        `groups/${stateData.group_id}/edit`,
        editData as Record<string, unknown>,
        undefined,
      )

      if (response) {
        setError('')
        setIsChanged(false)
        setIsEditMode(false)
        reload()
      }
    } catch {
      setError('An error occurred while saving the group.')
    }
  }, [api, reload, stateData])

  const handleChange = useCallback((field: string, value: unknown) => {
    setStateData((prev) => ({...prev, [field]: value}))
    setIsChanged(true)
  }, [])

  const getButtons = useCallback(() => {
    if (!isEditMode) {
      return [
        {
          type: 'element',
          element: (
            <Button
              onClick={() => {
                setIsEditMode(true)
              }}
              variant='contained'
            >
              Edit
            </Button>
          ),
        },
      ]
    }

    return [
      {
        type: 'element',
        element: (
          <Button onClick={handleCancel} variant='contained'>
            Cancel
          </Button>
        ),
      },
      {
        type: 'element',
        element: (
          <Button
            onClick={handleSave}
            variant='contained'
            disabled={!isChanged}
          >
            Save
          </Button>
        ),
      },
    ]
  }, [isEditMode, setIsEditMode, handleCancel, handleSave, isChanged])

  const getEditRow = useCallback(() => {
    if (!editable) {
      return []
    }

    return [
      {
        type: 'container',
        variant: 'flex',
        justifyContent: 'flex-end',
        children: getButtons(),
      },
    ]
  }, [editable, getButtons])

  const layout = useMemo(
    () =>
      ({
        type: 'container',
        children: [
          ...getEditRow(),
          {
            type: 'element',
            severity: 'error',
            element: error && (
              <Alert
                severity='error'
                onClose={() => {
                  setError('')
                }}
              >
                {error}
              </Alert>
            ),
            message: error,
            onClose: () => {
              setError('')
            },
          },
          {
            type: 'card',
            variant: 'highlighted',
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
                    grow: true,
                    type: 'value',
                    label: 'group name',
                    editable: isEditMode,
                    onChange: (value: string) => {
                      handleChange('group_name', value)
                    },
                    value: stateData.group_name,
                  },
                  {
                    grow: true,
                    xs: 5,
                    type: 'value',
                    label: 'owner',
                    editable: false,
                    value: stateData?.owner?.name,
                  },
                  {
                    grow: true,
                    xs: 5,
                    type: 'value',
                    label: 'members',
                    editable: false,
                    value: stateData?.members?.length || '0',
                  },
                  {
                    xs: 5,
                    type: 'value',
                    component: {
                      Id: {
                        abbreviated: true,
                        labelActions: 'CopyToClipboard',
                      },
                    },
                    label: 'group id',
                    editable: false,
                    value: stateData.group_id,
                  },
                ],
              },
            ],
          },
          {
            type: 'element',
            element: (
              <Collapse in={isEditMode} timeout='auto'>
                <AddGroupMember
                  membersData={stateData.members ?? []}
                  setMembersData={(members: Members) => {
                    handleChange('members', members)
                  }}
                  editable={isEditMode}
                />
              </Collapse>
            ),
          },
          {
            grow: true,
            type: 'element',
            element: (
              <GroupMembersTable
                groupData={stateData}
                setMembersData={(members: Members) => {
                  handleChange('members', members)
                }}
                editable={isEditMode}
              />
            ),
          },
          ...(isEditMode
            ? [
                {
                  type: 'container',
                  variant: 'flex',
                  justifyContent: 'flex-end',
                  children: [
                    {
                      type: 'element',
                      element: <DeleteGroup groupData={stateData} />,
                    },
                  ],
                },
              ]
            : []),
        ],
      }) as LayoutItem,
    [handleChange, stateData, isEditMode, getEditRow, error],
  )

  return (
    <>
      <Layout layout={editableLayout(layout, editable)} />
    </>
  )
}
