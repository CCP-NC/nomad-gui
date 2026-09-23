import {Box, MenuItem, TextField} from '@mui/material'
import {useEffect, useState} from 'react'

import {Section, SubSection} from '../../utils/metainfo'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {LayoutItem} from '../layout/Layout'
import PlotSectionFigure, {GraphObject} from '../plot/PlotSectionFigure'
import {AbstractProperty} from './PropertyEditor'

export type Plot = AbstractProperty & {
  type: 'plot'
}

type PlotItem = {
  figure: GraphObject
  label?: string
  name?: string
  [key: string]: unknown
}

type WithMore = {more?: {label_quantity?: string}}

function getInnerSection(
  definition: Section | SubSection | undefined,
): Section {
  const inner = (definition as SubSection | undefined)?.sub_section
  return (inner ?? definition) as Section
}

function getLabelQuantity(
  definition: Section | SubSection | undefined,
): string | undefined {
  const inner = (definition as SubSection | undefined)?.sub_section as
    | WithMore
    | undefined
  return (
    inner?.more?.label_quantity ??
    (definition as WithMore | undefined)?.more?.label_quantity
  )
}

function getPlotLabel(
  item: PlotItem,
  index: number,
  labelQuantity: string | undefined,
): string {
  const fromLabelQuantity =
    labelQuantity && typeof item[labelQuantity] === 'string'
      ? (item[labelQuantity] as string)
      : undefined
  return fromLabelQuantity || item.label || item.name || `Plot ${index + 1}`
}

export default function PlotEditor({layout}: {layout: LayoutItem}) {
  const plot = layout as Plot
  const {property} = plot
  const path = useSubSectionPath(property)
  const {value, getDefinition} = useArchiveProperty<
    PlotItem | PlotItem[] | undefined
  >(path)
  const definition = getDefinition() as unknown as
    | Section
    | SubSection
    | undefined

  const isArray = Array.isArray(value)
  const items: PlotItem[] = isArray ? (value as PlotItem[]) : []
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    if (selectedIndex >= items.length && items.length > 0) {
      setSelectedIndex(0)
    }
  }, [items.length, selectedIndex])

  const labelQuantity = getLabelQuantity(definition)
  const innerDefinition = getInnerSection(definition)

  if (isArray && items.length === 0) {
    return null
  }

  const selected: PlotItem | undefined = isArray
    ? items[Math.min(selectedIndex, items.length - 1)]
    : (value as PlotItem | undefined)

  return (
    <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
      {isArray && items.length > 1 && (
        <TextField
          select
          size='small'
          label='Select plot'
          fullWidth
          value={selectedIndex}
          onChange={(event) => setSelectedIndex(Number(event.target.value))}
          sx={{mb: 1, alignSelf: 'flex-start'}}
        >
          {items.map((item, idx) => (
            <MenuItem key={idx} value={idx}>
              {getPlotLabel(item, idx, labelQuantity)}
            </MenuItem>
          ))}
        </TextField>
      )}
      <Box sx={{flexGrow: 1, minHeight: 0}}>
        <PlotSectionFigure
          key={`${path}_${selectedIndex}`}
          value={selected as GraphObject}
          definition={innerDefinition}
        />
      </Box>
    </Box>
  )
}
