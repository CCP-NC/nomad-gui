import {$generateHtmlFromNodes, $generateNodesFromDOM} from '@lexical/html'
import LexicalClickableLinkPlugin from '@lexical/react/LexicalClickableLinkPlugin'
import {LexicalComposer} from '@lexical/react/LexicalComposer'
import {useLexicalComposerContext} from '@lexical/react/LexicalComposerContext'
import {ContentEditable as LexicalContentEditable} from '@lexical/react/LexicalContentEditable'
import LexicalErrorBoundary from '@lexical/react/LexicalErrorBoundary'
import {HistoryPlugin} from '@lexical/react/LexicalHistoryPlugin'
import {HorizontalRulePlugin} from '@lexical/react/LexicalHorizontalRulePlugin'
import {ListPlugin} from '@lexical/react/LexicalListPlugin'
import {OnChangePlugin} from '@lexical/react/LexicalOnChangePlugin'
import {RichTextPlugin} from '@lexical/react/LexicalRichTextPlugin'
import {TablePlugin} from '@lexical/react/LexicalTablePlugin'
import {mergeRegister} from '@lexical/utils'
import {
  Box,
  Divider,
  IconButton,
  SxProps,
  Theme,
  Typography,
} from '@mui/material'
import type {} from '@mui/material/themeCssVarsAugmentation'
import {
  $getRoot,
  $insertNodes,
  $setSelection,
  BLUR_COMMAND,
  COMMAND_PRIORITY_LOW,
  EditorState,
  FOCUS_COMMAND,
  KEY_ESCAPE_COMMAND,
  LexicalEditor,
} from 'lexical'
import {useCallback, useEffect, useRef, useState} from 'react'

import {DevIcon} from '../misc/icons'
import Nodes from './nodes/Nodes'
import AutoLinkPlugin from './plugins/AutoLinkPlugin'
import CodeHighlightPlugin from './plugins/CodeHighlightPlugin'
import EquationsPlugin from './plugins/EquationsPlugin'
import FloatingLinkEditorPlugin from './plugins/FloatingLinkEditorPlugin'
import FloatingTextFormatToolbarPlugin from './plugins/FloatingTextFormatToolbarPlugin'
import ImagesPlugin from './plugins/ImagesPlugin'
import InlineImagePlugin from './plugins/InlineImagePlugin'
import LinkPlugin from './plugins/LinkPlugin'
import MarkdownShortcutPlugin from './plugins/MarkdownShortcutPlugin'
import ReferencePlugin from './plugins/ReferencePlugin'
import TableActionMenuPlugin from './plugins/TableActionMenuPlugin'
import TableCellResizerPlugin from './plugins/TableCellResizer'
import ToolbarPlugin from './plugins/ToolbarPlugin'
import TreeViewPlugin from './plugins/TreeViewPlugin'
import theme, {contentEditableSx} from './theme'

function Placeholder({value}: {value?: string}) {
  return (
    <Typography
      sx={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        paddingX: 2,
        paddingTop: 1,
        fontStyle: 'italic',
        pointerEvents: 'none',
      }}
    >
      {value || 'Type something here...'}
    </Typography>
  )
}

function ContentEditable() {
  return (
    <Box
      sx={{
        ...contentEditableSx,
      }}
    >
      <LexicalContentEditable className={'ContentEditable__root'} />
    </Box>
  )
}

const editorConfig = {
  namespace: 'nomad',
  nodes: Nodes,
  onError(error: Error) {
    throw error
  },
  theme: theme,
}

