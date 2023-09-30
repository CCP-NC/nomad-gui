import {Box, Checkbox, FormControlLabel, FormGroup, Link} from '@mui/material'
import React, {PropsWithChildren, useState} from 'react'
import Page from './Page'
import {Route} from '../../hooks/useRoute'
import {Link as WouterLink} from 'wouter'

export const pageExampleRoute: Route = {
  path: 'dev/page-example',
  component: PageExample,
}

function TallContent({children}: PropsWithChildren) {
  return (
    <>
      <Box>{children}</Box>
      <Box sx={{height: '110vh', marginTop: 2}}>Scroll down!</Box>
      <Box>The bottom.</Box>
    </>
  )
}

function PageExample() {
  const [nav, setNav] = useState(true)
  const [withSidebar, setWithSidebar] = useState(true)
  const [fullwith, setFullwidth] = useState(false)

  const createCheckbox = (
    value: boolean,
    setter: React.Dispatch<React.SetStateAction<boolean>>,
  ) => <Checkbox checked={value} onClick={() => setter((value) => !value)} />

  const sidebar = withSidebar && (
    <>This is the sidebar, it scrolls together with the page content.</>
  )
  const navigation = nav && (
    <TallContent>
      This is the navigation, it scrolls independent of the page.
    </TallContent>
  )

  return (
    <Page
      fullwidth={fullwith}
      sidebar={sidebar}
      navigation={navigation}
      title='Page example'
    >
      <TallContent>
        <p>
          This is the main content, it scrolls independently of the navigation
          and with the sidebar. Go back to the{' '}
          <Link component={WouterLink} href='Page'>
            Page docs.
          </Link>
        </p>
        <FormGroup row>
          <FormControlLabel
            control={createCheckbox(nav, setNav)}
            label='With navigation'
          />
          <FormControlLabel
            control={createCheckbox(withSidebar, setWithSidebar)}
            label='With extra right column'
          />
          <FormControlLabel
            control={createCheckbox(fullwith, setFullwidth)}
            label='Full width content'
          />
        </FormGroup>
      </TallContent>
    </Page>
  )
}
