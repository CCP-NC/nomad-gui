import {ListItemText} from '@mui/material'
import Button, {ButtonProps} from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import * as React from 'react'

import ActionDialog from '../../components/actions/ActionDialog'
import {ArrowDropDownIcon} from '../../components/misc/icons'
import {ActionSchema, useActionSchemas} from '../../hooks/useActions'
import {JSONObject} from '../../utils/types'

type ProjectAction = {
  title: string
  description?: string
  action: ActionSchema
  input?: JSONObject
}

export default function ProjectActionsButton({
  projectId,
  ...buttonProps
}: {
  projectId?: string
} & ButtonProps) {
  const {data: schemas} = useActionSchemas()
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
  const [selectedProjectAction, setSelectedProjectAction] =
    React.useState<ProjectAction>()
  const open = Boolean(anchorEl)
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => setAnchorEl(null)
  const handleActionClose = () => setSelectedProjectAction(undefined)

  // Create a list of actions that are relevant for projects and which may have
  // some prefilled values.
  const projectActions = React.useMemo(() => {
    return schemas?.length
      ? (schemas
          .filter((schema) => schema.json_schema.properties?.upload_id)
          .map((schema) => ({
            title: schema.name,
            description: schema.description,
            action: schema,
            input: {
              upload_id: projectId,
            },
          })) as ProjectAction[])
      : []
  }, [schemas, projectId])

  return projectActions.length > 0 ? (
    <div>
      <Button
        id='demo-customized-button'
        aria-controls={open ? 'demo-customized-menu' : undefined}
        aria-haspopup='true'
        aria-expanded={open ? 'true' : undefined}
        variant='contained'
        disableElevation
        onClick={handleClick}
        endIcon={<ArrowDropDownIcon />}
        {...buttonProps}
      >
        Run action
      </Button>
      <Menu
        id='demo-customized-menu'
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
      >
        {projectActions.map((action) => (
          <MenuItem
            key={action.action.action_id}
            onClick={() => {
              setSelectedProjectAction(action)
              handleClose()
            }}
            disableRipple
          >
            <ListItemText
              primary={
                action.title || action.action.name || action.action.action_id
              }
              secondary={action.description || action.action.description}
            />
          </MenuItem>
        ))}
      </Menu>
      {selectedProjectAction && (
        <ActionDialog
          data-testid='action-modal'
          open={!!selectedProjectAction}
          onClose={handleActionClose}
          action={selectedProjectAction.action}
          formData={selectedProjectAction.input}
        />
      )}
    </div>
  ) : null
}
