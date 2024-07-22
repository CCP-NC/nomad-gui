import {Button, IconButton, Skeleton} from '@mui/material'
import Grid from '@mui/material/Unstable_Grid2'
import {useCallback} from 'react'

import {MSectionResponse} from '../../models/responseModels'
import {SubSection as SubSectionDefinition} from '../../utils/metainfo'
import {assert, splice} from '../../utils/utils'
import {Remove} from '../icons'
import {Card} from '../layout/CardItem'
import {Container} from '../layout/ContainerItem'
import {Item, LayoutItem} from '../layout/Layout'
import {layoutPropsContext} from '../layout/useLayoutProps'
import {AbstractProperty, getLabel} from './PropertyEditor'
import SectionEditor from './SectionEditor'
import {useProperty} from './useSection'

function SubSectionComponent({
  label,
  value: subSectionData,
  layout: subSectionLayout,
  qualifiedProperty,
  definition: subSectionDefinition,
  onChange,
}: {
  label: string
  value: SubSectionData
  layout: LayoutItem
  qualifiedProperty: string
  definition: SubSectionDefinition
  onChange: (value: SubSectionData) => void
}) {
  const {repeats} = subSectionDefinition

  const handleRemove = useCallback(
    (index?: number) => {
      if (repeats) {
        assert(
          index !== undefined,
          'Update operation on repeating sub section without index',
        )
        onChange(splice((subSectionData || []) as MSectionResponse[], index, 1))
      } else {
        onChange(undefined)
      }
    },
    [repeats, onChange, subSectionData],
  )

  const handleAdd = useCallback(() => {
    const newSubSectionData = {
      m_def: subSectionDefinition.sub_section,
    } as MSectionResponse
    if (repeats) {
      onChange([
        ...((subSectionData || []) as MSectionResponse[]),
        newSubSectionData,
      ])
    } else {
      onChange(newSubSectionData)
    }
  }, [repeats, onChange, subSectionData, subSectionDefinition])

  const addButtonLabel = `Add ${label}`

  if (repeats) {
    return (
      <>
        <Grid container rowSpacing={2} columnSpacing={2}>
          {((subSectionData || []) as MSectionResponse[]).map(
            (value, index) => (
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
                    loading={false}
                    containingQualifiedSubSection={qualifiedProperty}
                  />
                </layoutPropsContext.Provider>
              </Item>
            ),
          )}
        </Grid>
        <Button variant='contained' sx={{marginTop: 2}} onClick={handleAdd}>
          {addButtonLabel}
        </Button>
      </>
    )
  }

  if (subSectionData === undefined) {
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
        loading={false}
        data={subSectionData as MSectionResponse}
        containingQualifiedSubSection={qualifiedProperty}
      />
    </layoutPropsContext.Provider>
  )
}
export type SubSection = AbstractProperty & {
  type: 'subSection'
  layout: Container | Card
}

type SubSectionData = MSectionResponse | MSectionResponse[] | undefined

/**
 * Renders all sections in a sub section including actions to modify
 * the sub section. Uses SectionEditor to render each sub section.
 */
export default function SubSectionEditor({layout}: {layout: LayoutItem}) {
  const subSection = layout as SubSection
  const {property, layout: subSectionLayout} = subSection
  const label = getLabel(subSection)
  const {value, loading, onChange, qualifiedProperty, propertyDefinition} =
    useProperty<SubSectionData>(property)

  if (loading) {
    return (
      <Skeleton width='100%'>
        <SectionEditor
          layout={subSection.layout}
          loading
          containingQualifiedSubSection={qualifiedProperty}
        />
      </Skeleton>
    )
  }

  return (
    <SubSectionComponent
      label={label}
      value={value}
      layout={subSectionLayout}
      qualifiedProperty={qualifiedProperty}
      definition={propertyDefinition as SubSectionDefinition}
      onChange={onChange}
    />
  )
}
