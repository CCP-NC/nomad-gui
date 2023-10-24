import {Box, SvgIconProps, Typography} from '@mui/material'
import {TreeView} from '@mui/x-tree-view/TreeView'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import {TreeItem} from '@mui/x-tree-view/TreeItem'
import * as React from 'react'
import {useLocation} from 'wouter'
import {ReactElement, ReactNode, useCallback} from 'react'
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

export type TreeData<T> = {
  [key: string]: T | TreeData<T>
}

export interface NavigationTreeProps extends SxProps {
  onNavigate?: (path: string, type: string) => void
  children: ReactNode
  title: string
}

interface NomadTreeItemProps extends TreeItemProps, SxProps {
  component: ReactElement
}

interface NomadTreeItemChildProps extends SxProps {
  labelIcon?: React.ElementType<SvgIconProps>
  labelInfo?: string
  labelText: string | (() => string)
}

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

export const NomadTreeItemChild = ({
  labelIcon,
  labelInfo,
  labelText,
  sx = [],
}: NomadTreeItemChildProps) => {
  return (
    <Box
      sx={[
        {
          display: 'flex',
          alignItems: 'center',
          p: 0.5,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Typography
        sx={{
          fontWeight: 'inherit',
          flexGrow: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {typeof labelText === 'string' ? labelText : labelText()}
      </Typography>
      <Typography color='inherit'>{labelInfo}</Typography>
      <Box component={labelIcon} color='inherit' sx={{mr: 1}} />
    </Box>
  )
}

export const NomadTreeItem = React.forwardRef(function NomadTreeItem(
  props: NomadTreeItemProps,
  ref: React.Ref<HTMLLIElement>,
) {
  const {component, sx = [], ...other} = props

  return (
    <TreeItem
      label={React.cloneElement(component)}
      {...other}
      ref={ref}
      sx={[...(Array.isArray(sx) ? sx : [sx])]}
    />
  )
})

export const NomadTreeNavigation = (props: NavigationTreeProps) => {
  const {onNavigate, title, children, sx = []} = props
  const {relativePath} = useRoute()
  const [, navigate] = useLocation()
  const [accordionExpanded, setAccordionExpanded] = React.useState<
    string | false
  >(false)

  const handleExpand =
    (title: string) => (event: React.SyntheticEvent, newExpanded: boolean) => {
      setAccordionExpanded(newExpanded ? title : false)
      changeRoute('', title.toLowerCase())
    }

  const changeRoute = useCallback(
    (nodeId: string, type: string) => {
      nodeId
        ? navigate(relativePath([type, nodeId].join('/')))
        : navigate(relativePath(type))
    },
    [relativePath],
  )

  const handleSelect = (event: React.SyntheticEvent, nodeId: string) => {
    changeRoute(nodeId, title.toLowerCase())
    onNavigate && onNavigate(nodeId, title.toLowerCase())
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
          defaultCollapseIcon={<ExpandMoreIcon />}
          defaultExpandIcon={<ChevronRightIcon />}
          defaultExpanded={[]}
          onNodeSelect={handleSelect}
          sx={[...(Array.isArray(sx) ? sx : [sx])]}
        >
          {children}
        </TreeView>
      </AccordionDetails>
    </Accordion>
  )
}
