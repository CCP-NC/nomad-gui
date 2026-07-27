import {screen} from '@testing-library/react'

import {render} from '../../../utils/test.helper'
import DisplayString from './DisplayString'

describe('DisplayString', () => {
  it('masks the text with text-security when type="password"', () => {
    render(<DisplayString type='password'>secret</DisplayString>)
    const text = screen.getByText('secret')
    expect(text).toHaveStyle({WebkitTextSecurity: 'disc'})
  })

  it('does not mask the text when type is undefined', () => {
    render(<DisplayString>secret</DisplayString>)
    const text = screen.getByText('secret')
    expect(text).not.toHaveStyle({WebkitTextSecurity: 'disc'})
  })
})
