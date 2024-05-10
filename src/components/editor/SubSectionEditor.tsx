import {Button, IconButton, Skeleton} from '@mui/material'
import Grid from '@mui/material/Unstable_Grid2'
import {useCallback} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {assert, splice} from '../../utils/utils'
import {Remove} from '../icons'
import {Card} from '../layout/CardItem'
import {Container} from '../layout/ContainerItem'
import {AbstractItem, Item, LayoutItem} from '../layout/Layout'
import {layoutPropsContext} from '../layout/useLayoutProps'
import SectionEditor from './SectionEditor'
import {useProperty} from './useSection'

export type SubSection = AbstractItem & {
  type: 'subSection'
  subSection: string
  title?: string
  // Its much easier if this is available here, however in principle it could be
  // calculated from the associated schema.
  repeats?: boolean
  layout: Container | Card
}

type SubSectionData = MSectionResponse | MSectionResponse[] | undefined

/**
 * Renders all sections in a sub section including actions to modify
 * the sub section. Uses SectionEditor to render each sub section.
 */
export default function SubSectionEditor({layout}: {layout: LayoutItem}) {
  const subSection = layout as SubSection
  const {value, loading, onChange, qualifiedProperty} =
    useProperty<SubSectionData>(subSection.subSection)

  const handleRemove = useCallback(
    (index?: number) => {
      if (subSection.repeats) {
        assert(
          index !== undefined,
          'Update operation on repeating sub section without index',
        )
        onChange(splice(value as MSectionResponse[], index, 1))
      } else {
        onChange(undefined)
      }
    },
    [onChange, value, subSection],
  )

  const handleAdd = useCallback(() => {
    if (subSection.repeats) {
      onChange([...(value as MSectionResponse[]), {}])
    } else {
      onChange({})
    }
  }, [onChange, value, subSection])

  if (loading) {
    return (
      <Skeleton width='100%'>
        <SectionEditor
          layout={subSection.layout}
          loading={true}
          containingQualifiedSubSection={qualifiedProperty}
        />
      </Skeleton>
    )
  }

  if (subSection.repeats) {
    return (
      <>
        <Grid container spacing={2}>
          {(value as MSectionResponse[]).map((value, index) => (
            <Item key={index} layout={subSection.layout}>
              <layoutPropsContext.Provider
                key={index}
                value={{
                  action: (
                    <IconButton
                      size='small'
                      onClick={() => handleRemove(index)}
                    >
                      <Remove />
                    </IconButton>
                  ),
                }}
              >
                <SectionEditor
                  layout={subSection.layout}
                  data={value}
                  loading={loading}
                  containingQualifiedSubSection={qualifiedProperty}
                />
              </layoutPropsContext.Provider>
            </Item>
          ))}
        </Grid>
        <Button variant='contained' sx={{marginTop: 2}} onClick={handleAdd}>
          Add {subSection.title || subSection.subSection}
        </Button>
      </>
    )
  }

  if (value === undefined) {
    return (
      <Button onClick={handleAdd}>
        Add {subSection.title || subSection.subSection}
      </Button>
    )
  }

  return (
    <layoutPropsContext.Provider
      value={{
        action: (
          <IconButton size='small' onClick={() => handleRemove()}>
            <Remove />
          </IconButton>
        ),
      }}
    >
      <SectionEditor
        layout={subSection.layout}
        loading={loading}
        data={value as MSectionResponse}
        containingQualifiedSubSection={qualifiedProperty}
      />
    </layoutPropsContext.Provider>
  )
}
