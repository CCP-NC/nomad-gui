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
import {Menu as MenuMUI, Typography} from '@mui/material'
import {isEmpty} from 'lodash-es'
import PropTypes from 'prop-types'
import React, {useCallback, useEffect, useMemo, useState} from 'react'

import {ArrowBackIcon, MoreVertIcon} from '../../../components/misc/icons'
import {camelCase} from '../../utils'
import {Action} from '../Actions'
import {useSearchContext} from './SearchContext'
import {InputGrid, InputGridItem} from './input/InputGrid'
import InputHistogram from './input/InputHistogram'
import InputNestedObject from './input/InputNestedObject'
import InputPeriodicTable from './input/InputPeriodicTable'
import InputTerms from './input/InputTerms'
import InputVisibility from './input/InputVisibility'
import {
  Menu,
  MenuContent,
  MenuHeader,
  MenuItem,
  MenuSettings,
  MenuSubMenus,
} from './menus/Menu'

function UnsupportedMenu() {
  return <Typography>This menu type has been deprecated.</Typography>
}

function createItems(items, visible) {
  return (items || []).map((item, index) => {
    let props = Object.fromEntries(
      Object.entries(item).map(([key, value]) => [camelCase(key), value]),
    )
    props = {visible, ...props}
    let Comp = null
    switch (item.type) {
      case 'terms':
        Comp = InputTerms
        break
      case 'histogram':
        Comp = InputHistogram
        props.height = '8rem'
        props.disableXTitle = true
        break
      case 'periodic_table':
        Comp = InputPeriodicTable
        props.height = '30rem'
        break
      case 'nested_object':
        Comp = InputNestedObject
        props.children = createItems(item.items, visible)
        break
      case 'visibility':
        Comp = InputVisibility
        break
      case 'definitions':
        Comp = UnsupportedMenu
        break
      case 'custom_quantities':
        Comp = UnsupportedMenu
        break
      case 'optimade':
        Comp = UnsupportedMenu
        break
      case 'menu':
        Comp = MenuItem
        props.disableButton = isEmpty(item.items)
        props.id = index
        props.level = item.indentation
        break
      // Unsupported menu type
      default:
        throw Error(`Unknown menu item type: ${item.type}.`)
    }

    return (
      <InputGridItem
        key={index}
        disablePadding={item.type === 'menu'}
        xs={item.type === 'menu' ? 12 : item.width}
      >
        {Comp && <Comp {...props} />}
      </InputGridItem>
    )
  })
}
/**
 * Creates an instance of FilterMenu based on the menu in the SearchContext.
 */
