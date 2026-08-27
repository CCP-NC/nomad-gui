import {useState} from 'react'

import {type CopyMoveMode, useCopyOrMoveFileOrFolder} from '../../api/mutations'
import useFilesTree from '../../components/page/useFilesTree'
import {getParentFolderPath, validateFilePath} from '../../utils/filePaths'
import {UploadFileRow} from './ProjectFilesCopyMoveFileDialog'

export type UseCopyMoveFileDialogControllerParams = {
  mode: CopyMoveMode
  rowToMove: UploadFileRow
  sourcePath: string
  onClose: () => void
  uploadId: string
}

export function useCopyMoveFileDialogController({
  mode,
  rowToMove,
  sourcePath,
  onClose,
  uploadId,
}: UseCopyMoveFileDialogControllerParams) {
  const isCopy = mode === 'copy'
  const isFolder = rowToMove.m_is === 'Directory'
  const entityLabel = isFolder ? 'folder' : 'file'
  const {selectedFolder} = useFilesTree()
  const copyOrMoveFileMutation = useCopyOrMoveFileOrFolder(uploadId)
  const [newFileName, setNewFileName] = useState(rowToMove.name)
  const parentFolderPath = getParentFolderPath(sourcePath, '/')
  const {value: trimmedFileName, error: fileNameError} =
    validateFilePath(newFileName)

  const isUnchangedLocation =
    selectedFolder === parentFolderPath && trimmedFileName === rowToMove.name

  const isActionDisabled =
    copyOrMoveFileMutation.isPending ||
    (isCopy
      ? !selectedFolder || !!fileNameError || isUnchangedLocation
      : !selectedFolder || selectedFolder === parentFolderPath)

  const handleConfirm = () => {
    copyOrMoveFileMutation.mutate({
      mode,
      isFolder,
      afterSuccess: onClose,
      path: sourcePath,
      targetPath: selectedFolder as string,
      ...(isCopy ? {newName: trimmedFileName} : {}),
    })
  }

  return {
    isCopy,
    isFolder,
    entityLabel,
    selectedFolder,
    newFileName,
    setNewFileName,
    trimmedFileName,
    fileNameError,
    isActionDisabled,
    handleConfirm,
  }
}
