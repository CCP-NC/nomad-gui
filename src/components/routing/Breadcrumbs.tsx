import {
  Chip,
  Link,
  Breadcrumbs as MUIBreadcrumbs,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  Link as RouterLink,
  useNavigate,
  useParams,
  useRouterState,
} from '@tanstack/react-router'
import {MouseEvent, useMemo, useState} from 'react'

import {KeyboardArrowRightIcon} from '../misc/icons'
import {BreadcrumbItem, resolveBreadcrumbs} from './breadcrumbRegistry'

export default function Breadcrumbs() {
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'))
  const itemsBeforeCollapse = isSmallScreen ? 3 : 4
  const itemsAfterCollapse = itemsBeforeCollapse
  const maxItems = itemsBeforeCollapse + itemsAfterCollapse + 2
  const pathname = useRouterState({select: (s) => s.location.pathname})
  const params = useParams({strict: false}) as Record<string, string>
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)

  const breadcrumbs = useMemo(
    () => resolveBreadcrumbs(pathname, params, isSmallScreen),
    [pathname, params, isSmallScreen],
  )

  const shouldCollapse = breadcrumbs.length > maxItems
  const collapsedItems: BreadcrumbItem[] = shouldCollapse
    ? breadcrumbs.slice(itemsBeforeCollapse, -itemsAfterCollapse)
    : []

  const handleEllipsisClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleMenuItemClick = (path: string) => {
    handleMenuClose()
    navigate({to: path})
  }

  const renderBreadcrumbItem = (
    item: BreadcrumbItem,
    index: number,
    isLast: boolean,
  ) => {
    return isLast ? (
      <b key={index}>{item.label}</b>
    ) : (
      <Link key={index} component={RouterLink} to={item.path} underline='hover'>
        <b>{item.label}</b>
      </Link>
    )
  }

  const renderBreadcrumbs = () => {
    if (!shouldCollapse) {
      return breadcrumbs.map((item, index) =>
        renderBreadcrumbItem(item, index, index === breadcrumbs.length - 1),
      )
    }

    const beforeItems = breadcrumbs.slice(0, itemsBeforeCollapse)
    const afterItems = breadcrumbs.slice(-itemsAfterCollapse)

    return [
      ...beforeItems.map((item, index) =>
        renderBreadcrumbItem(item, index, false),
      ),
      <Link
        key='ellipsis'
        component='button'
        underline='hover'
        color='inherit'
        onClick={handleEllipsisClick}
        sx={{cursor: 'pointer'}}
      >
        <Chip label='…' size='small' />
      </Link>,
      ...afterItems.map((item, index) =>
        renderBreadcrumbItem(
          item,
          itemsBeforeCollapse + collapsedItems.length + index,
          index === afterItems.length - 1,
        ),
      ),
    ]
  }

  return (
    <>
      <MUIBreadcrumbs
        aria-label='breadcrumb'
        maxItems={maxItems}
        separator={<KeyboardArrowRightIcon fontSize='small' />}
      >
        {renderBreadcrumbs()}
      </MUIBreadcrumbs>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        {collapsedItems.map((item, index) => (
          <MenuItem key={index} onClick={() => handleMenuItemClick(item.path)}>
            {item.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
