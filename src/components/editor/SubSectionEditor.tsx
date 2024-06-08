import {Button, IconButton, Skeleton} from '@mui/material'
import Grid from '@mui/material/Unstable_Grid2'
import {useCallback} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {assert, splice} from '../../utils/utils'
import {Remove} from '../icons'
import {Card} from '../layout/CardItem'
import {Container} from '../layout/ContainerItem'
import {Item, LayoutItem} from '../layout/Layout'
import {layoutPropsContext} from '../layout/useLayoutProps'
import {AbstractProperty, getLabel} from './PropertyEditor'
import SectionEditor from './SectionEditor'
import {useProperty} from './useSection'

export type SubSection = AbstractProperty & {
  type: 'subSection'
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
  const {property, layout: subSectionLayout, repeats = false} = subSection
  const label = getLabel(subSection)
  const {value, loading, onChange, qualifiedProperty} =
    useProperty<SubSectionData>(property)

  const handleRemove = useCallback(
    (index?: number) => {
      if (repeats) {
        assert(
          index !== undefined,
          'Update operation on repeating sub section without index',
        )
        onChange(splice((value || []) as MSectionResponse[], index, 1))
      } else {
        onChange(undefined)
      }
    },
    [repeats, onChange, value],
  )

  const handleAdd = useCallback(() => {
    if (repeats) {
      onChange([...((value || []) as MSectionResponse[]), {}])
    } else {
      onChange({})
    }
  }, [repeats, onChange, value])

  const addButtonLabel = `Add ${label}`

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

  if (repeats) {
    return (
      <>
        <Grid container rowSpacing={3} columnSpacing={2}>
          {((value || []) as MSectionResponse[]).map((value, index) => (
            <Item key={index} layout={subSectionLayout}>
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
                  layout={subSectionLayout}
                  data={value}
                  loading={loading}
                  containingQualifiedSubSection={qualifiedProperty}
                />
              </layoutPropsContext.Provider>
            </Item>
          ))}
        </Grid>
        <Button variant='contained' sx={{marginTop: 2}} onClick={handleAdd}>
          {addButtonLabel}
        </Button>
      </>
    )
  }

  if (value === undefined) {
    return (
      <Button variant='contained' onClick={handleAdd}>
        {addButtonLabel}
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
        layout={subSectionLayout}
        loading={loading}
        data={value as MSectionResponse}
        containingQualifiedSubSection={qualifiedProperty}
      />
    </layoutPropsContext.Provider>
  )
}
