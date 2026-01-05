import Plot from '../../legacy/components/plotting/Plot'
import {Section} from '../../utils/metainfo'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {LayoutItem} from '../layout/Layout'
import PlotSectionFigure, {GraphObject} from '../plot/PlotSectionFigure'
import {AbstractProperty} from './PropertyEditor'

export type Plot = AbstractProperty & {
  type: 'plot'
}

export default function PlotEditor({layout}: {layout: LayoutItem}) {
  const plot = layout as Plot
  const {property} = plot
  const path = useSubSectionPath(property)
  const {value, getDefinition} =
    useArchiveProperty<{figure: GraphObject}[]>(path)
  const definition = getDefinition() as unknown as Section

  return (
    <PlotSectionFigure
      value={value?.[0] as GraphObject}
      definition={definition}
    />
  )
}
