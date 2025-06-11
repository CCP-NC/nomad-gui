import Plotly from 'plotly.js-dist-min'

import Plot from '../../legacy/components/plotting/Plot'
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
  const {value} =
    useArchiveProperty<
      {figure: {data: Plotly.Data[]; layout: Plotly.Layout}}[]
    >(path)
  const figure = value?.[0]?.figure

  /* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */
  return <Plot data={figure?.data || false} layout={figure?.layout} />
}
