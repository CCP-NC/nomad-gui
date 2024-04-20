import {Button, Skeleton} from '@mui/material'
import Grid from '@mui/material/Unstable_Grid2'
import {useCallback} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {Card} from './CardItem'
import {Container} from './ContainerItem'
import Item, {AbstractContainer, LayoutItem} from './Item'
import {Layout} from './Layout'
import {useLayoutData} from './useLayoutData'
import {subSectionItemContext} from './useSubSectionItem'

export type SubSection = AbstractContainer & {
  type: 'subSection'
  subSection: string
  title?: string
  // Its much easier if this is available here, however in principle it could be
  // calculated from the associated schema.
  repeats: boolean
  layout: Container | Card
}

export default function SubSectionItem({element}: {element: LayoutItem}) {
  const {value, loading} = useLayoutData<
    MSectionResponse | MSectionResponse[]
  >()
  const subSection = element as SubSection
  const subSectionData = value(subSection.subSection)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const remove = useCallback((index?: number) => {}, [])

  if (loading) {
    return (
      <Skeleton width='100%'>
        <Layout element={subSection.layout} />
      </Skeleton>
    )
  }

  if (subSection.repeats) {
    return (
      <>
        <Grid container spacing={2}>
          {(subSectionData as MSectionResponse[]).map(
            (subSectionData, index) => (
              <Item key={index} element={subSection.layout}>
                <subSectionItemContext.Provider
                  key={index}
                  value={{remove: () => remove(index)}}
                >
                  <Layout element={subSection.layout} data={subSectionData} />
                </subSectionItemContext.Provider>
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
      <subSectionItemContext.Provider value={{remove}}>
        <Layout
          element={subSection.layout}
          data={subSectionData as MSectionResponse}
        />
      </subSectionItemContext.Provider>
    )
  }
}
