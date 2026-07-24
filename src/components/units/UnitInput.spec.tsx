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
import {render, screen} from '@testing-library/react'
import React from 'react'

import {UnitInput} from './UnitInput'

describe('UnitInput', () => {
  it('renders correctly with default props', () => {
    render(<UnitInput label='Unit' value='joule' />)
    expect(screen.getByLabelText('Unit')).toBeInTheDocument()
    expect(screen.getByDisplayValue('joule')).toBeInTheDocument()
  })

  it('validates unit value correctly', () => {
    const onErrorMock = jest.fn()
    render(<UnitInput label='Unit' value='invalid_unit_name_123' onError={onErrorMock} />)
    expect(onErrorMock).toHaveBeenCalled()
  })

  it('filters options and renders options safely without crashing', () => {
    render(<UnitInput label='Unit' value='eV' dimension='energy' optional />)
    const input = screen.getByLabelText('Unit')
    expect(input).toBeInTheDocument()
  })
})
