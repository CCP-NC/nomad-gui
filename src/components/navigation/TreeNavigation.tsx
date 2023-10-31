import {Box, Tooltip, Typography} from '@mui/material'
import {TreeView} from '@mui/x-tree-view/TreeView'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import {
  TreeItem,
  TreeItemContentProps,
  useTreeItem,
} from '@mui/x-tree-view/TreeItem'
import * as React from 'react'
import {useLocation} from 'wouter'
import {ReactNode, useCallback, useMemo, useState} from 'react'
import {useRoute} from '../../hooks/useRoute'
import {TreeItemProps} from '@mui/x-tree-view/TreeItem'
import {SxProps} from '../../utils/types'
import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp'
import MuiAccordion, {AccordionProps} from '@mui/material/Accordion'
import MuiAccordionSummary, {
  AccordionSummaryProps,
} from '@mui/material/AccordionSummary'
import MuiAccordionDetails, {
  AccordionDetailsProps,
} from '@mui/material/AccordionDetails'
import FolderCopyOutlinedIcon from '@mui/icons-material/FolderCopyOutlined'
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined'
import clsx from 'clsx'
import {unwrapPath} from './utils'

export type TreeData<T> = {
  [key: string]: T | TreeData<T>
}

export interface NavigationTreeProps extends SxProps {
  onNavigate?: (path: string, type: string) => void
  onToggle?: (paths: string[], type: string) => void
  children: ReactNode
  title: string
  externalPath?: string
}

const CustomContent = React.forwardRef(function CustomContent(
  props: TreeItemContentProps,
  ref,
) {
  const {
    classes,
    className,
    label,
    nodeId,
    icon: iconProp,
    expansionIcon,
    displayIcon,
  } = props

  const {
    disabled,
    expanded,
    selected,
    focused,
    handleExpansion,
    handleSelection,
    preventSelection,
  } = useTreeItem(nodeId)

  const icon = iconProp || expansionIcon || displayIcon

  const handleMouseDown = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
  ) => {
    preventSelection(event)
  }

  const handleExpansionClick = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
  ) => {
    handleExpansion(event)
  }

  const handleSelectionClick = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
  ) => {
    handleSelection(event)
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        padding: 2,
        m: '0.15rem',
      }}
      className={clsx(className, classes.root, {
        [classes.expanded]: expanded,
        [classes.selected]: selected,
        [classes.focused]: focused,
        [classes.disabled]: disabled,
      })}
      onMouseDown={handleMouseDown}
      ref={ref as React.Ref<HTMLDivElement>}
    >
      <div onClick={handleExpansionClick} className={classes.iconContainer}>
        {icon}
      </div>
      <Tooltip title={label} placement='right-end'>
        <Typography
          onClick={handleSelectionClick}
          component='div'
          className={classes.label}
          sx={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </Typography>
      </Tooltip>
    </Box>
  )
})

export const NomadTreeItem = React.forwardRef(function NomadTreeItem(
  props: TreeItemProps,
  ref: React.Ref<HTMLLIElement>,
) {
  return <TreeItem ContentComponent={CustomContent} {...props} ref={ref} />
})

const Accordion = (props: AccordionProps) => {
  return (
    <MuiAccordion
      disableGutters
      square
      sx={{borderRadius: '10px', display: 'row'}}
      {...props}
    />
  )
}

const AccordionSummary = (props: AccordionSummaryProps) => {
  return (
    <MuiAccordionSummary
      expandIcon={<ArrowForwardIosSharpIcon sx={{fontSize: '0.9rem'}} />}
      sx={(theme) => ({
        backgroundColor:
          theme.palette.mode === 'dark'
            ? 'rgba(255, 255, 255, .05)'
            : 'rgba(220,220,220)',
        borderRadius: '10px',
        flexDirection: 'row-reverse',
        '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
          transform: 'rotate(90deg)',
        },
        '& .MuiAccordionSummary-content': {
          marginLeft: theme.spacing(1),
        },
      })}
      {...props}
    />
  )
}

function AccordionDetails(props: AccordionDetailsProps) {
  return (
    <MuiAccordionDetails
      sx={(theme) => ({
        padding: theme.spacing(2),
      })}
      {...props}
    />
  )
}

export const NomadTreeNavigation = (props: NavigationTreeProps) => {
  const {externalPath, onToggle, onNavigate, title, children, sx = []} = props
  const {relativePath, fullMatch, index} = useRoute()

  const [, navigate] = useLocation()
  const [expandedNodes, setExpandedNodes] = useState<string[]>([
    ...unwrapPath(externalPath as string),
  ])
  const [accordionExpanded, setAccordionExpanded] = useState<string | false>(
    title,
  )

  const handleExpand =
    (title: string) => (event: React.SyntheticEvent, newExpanded: boolean) => {
      setAccordionExpanded(newExpanded ? title : false)
    }

  const changeRoute = useCallback(
    (nodeId: string, type: string) => {
      nodeId
        ? navigate(relativePath([type, nodeId].join('/')))
        : navigate(relativePath(type))
    },
    [relativePath],
  )

  const handleToggle = (e: React.SyntheticEvent, nodeIds: string[]) => {
    onToggle && onToggle(nodeIds, title.toLowerCase())
    setExpandedNodes(nodeIds)
  }

  const handleSelect = (event: React.SyntheticEvent, nodeId: string) => {
    setExpandedNodes((nodes) => [...nodes, nodeId])
    onNavigate && onNavigate(nodeId, title.toLowerCase())
    changeRoute(nodeId, title.toLowerCase())
  }

  return (
    <Accordion
      expanded={accordionExpanded === title}
      onChange={handleExpand(title)}
    >
      <AccordionSummary
        aria-controls='tree-panel-content'
        id='ptree-panel-header'
      >
        {title === 'Files' ? (
          <FolderCopyOutlinedIcon fontSize='small' />
        ) : (
          <AssessmentOutlinedIcon fontSize='small' />
        )}
        <Typography sx={{paddingLeft: '5px'}}>{title}</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <TreeView
          aria-label='tree'
          expanded={[...unwrapPath(externalPath as string), ...expandedNodes]}
          defaultCollapseIcon={<ExpandMoreIcon />}
          defaultExpandIcon={<ChevronRightIcon />}
          defaultSelected={externalPath}
          onNodeSelect={handleSelect}
          onNodeToggle={handleToggle}
          sx={[...(Array.isArray(sx) ? sx : [sx])]}
        >
          {children}
        </TreeView>
      </AccordionDetails>
    </Accordion>
  )
}
