import {Skeleton} from '@mui/material'
import Plotly from 'plotly.js-dist-min'
import {useLayoutEffect, useRef} from 'react'

import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {LayoutItem} from '../layout/Layout'
import {AbstractProperty} from './PropertyEditor'

export type Plot = AbstractProperty & {
  type: 'plot'
}

export default function PlotEditor({layout}: {layout: LayoutItem}) {
  const plot = layout as Plot
  const {property} = plot
  const path = useSubSectionPath(property)
  const {value, loading} =
    useArchiveProperty<
      {figure: {data: Plotly.Data[]; layout: Plotly.Layout}}[]
    >(path)
  const figureElementRef = useRef<HTMLDivElement | null>(null)

  const figure = value?.[0].figure

  useLayoutEffect(() => {
    if (figureElementRef.current && figure) {
      Plotly.react(
        figureElementRef.current,
        figure.data,
        {
          ...figure.layout,
          title: undefined,
          margin: {l: 32, r: 16, t: 16, b: 32},
        },
        {
          responsive: true,
        },
      )
    }
  }, [figureElementRef, figure])

  const figureElement = <div ref={figureElementRef} />

  if (loading) {
    return <Skeleton width={'100%'}>{figureElement}</Skeleton>
  }
  return figureElement
}
