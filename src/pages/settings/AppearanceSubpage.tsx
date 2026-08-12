import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material'
import {useRouter} from '@tanstack/react-router'

import {PageActions} from '../../components/page/PageActions'
import {ThemeSelector} from '../../components/theme/ThemeSelector'
import useCookie from '../../hooks/useCookie'
import {getGuiUrls} from '../../utils/guiUrls'

export default function AppearanceSubpage() {
  const router = useRouter()
  const [guiCookie, updateGuiCookie, deleteGuiCookie] =
    useCookie('nomad_gui_pref')
  const {v1Base, v2Base} = getGuiUrls(router)

  const handleGuiPrefChange = (_: React.ChangeEvent, value: string) => {
    if (value === 'ask') {
      deleteGuiCookie()
    } else {
      updateGuiCookie(value, {expires: 365, path: '/'})
    }
  }

  const handleSwitchToOldGui = () => {
    updateGuiCookie('v1', {expires: 365, path: '/'})
    window.location.href = v1Base
  }

  const currentGuiPref = guiCookie ?? 'ask'

  return (
    <>
      <PageActions title='Appearance' />
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <Typography variant='h6' gutterBottom>
              Theme
            </Typography>
            <ThemeSelector sx={{mt: 1}} />
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant='h6' gutterBottom>
              User Interface Preference
            </Typography>
            <FormControl component='fieldset' sx={{mt: 1}}>
              <FormLabel id='gui-pref-selection-label'>
                Default GUI when visiting <code>{v2Base}</code>
              </FormLabel>
              <RadioGroup
                aria-labelledby='gui-pref-selection-label'
                value={currentGuiPref}
                onChange={handleGuiPrefChange}
                sx={{mt: 1}}
              >
                <FormControlLabel
                  value='v2'
                  control={<Radio />}
                  label='New GUI (v2 - Beta)'
                />
                <FormControlLabel
                  value='v1'
                  control={<Radio />}
                  label='Classic GUI (v1)'
                />
                <FormControlLabel
                  value='ask'
                  control={<Radio />}
                  label='Ask every time (show selector page)'
                />
              </RadioGroup>
              <FormHelperText>
                This preference is saved in your browser cookies.
              </FormHelperText>
            </FormControl>

            <Divider sx={{my: 2.5}} />

            <Box>
              <Typography variant='subtitle2' gutterBottom>
                Quick Switch
              </Typography>
              <Button
                variant='outlined'
                color='secondary'
                onClick={handleSwitchToOldGui}
              >
                Switch to Classic GUI (v1) Now
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Stack>
    </>
  )
}
