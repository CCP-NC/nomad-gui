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
import PropTypes from 'prop-types'
import React, {useContext, useMemo} from 'react'

import useUnitContext from '../../../components/units/useUnitContext'
import {DefinitionTitle} from '../../../components/archive/DefinitionTitle'
import {Unit} from '../units/Unit'
import {MetainfoDescription} from './MetainfoDescription'
import {useSearchContext} from './SearchContext'
import {inputSectionContext} from './input/InputNestedObject'

/**
 * Title for a metainfo quantity or section that is used inside a search
 * context. By default the label, description and unit are automatically
 * retrieved from the filter config.
 */
export const MetainfoTitle = React.memo(
  ({quantity, label, description, unit, disableUnit, ...rest}) => {
    const {filterData} = useSearchContext()
    const sectionContext = useContext(inputSectionContext)
    const {units} = useUnitContext()
    const section = sectionContext?.section

    // Create the final label
    const finalLabel = useMemo(() => {
      let finalLabel = label || filterData[quantity]?.label
      if (!disableUnit) {
        let finalUnit
        if (unit) {
          finalUnit = new Unit(unit).label()
        } else if (quantity && filterData[quantity]?.unit) {
          finalUnit = new Unit(filterData[quantity].unit)
            .toSystem(units)
            .label()
        }
        if (finalUnit) {
          finalLabel = `${finalLabel} (${finalUnit})`
        }
      }
      return finalLabel
    }, [filterData, quantity, units, label, unit, disableUnit])

    // Determine the final description
    let finalDescription =
      description || filterData[quantity]?.description || ''
    if (finalDescription && quantity) {
      finalDescription = (
        <MetainfoDescription
          quantity={quantity}
          label={finalLabel}
          description={finalDescription}
        />
      )
    }

    return (
      <DefinitionTitle
        label={finalLabel}
        description={finalDescription}
        section={section}
        {...rest}
      />
    )
  },
)

MetainfoTitle.propTypes = {
  quantity: PropTypes.string,
  label: PropTypes.string,
  description: PropTypes.string,
  unit: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  disableUnit: PropTypes.bool,
}
