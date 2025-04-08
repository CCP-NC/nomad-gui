import {
  Alert,
  Box,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import {useCallback, useEffect, useMemo} from 'react'
import {memo} from 'react'

import {Pin, Search} from '../../components/icons'
import Page from '../../components/page/Page'
import {AppModel, useApps} from '../../hooks/useApp'
import useStorage from '../../hooks/useStorage'
import AppCard from './AppCard'
import AppCategory, {AppCategoryProps} from './AppCategory'

const AppsPage = memo(function AppsPage() {
  const [pinned, setPinned] = useStorage<string[]>('global', 'pinned')
  const {apps, error} = useApps()

  useEffect(() => {
    return () => {
      // eslint-disable-next-line no-console
      console.log('AppsPage component unmounted')
    }
  }, [])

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

  const pinnedAvailable = pinned?.filter((id) => !!apps?.[id])

  const handlePin = useCallback(
    (id: string) => {
      setPinned((prev: string[]) => {
        const newValue = [...(prev || [])]
        const index = newValue.indexOf(id)
        if (index >= 0) {
          newValue.splice(index, 1)
        } else {
          newValue.push(id)
        }
        return newValue
      })
    },
    [setPinned],
  )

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
                      <Search />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Stack>
          <Box mb={3} />
          <Stack spacing={4}>
            {pinnedAvailable?.length ? (
              <AppCategory title='Pinned' icon={<Pin />}>
                {pinnedAvailable.map((id) => (
                  <AppCard
                    key={id}
                    app={apps[id]}
                    pinned={true}
                    onPin={() => handlePin(id)}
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
                    pinned={pinned?.includes?.(app.id as string)}
                    onPin={() => handlePin(app.id as string)}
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