function Editor({
  onChange,
  placeholder,
  value,
  editable,
  error,
  sx,
}: RichTextEditorProps) {
  const readonly = !editable
  const [editor] = useLexicalComposerContext()
  const [showDev, setShowDev] = useState(false)
  const [focus, setFocus] = useState(false)
  const exitRef = useRef<HTMLSpanElement | null>(null)
  const hasInitializedValueRef = useRef(false)
  const lastEditorHtmlRef = useRef<string | undefined>(undefined)
  const [floatingAnchorElem, setFloatingAnchorElem] =
    useState<HTMLDivElement | null>(null)
  const onRef = (anchorElem: HTMLDivElement) => {
    if (anchorElem !== null) {
      setFloatingAnchorElem(anchorElem)
    }
  }

  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        BLUR_COMMAND,
        () => {
          setFocus(false)
          return false
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        FOCUS_COMMAND,
        () => {
          setFocus(true)
          return false
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        KEY_ESCAPE_COMMAND,
        (event) => {
          const rootElement = editor.getRootElement()
          if (rootElement) {
            event?.preventDefault?.()
            rootElement.blur()
            exitRef.current?.focus()
            return true
          }
          return false
        },
        COMMAND_PRIORITY_LOW,
      ),
    )
  }, [editor])

  // Keep Lexical in sync when the archive changes externally (Undo/Redo).
  // Changes originating in Lexical already have this HTML and must not reset
  // the selection on every keystroke.
  useEffect(() => {
    if (hasInitializedValueRef.current && value === lastEditorHtmlRef.current)
      return
    if (!value && !hasInitializedValueRef.current) {
      hasInitializedValueRef.current = true
      return
    }
    const initializing = !hasInitializedValueRef.current
    hasInitializedValueRef.current = true
    lastEditorHtmlRef.current = value
    editor.update(
      () => {
        $getRoot().clear()
        if (value) {
          const parser = new DOMParser()
          const dom = parser.parseFromString(value, 'text/html')
          const nodes = $generateNodesFromDOM(editor, dom)
          $getRoot().select()
          $insertNodes(nodes)
        }
        $setSelection(null)
      },
      {tag: initializing ? 'initializeValue' : 'syncValue'},
    )
  }, [editor, value])

  const handleClickDev = useCallback(() => {
    setShowDev((prev) => !prev)
  }, [setShowDev])

  const handleChange = useCallback(
    (state: EditorState, editor: LexicalEditor, tags: Set<string>) => {
      if (tags.has('initializeValue')) {
        editor.focus(() => {}, {defaultSelection: 'rootEnd'})
        return
      }
      if (tags.has('syncValue')) return
      // Check if the content is empty
      state.read(() => {
        const html = $generateHtmlFromNodes(editor)
        // TODO: Checking for an empty state is not trivial with Lexical, so for now we check
        // against a hardcoded value.
        const nextValue =
          html === '<p class="editor_paragraph"><br></p>' ? undefined : html
        lastEditorHtmlRef.current = nextValue || ''
        onChange?.(nextValue)
      })
    },
    [onChange],
  )

  return (
    <Box
      data-testid='rich-text-editor-container'
      sx={(theme: Theme) => ({
        display: 'flex',
        flexDirection: 'column',
        outline: 'none',
        backgroundColor: editable
          ? theme?.vars?.palette?.FilledInput?.bg
          : 'unset',
        borderBottom: editable ? '1px solid transparent' : 'none',
        borderBottomColor: error
          ? theme.palette.error.main
          : `rgba(${theme.vars?.palette?.common?.onBackgroundChannel} / ${theme.vars?.opacity?.inputUnderline})`,
        borderTopLeftRadius: theme.vars?.shape?.borderRadius,
        borderTopRightRadius: theme.vars?.shape?.borderRadius,
        ...(sx as object),
      })}
    >
      {!readonly && (
        <Box sx={{padding: 1}}>
          <ToolbarPlugin
            withFormats
            withAlignments
            withFontColor
            withInsertNodes
            withPageActions
            actions={
              <IconButton
                onClick={handleClickDev}
                size='small'
                color={showDev ? 'primary' : 'default'}
                aria-label='Developer tools'
              >
                <DevIcon />
              </IconButton>
            }
          />
        </Box>
      )}
      {!readonly && <Divider />}
      <Box
        sx={{
          position: 'relative',
          height: '100%',
          paddingX: !readonly ? 1.5 : 0,
          paddingY: 0,
          cursor: 'text',
          '&:last-child': {
            paddingBottom: 0,
          },
        }}
        onClick={() => {
          if (!focus) {
            editor.focus(() => {}, {defaultSelection: 'rootEnd'})
          }
        }}
        ref={onRef}
      >
        <MarkdownShortcutPlugin />
        <ListPlugin />
        <LexicalClickableLinkPlugin />
        <LinkPlugin />
        <AutoLinkPlugin />
        <TablePlugin hasCellMerge hasCellBackgroundColor />
        <TableCellResizerPlugin />
        <TableActionMenuPlugin
          anchorElem={floatingAnchorElem || undefined}
          cellMerge={true}
        />
        <FloatingLinkEditorPlugin
          anchorElem={floatingAnchorElem || undefined}
        />
        <FloatingTextFormatToolbarPlugin
          setIsLinkEditMode={() => {}}
          anchorElem={floatingAnchorElem || undefined}
        />
        <ImagesPlugin />
        <InlineImagePlugin />
        <EquationsPlugin />
        <HorizontalRulePlugin />
        <ReferencePlugin />
        <CodeHighlightPlugin />
        <RichTextPlugin
          contentEditable={
            <div className='editor'>
              <ContentEditable />
            </div>
          }
          placeholder={(isEditable) =>
            !isEditable || focus ? null : <Placeholder value={placeholder} />
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
      </Box>
      <HistoryPlugin />
      {!readonly && (
        <OnChangePlugin onChange={handleChange} ignoreSelectionChange />
      )}
      {showDev && (
        <Box
          sx={{
            fontFamily: 'monospace',
            fontSize: 10,
            color: 'black',
            background: 'white',
            overflowX: 'auto',
          }}
        >
          <TreeViewPlugin />
        </Box>
      )}
      <span ref={exitRef} tabIndex={-1} data-testid='rich-text-exit' />
    </Box>
  )
}

export type RichTextEditorProps = {
  onChange?: (html?: string) => void
  placeholder?: string
  value?: string
  editable?: boolean
  error?: boolean
  sx?: SxProps
}

export default function RichTextEditor(props: RichTextEditorProps) {
  const {editable} = props

  return (
    <LexicalComposer
      initialConfig={{...editorConfig, editable: !!editable}}
      key={`${!!editable}`}
    >
      <Editor {...props} />
    </LexicalComposer>
  )
}
