import {useLexicalComposerContext} from '@lexical/react/LexicalComposerContext'
import {mergeRegister} from '@lexical/utils'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material'
import {
  $getNodeByKey,
  $getSelection,
  $isNodeSelection,
  COMMAND_PRIORITY_HIGH,
  KEY_ESCAPE_COMMAND,
  NodeKey,
  SELECTION_CHANGE_COMMAND,
} from 'lexical'
import * as React from 'react'
import {
  MouseEventHandler,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {ErrorBoundary} from 'react-error-boundary'

import {MDefResponse} from '../../../models/graphResponseModels'
import {Quantity, quantityMDef, subSectionMDef} from '../../../utils/metainfo'
import {JSONValue, SxProps} from '../../../utils/types'
import QuantityValue from '../../archive/QuantityValue'
import {useArchiveProperty} from '../../archive/useArchive'
import {getPropertyLabel} from '../../editor/PropertyEditor'
import SubSectionNavEditor from '../../editor/SubSectionNavEditor'
import ReferenceEditor from './ReferenceEditor'
import {$isReferenceNode} from './ReferenceNode'

type ReferenceComponentProps = {
  reference: string
  inline: boolean
  nodeKey: NodeKey
}

function Reference({
  reference,
  inline,
  noLabel,
  onError,
  sx,
}: {
  reference: string
  inline?: boolean
  noLabel?: boolean
  onError: (e: Error) => void
} & SxProps): JSX.Element {
  const {resolveRef} = useArchiveProperty('')

  const resolvedSection = useMemo(() => {
    const section = resolveRef?.(`#${reference}`)
    let def: MDefResponse
    if (section?.m_def) {
      def = section?.m_def
    } else {
      const parts = reference.split('/')
      const key = parts.pop() as string
      const parentPath = parts.join('/') || 'data'
      const sectionDef = resolveRef?.(`#${parentPath}`)?.m_def
      const allProperties = sectionDef?.all_properties as {
        [key: string]: MDefResponse
      }
      def = allProperties?.[key]
    }
    return {value: section, def}
  }, [reference, resolveRef])

  if (!resolvedSection || resolvedSection.value === undefined) {
    return <div>Unresolved reference</div>
  } else if (resolvedSection.def?.m_def === subSectionMDef) {
    if (inline) {
      return (
        <span>{getPropertyLabel(resolvedSection.def?.name as string)}</span>
      )
    } else {
      return (
        <SubSectionNavEditor
          layout={{
            label: getPropertyLabel(resolvedSection.def?.name as string),
            type: 'subSectionNav',
            property: resolvedSection.def?.name as string,
            editable: false,
          }}
          forceExpand
        />
      )
    }
  } else if (resolvedSection.def?.m_def === quantityMDef) {
    if (
      inline &&
      resolvedSection.def?.shape &&
      Array.isArray(resolvedSection.def?.shape)
    ) {
      return (
        <span>
          {`${getPropertyLabel(resolvedSection.def?.name as string)} (${resolvedSection.def?.shape.join(' x ')})`}
        </span>
      )
    } else {
      return (
        <ErrorBoundary
          key={resolvedSection?.def?.name as string}
          onError={onError}
          fallback={null}
        >
          {noLabel ? (
            <QuantityValue
              quantityDef={resolvedSection?.def as Quantity}
              label={undefined}
              value={resolvedSection?.value as JSONValue}
              sx={sx}
            />
          ) : (
            <QuantityValue
              quantityDef={resolvedSection?.def as Quantity}
              value={resolvedSection?.value as JSONValue}
              sx={sx}
            />
          )}
        </ErrorBoundary>
      )
    }
  } else if (resolvedSection.def?.name === 'PlotlyFigure') {
    if (inline) {
      return (
        <span>{`Figure: ${resolvedSection?.value?.label || 'unnamed'}`}</span>
      )
    } else {
      return <div>not implemented plotly figure</div>
    }
  }
  return <div>Unhandled reference</div>
}

function InlineReference({
  reference,
  onClick,
  onError,
}: {
  reference: string
  onClick?: MouseEventHandler<HTMLDivElement>
  onError: (e: Error) => void
}): JSX.Element {
  return (
    <Box
      display={'inline-flex'}
      sx={{
        backgroundColor: '#666',
        padding: '0 5px 0 5px',
        transition: 'border-color 0.3s ease',
        '&:hover': {
          borderColor: '#999',
        },
      }}
      onClick={onClick}
    >
      <Reference
        reference={reference}
        onError={onError}
        sx={{padding: 0}}
        inline
        noLabel
      />
    </Box>
  )
}

export default function ReferenceComponent({
  reference,
  inline,
  nodeKey,
}: ReferenceComponentProps): JSX.Element {
  const [editor] = useLexicalComposerContext()
  const [referenceValue, setReferenceValue] = useState(reference)
  const [showReferenceEditor, setShowReferenceEditor] = useState<boolean>(false)
  const [showFullView, setShowFullView] = React.useState(false)
  const inputRef = useRef(null)

  const onHide = useCallback(
    (restoreSelection?: boolean) => {
      setShowReferenceEditor(false)
      editor.update(() => {
        const node = $getNodeByKey(nodeKey)
        if ($isReferenceNode(node)) {
          node.setReference(referenceValue)
          if (restoreSelection) {
            node.selectNext(0, 0)
          }
        }
      })
    },
    [editor, referenceValue, nodeKey],
  )

  useEffect(() => {
    if (!showReferenceEditor && referenceValue !== reference) {
      setReferenceValue(reference)
    }
  }, [showReferenceEditor, reference, referenceValue])

  useEffect(() => {
    if (showReferenceEditor) {
      return mergeRegister(
        editor.registerCommand(
          SELECTION_CHANGE_COMMAND,
          () => {
            const activeElement = document.activeElement
            const inputElem = inputRef.current
            if (inputElem !== activeElement) {
              onHide()
            }
            return false
          },
          COMMAND_PRIORITY_HIGH,
        ),
        editor.registerCommand(
          KEY_ESCAPE_COMMAND,
          () => {
            const activeElement = document.activeElement
            const inputElem = inputRef.current
            if (inputElem === activeElement) {
              onHide(true)
              return true
            }
            return false
          },
          COMMAND_PRIORITY_HIGH,
        ),
      )
    } else {
      return editor.registerUpdateListener(({editorState}) => {
        const isSelected = editorState.read(() => {
          const selection = $getSelection()
          return (
            $isNodeSelection(selection) &&
            selection.has(nodeKey) &&
            selection.getNodes().length === 1
          )
        })
        if (isSelected) {
          setShowReferenceEditor(true)
        }
      })
    }
  }, [editor, nodeKey, onHide, showReferenceEditor])

  if (showReferenceEditor) {
    return (
      <ReferenceEditor
        reference={referenceValue}
        setReference={setReferenceValue}
        ref={inputRef}
      />
    )
  }

  if (inline) {
    return (
      <React.Fragment>
        <InlineReference
          reference={referenceValue}
          onError={(e) => editor._onError(e)}
          onClick={(event) =>
            event.detail === 2
              ? setShowReferenceEditor(true)
              : setShowFullView(true)
          }
        />
        <Dialog open={showFullView} onClose={() => setShowFullView(false)}>
          <DialogTitle style={{cursor: 'move'}} id='draggable-dialog-title'>
            {referenceValue}
          </DialogTitle>
          <DialogContent>
            <Reference
              reference={referenceValue}
              onError={(e) => editor._onError(e)}
            />
          </DialogContent>
          <DialogActions>
            <Button autoFocus onClick={() => setShowFullView(false)}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </React.Fragment>
    )
  }

  return (
    <Reference reference={referenceValue} onError={(e) => editor._onError(e)} />
  )
}
