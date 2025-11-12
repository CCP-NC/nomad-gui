import {IconButton, Stack, SxProps, Tooltip} from '@mui/material'
import {DatePicker} from '@mui/x-date-pickers'
import {addSeconds, endOfDay, getUnixTime, isValid, subDays} from 'date-fns'
import {useEffect, useState} from 'react'

import {CopyIcon} from '../../components/misc/icons'
import config from '../../config'
import useApi from '../../hooks/useApi'

export default function AppTokenForm({sx}: {sx: SxProps}) {
  const [token, setToken] = useState<string>()
  const [dateValue, setDateValue] = useState<Date | null>(new Date())
  const api = useApi()

  const tokenLimit = config?.services?.app_token_max_expires_in ?? 48 * 60 * 60

  let maxDate: Date | undefined
  maxDate = subDays(addSeconds(new Date(), tokenLimit), 1)
  if (!isValid(maxDate)) maxDate = undefined

  useEffect(() => {
    if (!dateValue) return

    const expiresAt = endOfDay(dateValue)
    const expiresInS = getUnixTime(expiresAt) - getUnixTime(new Date())
    api
      ?.appToken(expiresInS)
      .then((result) => setToken(result.app_token))
      .catch(() => {
        setToken(undefined)
      })
  }, [api, dateValue])

  const handleDateChange = (value: Date | null) =>
    value && setDateValue(new Date(value))

  const handleCopyToken = () => token && navigator.clipboard.writeText(token)

  return (
    <>
      <Stack direction='row' alignItems='center' gap={1} sx={sx}>
        <DatePicker
          disablePast
          maxDate={maxDate}
          value={dateValue}
          format='yyyy-MM-dd'
          onChange={handleDateChange}
        />
        <Tooltip title='Copy token to clipboard'>
          <IconButton sx={{height: 'fit-contents'}} onClick={handleCopyToken}>
            <CopyIcon />
          </IconButton>
        </Tooltip>
      </Stack>
    </>
  )
}