const SearchMenu = React.memo(() => {
  const [selected, setSelected] = React.useState()
  const [isSubMenuOpen, setIsSubMenuOpen] = React.useState(false)
  const [renderedMenus, setRenderedMenus] = useState(new Set())
  const {
    menu,
    useSetIsMenuOpen,
    useIsMenuOpen,
    useIsCollapsed,
    useSetIsCollapsed,
  } = useSearchContext()
  const [isMenuOpen, setIsMenuOpen] = [useIsMenuOpen(), useSetIsMenuOpen()]
  const [isCollapsed, setIsCollapsed] = [useIsCollapsed(), useSetIsCollapsed()]
  const handleMenuCollapse = useCallback(
    () => setIsCollapsed((old) => !old),
    [setIsCollapsed],
  )

  useEffect(() => {
    setIsSubMenuOpen(isMenuOpen)
  }, [isMenuOpen])

  const [anchorEl, setAnchorEl] = React.useState(null)
  const isSettingsOpen = Boolean(anchorEl)

  // Callbacks
  const openMenu = useCallback((event) => {
    setAnchorEl(event.currentTarget)
  }, [])
  const closeMenu = useCallback(() => {
    setAnchorEl(null)
  }, [])
  const handleOpenChange = useCallback(
    (value) => {
      setIsMenuOpen(value)
      setIsSubMenuOpen(value)
    },
    [setIsMenuOpen],
  )

  // Create the list of menu items
  const menuItems = useMemo(() => createItems(menu?.items || [], true), [menu])

  // Create the list of submenus
  const subMenus = useMemo(() => {
    return (menu?.items || []).map((item, index) =>
      item.type === 'menu' ? (
        <SearchSubMenu
          key={index}
          menu={item}
          selected={selected}
          open={isSubMenuOpen}
          visible={index === selected}
          render={renderedMenus.has(index)}
          onOpenChange={handleOpenChange}
        />
      ) : null,
    )
  }, [menu, selected, handleOpenChange, isSubMenuOpen, renderedMenus])

  return (
    <Menu
      size={menu?.size}
      open={true}
      collapsed={isCollapsed}
      onCollapsedChanged={setIsCollapsed}
      subMenuOpen={isSubMenuOpen}
      visible={true}
      selected={selected}
      onSelectedChange={(value) => {
        setIsMenuOpen((old) => (value !== selected ? true : !old))
        setSelected(value)
        setIsSubMenuOpen((old) => (value !== selected ? true : !old))
        setRenderedMenus((prev) => {
          const newValue = new Set([...prev, value])
          return newValue
        })
      }}
      subMenus={<MenuSubMenus>{subMenus}</MenuSubMenus>}
    >
      <MenuHeader
        title='Filters'
        actions={
          <>
            <Action tooltip={'Collapse menu'} onClick={handleMenuCollapse}>
              <ArrowBackIcon fontSize='small' />
            </Action>
            <Action tooltip='Options' onClick={openMenu}>
              <MoreVertIcon fontSize='small' />
            </Action>
            <MenuMUI
              anchorEl={anchorEl}
              open={isSettingsOpen}
              onClose={closeMenu}
              anchorOrigin={{vertical: 'bottom', horizontal: 'right'}}
              transformOrigin={{vertical: 'top', horizontal: 'right'}}
              keepMounted
            >
              <div>
                <MenuSettings />
              </div>
            </MenuMUI>
          </>
        }
      />
      <MenuContent>
        <InputGrid>{menuItems}</InputGrid>
      </MenuContent>
    </Menu>
  )
})

/**
 * Submenu that pops on the right side of the parent menu.
 */
const SearchSubMenu = React.memo(
  ({menu, open, visible, render, onOpenChange}) => {
    const [selected, setSelected] = React.useState()
    const [isSubMenuOpen, setIsSubMenuOpen] = React.useState(false)

    // Callbacks
    const handleClose = useCallback(() => onOpenChange(false), [onOpenChange])
    const handleOpenChange = useCallback((value) => {
      setIsSubMenuOpen(value)
    }, [])

    // Create the list of menu items
    const menuItems = useMemo(
      () => createItems(menu.items, visible),
      [menu.items, visible],
    )

    // Create the list of submenus
    const subMenus = useMemo(() => {
      return (menu.items || []).map((item, index) =>
        item.type === 'menu' ? (
          <SearchSubMenu
            key={index}
            menu={item}
            open={open && isSubMenuOpen}
            render={render}
            visible={visible && index === selected}
            onOpenChange={handleOpenChange}
          />
        ) : null,
      )
    }, [menu, selected, handleOpenChange, isSubMenuOpen, open, visible, render])

    return (
      <Menu
        size={menu.size}
        open={open}
        subMenuOpen={open && isSubMenuOpen}
        visible={visible}
        selected={selected}
        onSelectedChange={(value) => {
          setSelected(value)
          setIsSubMenuOpen((old) => (value !== selected ? true : !old))
        }}
        subMenus={<MenuSubMenus>{render ? subMenus : null}</MenuSubMenus>}
      >
        <MenuHeader
          title={menu.title}
          actions={
            <>
              <Action tooltip={'Close menu'} onClick={handleClose}>
                <ArrowBackIcon fontSize='small' />
              </Action>
            </>
          }
        />
        <MenuContent>
          <InputGrid>{render ? menuItems : null}</InputGrid>
        </MenuContent>
      </Menu>
    )
  },
)
SearchSubMenu.propTypes = {
  menu: PropTypes.object,
  open: PropTypes.bool,
  visible: PropTypes.bool,
  selected: PropTypes.number,
  onOpenChange: PropTypes.func,
}

export default SearchMenu
