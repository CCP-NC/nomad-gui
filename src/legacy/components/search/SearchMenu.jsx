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
import {Divider} from '@mui/material'
import {isEmpty} from 'lodash-es'
import PropTypes from 'prop-types'
import React, {useCallback, useEffect, useMemo, useState} from 'react'

import {ArrowBackIcon, FilterListIcon} from '../../../components/misc/icons'
import {Action} from '../Actions'
import {createMenuItems} from './createMenuItems'
import {useSearchContext} from './SearchContext'
import {InputGrid} from './input/InputGrid'
import {
  Menu,
  MenuContent,
  MenuHeader,
  MenuItem,
  MenuSubMenus,
} from './menus/Menu'

function renderMenuItem(item, index) {
  return (
    <MenuItem
      id={index}
      title={item.title}
      level={item.indentation}
      disableButton={isEmpty(item.items)}
    />
  )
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

  // Callbacks
  const handleOpenChange = useCallback(
    (value) => {
      setIsMenuOpen(value)
      setIsSubMenuOpen(value)
    },
    [setIsMenuOpen],
  )

  // Create the list of menu items
  const menuItems = useMemo(
    () => createMenuItems(menu?.items || [], true, renderMenuItem),
    [menu],
  )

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
            <Action tooltip={'Collapse filter menu'} onClick={handleMenuCollapse}>
              <FilterListIcon fontSize='small' />
            </Action>
          </>
        }
      />
      <Divider />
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
      () => createMenuItems(menu.items, visible, renderMenuItem),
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
        <Divider />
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
