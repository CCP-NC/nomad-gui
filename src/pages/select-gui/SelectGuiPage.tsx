import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Container,
  FormControlLabel,
  Grid,
  Link,
  Typography,
} from '@mui/material'
import React, {useState} from 'react'

import useCookie from '../../hooks/useCookie'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {HistoryIcon, StyleIcon} from '../../components/misc/icons'
import {useRouter} from '@tanstack/react-router'
import {
  getGuiUrl,
  parseGuiHandoffHash,
  resolveGuiDestination,
} from '../../utils/guiUrls'
import {Route} from '../../routes/select-gui'

export default function SelectGuiPage() {
  const router = useRouter()
  const search = Route.useSearch()
  const [, updateCookie, deleteCookie] = useCookie('nomad_gui_pref')
  const [rememberChoice, setRememberChoice] = useState<boolean>(true)

  const handleSelect = (version: 'v1' | 'v2') => {
    if (rememberChoice) {
      updateCookie(version, {expires: 365, path: '/'})
    } else {
      deleteCookie()
    }

    // The proxy carries arbitrary nested paths in the fragment so reserved
    // characters such as '&' cannot be mistaken for selector parameters.
    const handoffHash =
      typeof window !== 'undefined' ? window.location.hash : ''
    const entryPath = parseGuiHandoffHash(handoffHash, 'entry-path')
    const filePath = parseGuiHandoffHash(handoffHash, 'file-path')
    const destinationSearch = {
      ...search,
      ...(entryPath !== undefined ? {entryPath} : {}),
      ...(filePath !== undefined ? {filePath} : {}),
    }
    const dests = resolveGuiDestination(router, destinationSearch)
    let targetUrl = version === 'v1' ? dests.v1Url : dests.v2Url

    if (typeof window !== 'undefined') {
      const url = new URL(targetUrl, window.location.origin)
      const params = new URLSearchParams(window.location.search)
      params.delete('destination')
      params.delete('entryId')
      params.delete('entryPath')
      params.delete('appId')
      params.delete('projectId')
      params.delete('filePath')
      params.delete('datasetId')
      params.delete('doi')
      params.delete('dashboardId')

      params.forEach((value, key) => {
        url.searchParams.set(key, value)
      })
      targetUrl = `${url.pathname}${url.search}${url.hash}`
    }

    window.location.assign(targetUrl)
  }

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='Welcome to NOMAD' />}
        subtitle='Please select which user interface experience you would like to use.'
      />
      <PageContent sx={{mt: 3, mb: 6}}>
        <Container maxWidth='md' disableGutters>
          <Grid container spacing={4}>
            {/* New GUI Card */}
            <Grid size={{xs: 12, md: 6}}>
              <Card
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  borderWidth: 2,
                  borderStyle: 'solid',
                  borderColor: 'primary.main',
                  boxShadow: 2,
                }}
              >
                <CardHeader
                  sx={{p: 3, pb: 1.5}}
                  avatar={<StyleIcon color='primary' sx={{fontSize: 36}} />}
                  title={
                    <Typography variant='h3' sx={{lineHeight: 1.2, mb: 0.5}}>
                      New GUI (Beta)
                    </Typography>
                  }
                  subheader={
                    <Typography variant='caption' color='text.secondary'>
                      v2.0 • Modernized Experience
                    </Typography>
                  }
                />
                <CardContent sx={{px: 3, py: 2, flexGrow: 1}}>
                  <Typography variant='body2' color='text.secondary' sx={{lineHeight: 1.6}}>
                    The redesigned NOMAD user interface focused on speed, flexible search tools, and interactive data visualization. Found an issue or have a question about the new GUI? Let us know on{' '}
                    <Link
                      href='https://discord.com/invite/Gyzx3ukUw8'
                      target='_blank'
                      rel='noopener noreferrer'
                    >
                      Discord
                    </Link>.
                  </Typography>
                  <Alert color='info' sx={{mt: 2, textAlign: 'left'}}>
                    Note that this is an early release of the new user interface. We are still working on a few features and additions.
                  </Alert>
                </CardContent>
                <Box sx={{p: 3, pt: 1}}>
                  <Button
                    variant='contained'
                    color='primary'
                    fullWidth
                    size='large'
                    onClick={() => handleSelect('v2')}
                    sx={{py: 1.2, fontWeight: 700}}
                  >
                    Launch New GUI
                  </Button>
                </Box>
              </Card>
            </Grid>

            {/* Classic GUI Card */}
            <Grid size={{xs: 12, md: 6}}>
              <Card
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                }}
              >
                <CardHeader
                  sx={{p: 3, pb: 1.5}}
                  avatar={<HistoryIcon color='action' sx={{fontSize: 36}} />}
                  title={
                    <Typography variant='h3' sx={{lineHeight: 1.2, mb: 0.5}}>
                      Classic GUI (v1)
                    </Typography>
                  }
                  subheader={
                    <Typography variant='caption' color='text.secondary'>
                      v1.0 • Legacy Interface
                    </Typography>
                  }
                />
                <CardContent sx={{px: 3, py: 2, flexGrow: 1}}>
                  <Typography variant='body2' color='text.secondary' sx={{lineHeight: 1.6}}>
                    The established legacy NOMAD interface for familiar repository access and traditional workflows.
                  </Typography>
                </CardContent>
                <Box sx={{p: 3, pt: 1}}>
                  <Button
                    variant='outlined'
                    color='primary'
                    fullWidth
                    size='large'
                    onClick={() => handleSelect('v1')}
                    sx={{py: 1.2, fontWeight: 700}}
                  >
                    Launch Classic GUI
                  </Button>
                </Box>
              </Card>
            </Grid>
          </Grid>

          {/* Footer Preference Option */}
          <Box sx={{mt: 5, textAlign: 'center'}}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={rememberChoice}
                  onChange={(e) => setRememberChoice(e.target.checked)}
                  color='primary'
                />
              }
              label='Remember my choice on this browser'
            />
            <Box sx={{mt: 2}}>
              <Typography variant='caption' color='text.secondary'>
                💡 You can change your preference anytime under <b>User Settings &gt; Appearance</b> or by visiting <code>{getGuiUrl(router, 'select-gui')}</code>.
              </Typography>
            </Box>
          </Box>
        </Container>
      </PageContent>
    </Page>
  )
}
