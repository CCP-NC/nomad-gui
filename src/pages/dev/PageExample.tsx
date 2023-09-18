import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  Paper,
  Typography,
} from '@mui/material'
import React, {useState} from 'react'
import Page from '../../components/page/Page'

export default function PageExample() {
  const [nav, setNav] = useState(true)
  const [withSidebar, setWithSidebar] = useState(true)
  const [fullwith, setFullwidth] = useState(false)

  const createCheckbox = (
    value: boolean,
    setter: React.Dispatch<React.SetStateAction<boolean>>,
  ) => <Checkbox checked={value} onClick={() => setter((value) => !value)} />

  const content = (
    <div>
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint autem nam
      quibusdam praesentium! Deserunt consectetur amet sit ea perspiciatis iure
      sunt! Mollitia, quis eaque! Saepe ullam delectus cumque quos nesciunt
    </div>
  )

  const sidebar = withSidebar && content
  const navigation = nav && content

  return (
    <Page
      fullwidth={fullwith}
      sidebar={sidebar}
      navigation={navigation}
      title='Example page'
    >
      {content}
      <FormGroup>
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
      <Paper sx={{height: 3000, padding: 2}}>
        <Typography>very tall content</Typography>
      </Paper>
    </Page>
  )
}
