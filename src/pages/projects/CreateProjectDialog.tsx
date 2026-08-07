import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import {
  FormEvent,
  MouseEvent,
  SyntheticEvent,
  useCallback,
  useEffect,
  useState,
} from 'react'
import {useDropzone} from 'react-dropzone'

import {
  AddIcon,
  ClearIcon,
  FileIcon,
  GroupIcon,
  PersonIcon,
} from '../../components/misc/icons'
import {SearchGroup} from '../../components/projectSettings/SearchGroup'
import {SearchUser} from '../../components/projectSettings/SearchUser'
import DropZone from '../../components/upload/DropZone'
import {UserResponse} from '../../models/graphResponseModels'
import {RestUserGroup} from '../../models/groupTypes'
import {
  UploadMemberRole,
  uploadMemberRoleOptions,
} from '../../models/uploadTypes'

export type SelectedCollaborator = {role: UploadMemberRole; info: UserResponse}
export type SelectedGroup = {role: UploadMemberRole; info: RestUserGroup}
export type CreateProjectData = {
  projectName: string
  description: string
  files: File[]
  collaborators: SelectedCollaborator[]
  groups: SelectedGroup[]
}

type Props = {
  open: boolean
  isProcessing: boolean
  isPending: boolean
  onClose: () => void
  onSubmit: (data: CreateProjectData) => void
}

