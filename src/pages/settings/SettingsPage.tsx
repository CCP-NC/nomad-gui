import {Box} from '@mui/system'
import {Outlet} from '@tanstack/react-router'

import {ProfileIcon, StyleIcon, TokenIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader, PageHeaderValueTitle} from '../../components/page/PageHeader'
import PageTree, {PageTreeItem} from '../../components/page/PageTree'

export default function SettingsPage() {
  const basePath = `/settings`
  const tokensPath = `${basePath}/tokens`
  const appearancePath = `${basePath}/appearance`

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='User Settings' />}
        subtitle='Settings related to your user account.'
      />
      <PageContent>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'flex-start',
            flexDirection: {xs: 'column', md: 'row'},
          }}
        >
          <Box sx={{mt: 1.5, width: {xs: '100%', md: 240}, flexShrink: 0}}>
            <PageTree defaultExpandedItems={['settings']}>
              <PageTreeItem
                icon={<ProfileIcon />}
                itemId='profile'
                href={basePath}
                label='Profile'
              />
              <PageTreeItem
                icon={<TokenIcon />}
                itemId='tokens'
                href={tokensPath}
                label='Tokens'
              />
              <PageTreeItem
                icon={<StyleIcon />}
                itemId='appearance'
                href={appearancePath}
                label='Appearance'
              />
            </PageTree>
          </Box>
          <Box sx={{flexGrow: 1, minWidth: 0}}>
            <Outlet />
          </Box>
        </Box>
      </PageContent>
    </Page>
  )
}
