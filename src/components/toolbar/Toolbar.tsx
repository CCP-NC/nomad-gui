import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import {Box, Button, Collapse, Popover, Stack, Tooltip} from '@mui/material'
import React, {
  Children,
  PropsWithChildren,
  ReactNode,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {useResizeDetector} from 'react-resize-detector'

import {SxProps} from '../../utils/types'

type ToolbarContextType = {
  collapsed: boolean[]
}

export const ToolbarContext = createContext<ToolbarContextType | undefined>(
  undefined,
)

export type ToolbarPanelProps = PropsWithChildren<{
  icon?: React.ReactNode
  render?: React.ReactNode
  tooltip?: string
  index: number
}> &
  SxProps

export function ToolbarPanel({
  icon,
  render,
  tooltip,
  index,
  sx,
  children,
}: ToolbarPanelProps) {
  const toolbarContext = useContext(ToolbarContext)
  const [anchorEl, setAnchorEl] = React.useState<
    (EventTarget & HTMLButtonElement) | null
  >(null)

  if (!toolbarContext) {
    throw new Error('ToolbarPanel must be used within a toolbar')
  }

  const {collapsed} = toolbarContext

  return (
    <Stack direction='row' spacing={0} sx={{display: 'inline-flex', ...sx}}>
      {!!collapsed?.[index] && render}
      {icon && !render && !!collapsed?.[index] && (
        <Box
          display={'inline-flex'}
          data-testid={
            tooltip
              ? `collapsed-toolbar-panel-${tooltip}`
              : 'collapsed-toolbar-panel'
          }
        >
          <Tooltip title={tooltip}>
            <Button
              onClick={(event) => setAnchorEl(event.currentTarget)}
              size={'small'}
              color={'inherit'}
              sx={{
                paddingTop: 0,
                paddingBottom: 0,
                height: 'inherit',
                '& .css-cstir9-MuiButton-startIcon': {margin: 0},
                '& .css-jcxoq4-MuiButton-endIcon': {margin: 0},
              }}
              startIcon={icon}
              endIcon={<KeyboardArrowDownIcon />}
            />
          </Tooltip>
          <Popover
            open={Boolean(anchorEl)}
            anchorEl={anchorEl}
            onClose={() => setAnchorEl(null)}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'left',
            }}
          >
            {children}
          </Popover>
        </Box>
      )}
      <Collapse
        orientation='horizontal'
        in={!collapsed?.[index]}
        sx={{
          '& .MuiCollapse-wrapperInner': {
            display: 'inline-flex',
            alignItems: 'center',
          },
        }}
      >
        {children}
      </Collapse>
    </Stack>
  )
}

function isToolbarPanel(node: ReactNode): boolean {
  if (React.isValidElement(node)) {
    return (
      (React.isValidElement(node) && node.type === ToolbarPanel) ||
      (typeof node.type === 'function' && node.type.name === 'ToolbarPanel')
    )
  }
  return false
}

function countToolbarPanels(nodes: ReactNode): number {
  let count = 0
  Children.forEach(nodes, (node) => {
    if (React.isValidElement(node)) {
      if (isToolbarPanel(node)) {
        count += 1
      }
      if (node.props.children) {
        count += countToolbarPanels(node.props.children)
      }
    }
  })
  return count
}

export type ToolbarProps = PropsWithChildren<{
  actions?: React.ReactNode
}> &
  SxProps

export default function Toolbar({actions, children, sx}: ToolbarProps) {
  const arrayChildren = Children.toArray(children)
  const parentRef = useRef<HTMLDivElement>(null)
  const lastChildRef = useRef<HTMLDivElement>(null)
  const [collapsed, setCollapsed] = useState<boolean[]>([])
  const prevWidth = useRef(0)

  const checkOverflow = useCallback(() => {
    setCollapsed((collapsed) => {
      if (
        lastChildRef.current &&
        parentRef.current &&
        lastChildRef.current.offsetLeft +
          lastChildRef.current.clientWidth -
          parentRef.current.clientWidth >
          0 &&
        collapsed.includes(false)
      ) {
        const panels: boolean[] = [...collapsed.reverse()]
        for (const [index] of panels.entries()) {
          if (!panels?.[index]) {
            panels[index] = true
            return panels.reverse()
          }
        }
      }
      return collapsed
    })
  }, [])

  useEffect(() => {
    if (collapsed.length > 0) {
      setTimeout(() => {
        checkOverflow()
      }, 200)
    }
  }, [collapsed, checkOverflow])

  const nToolbarPanels = useMemo(() => {
    return countToolbarPanels(arrayChildren)
  }, [arrayChildren])

  useEffect(() => {
    setCollapsed(Array(nToolbarPanels).fill(false))
  }, [nToolbarPanels])

  const handleResize = useCallback(
    ({width}: {width: number | null}) => {
      if (width !== null) {
        const widthChange = Math.abs(width - prevWidth.current)
        if (widthChange >= 10) {
          setCollapsed(Array(nToolbarPanels).fill(false))
          prevWidth.current = width
        }
      }
    },
    [nToolbarPanels],
  )

  useResizeDetector({
    targetRef: parentRef,
    handleHeight: false,
    refreshMode: 'debounce',
    refreshRate: 200,
    onResize: handleResize,
  })

  return (
    <ToolbarContext.Provider value={{collapsed}}>
      <Stack
        direction='row'
        spacing={1}
        ref={parentRef}
        sx={sx}
        data-testid={'toolbar'}
      >
        {Children.map(arrayChildren, (child, index) => {
          if (isValidElement<ToolbarPanelProps>(child)) {
            return (
              <Box
                ref={lastChildRef}
                width={'fit-content'}
                display={'inline-flex'}
                data-testid={`toolbar-item-${index}`}
              >
                {child}
              </Box>
            )
          }
        })}
        <Box sx={{flexGrow: 1}} />
        {actions}
      </Stack>
    </ToolbarContext.Provider>
  )
}
