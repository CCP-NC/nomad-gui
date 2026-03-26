import {
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
} from '@mui/material'

import {PageActions} from '../../components/page/PageActions'
import {useUserStorage} from '../../components/userStorage/useUserStorage'

export default function AppearanceSubpage() {
  const [storedMode, setStoredMode, resetStoredMode] =
    useUserStorage<string>('appearance.theme')

  const handleChange = (_: React.ChangeEvent, value: string) => {
    if (value === 'system') {
      resetStoredMode()
    } else {
      setStoredMode(value)
    }
  }

  return (
    <>
      <PageActions title='Appearance' />
      <Card>
        <CardContent>
          <FormControl>
            <FormLabel id='theme-selection-label'>Theme</FormLabel>
            <RadioGroup
              aria-labelledby='theme-selection-label'
              value={storedMode ?? 'system'}
              onChange={handleChange}
            >
              <FormControlLabel
                value='system'
                control={<Radio />}
                label='System'
              />
              <FormControlLabel
                value='light'
                control={<Radio />}
                label='Light'
              />
              <FormControlLabel
                value='dark'
                control={<Radio />}
                label='Dark'
              />
            </RadioGroup>
          </FormControl>
        </CardContent>
      </Card>
    </>
  )
}
