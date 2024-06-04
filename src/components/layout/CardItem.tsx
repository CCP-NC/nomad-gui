import {
  Box,
  CardContent,
  CardHeader,
  CardProps,
  Collapse,
  Card as MUICard,
} from '@mui/material'
import React, {useCallback, useMemo, useState} from 'react'

import {SxProps} from '../../utils/types'
import ExpandMore from '../ExpandMore'
import ContainerItem, {Container} from './ContainerItem'
import {AbstractContainer, LayoutItem} from './Layout'
import useLayoutProps from './useLayoutProps'

export type Card = AbstractContainer & {
  type: 'card'
  /**
   * The optional title of the card
   */
  title?: string
  /**
   * Additional props that are passed to the MUI Card component
   */
  props?: CardProps & SxProps
  /**
   * If this property is given, the card is expandable.
   * An optional array of children that are displayed even when the
   * card is collapsed.
   */
  collapsedChildren?: LayoutItem[]
  /**
   * If `collapsedChildren` is given, this flag determines if the
   * the card is expanded by default.
   */
  expandedByDefault?: boolean
  expandTransitionTimeout?: number
}

export default function CardItem({layout}: {layout: LayoutItem}) {
  const card = layout as Card
  const {
    title,
    collapsedChildren,
    expandedByDefault,
    expandTransitionTimeout,
    props: {sx: cardSx = {}, ...cardProps} = {},
  } = card
  const [expanded, setExpanded] = useState(
    !collapsedChildren || expandedByDefault || false,
  )
  const collapsedLayout =
    collapsedChildren &&
    ({
      type: 'container',
      children: collapsedChildren,
    } as Container)
  const {action} = useLayoutProps()
  const handleExpand = useCallback(() => {
    setExpanded((prev) => !prev)
  }, [setExpanded])
  const actions = useMemo(() => {
    const actions: React.ReactNode[] = []
    if (collapsedChildren) {
      actions.push(
        <ExpandMore
          key='expand'
          size='small'
          expanded={expanded}
          onClick={handleExpand}
        />,
      )
    }
    if (action) {
      actions.push(<React.Fragment key='action'>{action}</React.Fragment>)
    }
    return actions
  }, [collapsedChildren, action, handleExpand, expanded])
  return (
    <MUICard sx={{width: '100%', height: '100%', ...cardSx}} {...cardProps}>
      {title && (
        <CardHeader
          title={title}
          action={actions.length > 0 ? actions : undefined}
        />
      )}
      {collapsedLayout && (
        <CardContent sx={{display: 'flex'}}>
          <Box sx={{flexGrow: 1}}>
            <ContainerItem layout={collapsedLayout} />
          </Box>
          {!title && actions.length > 0 && (
            <Box sx={{marginLeft: 1, marginRight: -1, marginTop: -1}}>
              {actions}
            </Box>
          )}
        </CardContent>
      )}
      <Collapse in={expanded} unmountOnExit timeout={expandTransitionTimeout}>
        <CardContent sx={{display: 'flex'}}>
          <Box sx={{flexGrow: 1}}>
            <ContainerItem layout={card} />
          </Box>
          {!title && actions.length > 0 && !collapsedLayout && (
            <Box sx={{marginRight: -1, marginTop: -1, marginLeft: 1}}>
              {actions}
            </Box>
          )}
        </CardContent>
      </Collapse>
    </MUICard>
  )
}
