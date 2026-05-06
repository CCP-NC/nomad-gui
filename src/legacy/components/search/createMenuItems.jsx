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
import {Typography} from '@mui/material'
import React, {useMemo, useState} from 'react'

import {camelCase} from '../../utils'
import {InputGridItem} from './input/InputGrid'
import InputHistogram from './input/InputHistogram'
import InputNestedObject from './input/InputNestedObject'
import InputPeriodicTable from './input/InputPeriodicTable'
import InputTerms from './input/InputTerms'
import InputVisibility from './input/InputVisibility'

function UnsupportedMenu() {
  return <Typography>This menu type has been deprecated.</Typography>
}

function InputPeriodicTableMenuItem({scale: initialScale = 'linear', ...rest}) {
  const [scale, setScale] = useState(initialScale)
  return <InputPeriodicTable {...rest} scale={scale} onChangeScale={setScale} />
}

function InputTermsMenuItem({scale: initialScale, ...rest}) {
  const [scale, setScale] = useState(initialScale)
  return <InputTerms {...rest} scale={scale} onChangeScale={setScale} />
}

function InputHistogramMenuItem({y, ...rest}) {
  const [scale, setScale] = useState(y?.scale)
  const yWithScale = useMemo(() => ({...y, scale}), [y, scale])
  return (
    <InputHistogram {...rest} y={yWithScale} onChangeScale={setScale} />
  )
}

/**
 * Builds the list of input components for a search menu. Shared between
 * SearchMenu (desktop popout submenus) and SearchMenuDrawer (mobile breadcrumb
 * navigation). The `renderMenuItem` callback decides how an item of type
 * `menu` is rendered, since that is the only piece that varies between the
 * two presentations.
 */
export function createMenuItems(items, visible, renderMenuItem) {
  return (items || []).map((item, index) => {
    if (item.type === 'menu') {
      return (
        <InputGridItem key={index} disablePadding xs={12}>
          {renderMenuItem(item, index)}
        </InputGridItem>
      )
    }

    let props = Object.fromEntries(
      Object.entries(item).map(([key, value]) => [camelCase(key), value]),
    )
    props = {visible, ...props}
    let Comp = null
    switch (item.type) {
      case 'terms':
        Comp = InputTermsMenuItem
        break
      case 'histogram':
        Comp = InputHistogramMenuItem
        props.height = '8rem'
        props.disableXTitle = true
        break
      case 'periodic_table':
        Comp = InputPeriodicTableMenuItem
        props.aspectRatio = 1.6
        break
      case 'nested_object':
        Comp = InputNestedObject
        props.children = createMenuItems(item.items, visible, renderMenuItem)
        break
      case 'visibility':
        Comp = InputVisibility
        break
      case 'definitions':
      case 'custom_quantities':
      case 'optimade':
        Comp = UnsupportedMenu
        break
      default:
        throw Error(`Unknown menu item type: ${item.type}.`)
    }

    return (
      <InputGridItem key={index} xs={item.width}>
        {Comp && <Comp {...props} />}
      </InputGridItem>
    )
  })
}
