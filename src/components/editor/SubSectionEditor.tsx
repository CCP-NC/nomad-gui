import {Button, Skeleton} from '@mui/material'
import Grid from '@mui/material/Unstable_Grid2'
import {useCallback} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {Card} from '../layout/CardItem'
import {Container} from '../layout/ContainerItem'
import Item, {AbstractContainer, LayoutItem} from '../layout/Item'
import SectionEditor from './SectionEditor'
import useSection from './useSection'
import {subSectionContext} from './useSubSection'

export type SubSection = AbstractContainer & {
  type: 'subSection'
  subSection: string
  title?: string
  // Its much easier if this is available here, however in principle it could be
  // calculated from the associated schema.
  repeats: boolean
  layout: Container | Card
}

/**
 * Renders all sections in a sub section including actions to modify
 * the sub section. Uses SectionEditor to render each sub section.
 */
export default function SubSectionEditor({layout}: {layout: LayoutItem}) {
  const {value, loading} = useSection<MSectionResponse | MSectionResponse[]>()
  const subSection = layout as SubSection
  const subSectionData = value(subSection.subSection)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const remove = useCallback((index?: number) => {}, [])

  if (loading) {
    return (
      <Skeleton width='100%'>
        <SectionEditor layout={subSection.layout} loading={true} />
      </Skeleton>
    )
  }

  if (subSection.repeats) {
    return (
      <>
        <Grid container spacing={2}>
          {(subSectionData as MSectionResponse[]).map(
            (subSectionData, index) => (
              <Item key={index} layout={subSection.layout}>
                <subSectionContext.Provider
                  key={index}
                  value={{remove: () => remove(index)}}
                >
                  <SectionEditor
                    layout={subSection.layout}
                    data={subSectionData}
                    loading={loading}
                  />
                </subSectionContext.Provider>
              </Item>
            ),
          )}
        </Grid>
        <Button variant='contained' sx={{marginTop: 2}}>
          Add {subSection.title || subSection.subSection}
        </Button>
      </>
    )
  }

  if (subSectionData === undefined) {
    return <Button>Add {subSection.title || subSection.subSection}</Button>
  } else {
    return (
      <subSectionContext.Provider value={{remove}}>
        <SectionEditor
          layout={subSection.layout}
          loading={loading}
          data={subSectionData as MSectionResponse}
        />
      </subSectionContext.Provider>
    )
  }
}
