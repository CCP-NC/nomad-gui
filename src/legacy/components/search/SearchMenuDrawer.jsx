/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {
  Box,
  Breadcrumbs,
  Link,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import {makeStyles, useTheme} from '@mui/styles'
import {isEmpty} from 'lodash-es'
import PropTypes from 'prop-types'
import React, {useCallback, useEffect, useMemo, useState} from 'react'

import {NavigateNextIcon} from '../../../components/misc/icons'
import PageDrawer from '../../../components/page/PageDrawer'
import Scrollable from '../visualization/Scrollable'
import {createMenuItems} from './createMenuItems'
import {MetainfoTitle} from './MetainfoTitle'
import {useSearchContext} from './SearchContext'
import {InputGrid} from './input/InputGrid'

const levelIndent = 1.8
const useDrawerMenuItemStyles = makeStyles((theme) => ({
  listIcon: {
    fontSize: '1rem',
    minWidth: '1.5rem',
  },
  arrow: {
    marginLeft: theme.spacing(1),
    fontSize: '1.5rem',
  },
  listItem: {
    paddingTop: theme.spacing(0.75),
    paddingBottom: theme.spacing(0.75),
    position: 'relative',
  },
}))

const DrawerMenuItem = React.memo(
  ({title = '', disableButton, level = 0, onClick}) => {
    const styles = useDrawerMenuItemStyles()
    const theme = useTheme()
    return (
      <ListItemButton
        className={styles.listItem}
        onClick={disableButton ? undefined : onClick}
        disabled={disableButton}
        sx={{'&.Mui-disabled': {opacity: 1, color: 'text.primary'}}}
      >
        <Box sx={{display: 'flex', width: '100%', alignItems: 'center'}}>
          <ListItemText
            sx={{marginLeft: theme.spacing(level * levelIndent)}}
            primary={<MetainfoTitle label={title} />}
          />
          <Box sx={{flexGrow: 1}} />
          {!disableButton && (
            <ListItemIcon className={styles.listIcon}>
              <NavigateNextIcon color='action' className={styles.arrow} />
            </ListItemIcon>
          )}
        </Box>
      </ListItemButton>
    )
  },
)
DrawerMenuItem.propTypes = {
  title: PropTypes.string,
  disableButton: PropTypes.bool,
  level: PropTypes.number,
  onClick: PropTypes.func,
}

function makeRenderMenuItem(onPushMenu) {
  return function renderMenuItem(item) {
    return (
      <DrawerMenuItem
        title={item.title}
        level={item.indentation}
        disableButton={isEmpty(item.items)}
        onClick={() => onPushMenu(item)}
      />
    )
  }
}

/**
 * Mobile/small-screen variant of the search filter menu. Renders inside an MUI
 * Drawer with breadcrumb-based navigation between submenu levels (instead of
 * the desktop "popout to the right" pattern).
 */
const SearchMenuDrawer = React.memo(({open, onClose}) => {
  const {menu} = useSearchContext()
  const [stack, setStack] = useState(() => (menu ? [menu] : []))

  // Reset to the root when the drawer closes, and keep the root in sync with
  // the menu definition from context.
  useEffect(() => {
    setStack(menu ? [menu] : [])
  }, [open, menu])

  const pushMenu = useCallback((item) => {
    setStack((prev) => [...prev, item])
  }, [])
  const goToIndex = useCallback((i) => {
    setStack((prev) => prev.slice(0, i + 1))
  }, [])

  const current = stack[stack.length - 1]
  const renderMenuItem = useMemo(() => makeRenderMenuItem(pushMenu), [pushMenu])
  const items = useMemo(
    () =>
      current ? createMenuItems(current.items || [], true, renderMenuItem) : [],
    [current, renderMenuItem],
  )

  const breadcrumbs = (
    <Breadcrumbs
      separator={
        <NavigateNextIcon sx={{fontSize: 14, color: 'text.disabled'}} />
      }
      maxItems={5}
      sx={{
        '& .MuiBreadcrumbs-li': {
          display: 'flex',
          alignItems: 'center',
          color: 'text.primary',
        },
      }}
    >
      {stack.map((m, i) => {
        const label = i === 0 ? m.title || 'Filters' : m.title
        return i === stack.length - 1 ? (
          <Typography key={i} component='span' variant='h5' fontWeight={700}>
            {label}
          </Typography>
        ) : (
          <Link
            key={i}
            component='button'
            underline='hover'
            onClick={() => goToIndex(i)}
            sx={{
              fontSize: '0.875rem',
              color: 'primary.main',
              lineHeight: 'inherit',
            }}
          >
            {label}
          </Link>
        )
      })}
    </Breadcrumbs>
  )

  return (
    <PageDrawer
      open={open}
      onClose={onClose}
      anchor='left'
      title={breadcrumbs}
      disableContentPadding
    >
      <Scrollable>
        <InputGrid>{items}</InputGrid>
      </Scrollable>
    </PageDrawer>
  )
})

SearchMenuDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
}

export default SearchMenuDrawer
