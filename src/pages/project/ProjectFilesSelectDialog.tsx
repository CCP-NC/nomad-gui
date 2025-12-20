import React from 'react'

import {
  SelectDialogButton,
  SelectDialogButtonProps,
} from '../../components/navigation/Select'

export type ProjectFilesSelectDialogProps<T extends React.ComponentType> = Omit<
  SelectDialogButtonProps<T>,
  'initialPath' | 'selectOptions'
>

export default function ProjectFilesSelectDialog<T extends React.ComponentType>(
  props: ProjectFilesSelectDialogProps<T>,
) {
  const {
    title = 'move',
    description = 'Select the directory where you want to move the file(s).',
    ...selectDialogButtonProps
  } = props

  const initialPath = 'files'

  return (
    <SelectDialogButton<T>
      {...(selectDialogButtonProps as SelectDialogButtonProps<T>)}
      title={title}
      description={description}
      selectOptions={{entity: 'directory'}}
      initialPath={initialPath}
    />
  )
}