export default function CreateProjectDialog({
  open,
  isProcessing,
  isPending,
  onClose,
  onSubmit,
}: Props) {
  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [selectedCollaborators, setSelectedCollaborators] = useState<
    SelectedCollaborator[]
  >([])
  const [selectedGroups, setSelectedGroups] = useState<SelectedGroup[]>([])
  const [collaboratorType, setCollaboratorType] = useState<'users' | 'groups'>(
    'users',
  )
  const [collaboratorRole, setCollaboratorRole] =
    useState<UploadMemberRole>('coauthor')

  useEffect(() => {
    if (!open) return
    setProjectName('')
    setDescription('')
    setSelectedFiles([])
    setSelectedCollaborators([])
    setSelectedGroups([])
    setCollaboratorType('users')
    setCollaboratorRole('coauthor')
  }, [open])

  const handleDrop = useCallback(
    (files: File[]) =>
      setSelectedFiles((current) => {
        const combined = [...current, ...files]
        return combined.filter(
          (file, index) =>
            combined.findIndex(
              (candidate) =>
                candidate.name === file.name &&
                candidate.size === file.size &&
                candidate.lastModified === file.lastModified &&
                candidate.type === file.type,
            ) === index,
        )
      }),
    [],
  )
  const {
    getRootProps,
    getInputProps,
    isDragActive,
    open: openFilePicker,
  } = useDropzone({onDrop: handleDrop, noClick: true, noKeyboard: true})
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit({
      projectName,
      description,
      files: selectedFiles,
      collaborators: selectedCollaborators,
      groups: selectedGroups,
    })
  }
  const roles = Object.values(uploadMemberRoleOptions)

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      slotProps={{
        paper: {sx: {height: 800, maxHeight: 'none', overflow: 'hidden'}},
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{height: '100%', display: 'flex', flexDirection: 'column'}}
      >
        <DialogTitle>New Project</DialogTitle>
        <DialogContent sx={{flex: 1, minHeight: 0, overflow: 'hidden'}}>
          <DialogContentText>
            Add project name, attach files, and invite collaborators
          </DialogContentText>
          <TextField
            autoFocus
            required
            fullWidth
            margin='dense'
            label='Project name'
            value={projectName}
            placeholder='Enter project name'
            onChange={(event) => setProjectName(event.target.value)}
          />
          <TextField
            fullWidth
            multiline
            rows={3}
            margin='dense'
            label='Description'
            value={description}
            placeholder='Enter project description'
            onChange={(event) => setDescription(event.target.value)}
          />
          <DropZone
            rootProps={getRootProps()}
            inputProps={{...getInputProps(), 'aria-label': 'Project files'}}
            isDragActive={isDragActive}
            activeLabel='Drag and drop files here'
            sx={{
              mt: 1,
              p: 2,
              height: 180,
              boxSizing: 'border-box',
              border: '1px dashed',
              borderColor: 'divider',
              borderRadius: 1,
              backgroundColor: 'action.hover',
              overflow: 'hidden',
            }}
          >
            <Typography variant='subtitle1'>Attach files</Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <Typography
                variant='body2'
                color='text.secondary'
              >{`Drag and drop files here \u00B7 ${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''} selected`}</Typography>
              <Button
                type='button'
                startIcon={<AddIcon />}
                onClick={openFilePicker}
              >
                Add files
              </Button>
            </Box>
            {selectedFiles.length > 0 && (
              <Box
                sx={{
                  mt: 1,
                  display: 'grid',
                  gap: 0.5,
                  maxHeight: 80,
                  overflowY: 'auto',
                }}
              >
                {selectedFiles.map((file, index) => (
                  <Box
                    key={`${file.name}-${index}`}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      px: 1,
                      py: 0.5,
                      backgroundColor: 'background.paper',
                    }}
                  >
                    <FileIcon fontSize='small' color='action' />
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {file.name}
                    </Typography>
                    <Button
                      type='button'
                      aria-label={`Remove ${file.name}`}
                      onClick={(event: MouseEvent<HTMLButtonElement>) => {
                        event.stopPropagation()
                        setSelectedFiles((current) =>
                          current.filter((_, fileIndex) => fileIndex !== index),
                        )
                      }}
                      sx={{minWidth: 0, p: 0.5}}
                    >
                      <ClearIcon fontSize='small' />
                    </Button>
                  </Box>
                ))}
              </Box>
            )}
          </DropZone>
          <Box sx={{mt: 1}}>
            <Tabs
              value={collaboratorType}
              onChange={(_event: SyntheticEvent, value: 'users' | 'groups') =>
                setCollaboratorType(value)
              }
              aria-label='Collaborator type'
              sx={{mb: 1}}
            >
              <Tab value='users' label='Add user' />
              <Tab value='groups' label='Add group' />
            </Tabs>
            <Box
              sx={{
                mt: 1,
                p: 1,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
                height: 200,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                {collaboratorType === 'users' ? (
                  <SearchUser
                    selectedUser={null}
                    autoFocus={false}
                    onUserSelected={(user) =>
                      setSelectedCollaborators((current) => [
                        ...current,
                        {role: collaboratorRole, info: user},
                      ])
                    }
                    filter={selectedCollaborators.map(({info}) => info)}
                  />
                ) : (
                  <SearchGroup
                    selectedGroup={null}
                    autoFocus={false}
                    onGroupSelected={(group) =>
                      setSelectedGroups((current) => [
                        ...current,
                        {role: collaboratorRole, info: group},
                      ])
                    }
                    filter={selectedGroups.map(({info}) => info)}
                  />
                )}
                <FormControl sx={{minWidth: 120}}>
                  <InputLabel id='collaborator-role-label'>Role</InputLabel>
                  <Select
                    labelId='collaborator-role-label'
                    value={collaboratorRole}
                    label='Role'
                    onChange={(event) =>
                      setCollaboratorRole(
                        event.target.value as UploadMemberRole,
                      )
                    }
                  >
                    {roles.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box
                sx={{
                  height: 120,
                  minHeight: 80,
                  overflowY: 'auto',
                  mt: 1,
                  display: 'grid',
                  gap: 0.5,
                }}
              >
                {selectedCollaborators.length === 0 &&
                  selectedGroups.length === 0 && (
                    <Typography variant='body2' color='text.secondary'>
                      Added collaborators will appear here.
                    </Typography>
                  )}
                {selectedCollaborators.map(({info, role}) => (
                  <CollaboratorRow
                    key={info.user_id}
                    label={info.name || info.user_id || ''}
                    icon={<PersonIcon fontSize='small' color='action' />}
                    role={role}
                    roles={roles}
                    onRoleChange={(newRole) =>
                      setSelectedCollaborators((current) =>
                        current.map((selected) =>
                          selected.info.user_id === info.user_id
                            ? {...selected, role: newRole}
                            : selected,
                        ),
                      )
                    }
                    onRemove={() =>
                      setSelectedCollaborators((current) =>
                        current.filter(
                          ({info: selected}) =>
                            selected.user_id !== info.user_id,
                        ),
                      )
                    }
                  />
                ))}
                {selectedGroups.map(({info, role}) => (
                  <CollaboratorRow
                    key={info.group_id}
                    label={info.group_name || info.group_id}
                    icon={<GroupIcon fontSize='small' color='action' />}
                    role={role}
                    roles={roles}
                    onRoleChange={(newRole) =>
                      setSelectedGroups((current) =>
                        current.map((selected) =>
                          selected.info.group_id === info.group_id
                            ? {...selected, role: newRole}
                            : selected,
                        ),
                      )
                    }
                    onRemove={() =>
                      setSelectedGroups((current) =>
                        current.filter(
                          ({info: selected}) =>
                            selected.group_id !== info.group_id,
                        ),
                      )
                    }
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type='submit'
            variant='contained'
            disabled={isProcessing || isPending}
          >
            {isProcessing ? 'Processing' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

function CollaboratorRow({
  label,
  icon,
  role,
  roles,
  onRoleChange,
  onRemove,
}: {
  label: string
  icon: React.ReactNode
  role: UploadMemberRole
  roles: (typeof uploadMemberRoleOptions)[keyof typeof uploadMemberRoleOptions][]
  onRoleChange: (role: UploadMemberRole) => void
  onRemove: () => void
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        p: 0.5,
        backgroundColor: 'action.hover',
        height: 50,
      }}
    >
      {icon}
      <Typography sx={{flex: 1}}>{label}</Typography>
      <Select
        size='small'
        value={role}
        aria-label={`Role for ${label}`}
        onChange={(event) =>
          onRoleChange(event.target.value as UploadMemberRole)
        }
      >
        {roles.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
      <Button
        type='button'
        aria-label={`Remove ${label}`}
        onClick={onRemove}
        sx={{minWidth: 0, p: 0.5}}
      >
        <ClearIcon fontSize='small' />
      </Button>
    </Box>
  )
}
