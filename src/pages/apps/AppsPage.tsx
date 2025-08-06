import {
  Alert,
  Box,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import {useMemo} from 'react'
import {memo} from 'react'

import {PinIcon, SearchIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {AppModel, useApps} from '../../hooks/useApp'
import usePinned from '../../hooks/usePinned'
import AppCard from './AppCard'
import AppCategory, {AppCategoryProps} from './AppCategory'

const AppsPage = memo(function AppsPage() {
  const [pinnedApps, togglePinnedApp] = usePinned('apps')
  const {apps, error} = useApps()

  // Here we pre-construct a map of app categories
  const categories = useMemo<(AppCategoryProps & {items: AppModel[]})[]>(() => {
    if (!apps) {
      return []
    }
    const categories: {
      [key: string]: AppCategoryProps & {items: AppModel[]}
    } = {}
    Object.values(apps).forEach((app) => {
      if (!categories[app.category]) {
        categories[app.category] = {title: app.category, items: []}
      }
      categories[app.category].items.push(app)
    })
    return Object.values(categories)
  }, [apps])

  const pinnedAvailableApps = pinnedApps?.filter((id) => !!apps?.[id])

  return (
    <Page>
      <Typography variant='h1'>Apps</Typography>
      {error && <Alert severity='error'>{error}</Alert>}
      {apps && (
        <>
          <Stack direction='row' spacing={2} alignItems='center'>
            <Box sx={{flexGrow: 1}} />
            <TextField
              sx={{flexBasis: 300}}
              size='small'
              placeholder='Search…'
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position='start'>
                      <SearchIcon />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Stack>
          <Box mb={3} />
          <Stack spacing={4}>
            {pinnedAvailableApps?.length ? (
              <AppCategory title='Pinned' icon={<PinIcon />}>
                {pinnedAvailableApps.map((id) => (
                  <AppCard
                    key={id}
                    app={apps[id]}
                    pinned={true}
                    onPin={() => togglePinnedApp(id)}
                  />
                ))}
              </AppCategory>
            ) : null}
            {categories.map((category) => (
              <AppCategory key={category.title} {...category}>
                {category.items.map((app) => (
                  <AppCard
                    key={app.id}
                    app={app}
                    pinned={pinnedApps?.includes?.(app.id as string)}
                    onPin={() => togglePinnedApp(app.id as string)}
                  />
                ))}
              </AppCategory>
            ))}
          </Stack>
        </>
      )}
    </Page>
  )
})

export default AppsPage
