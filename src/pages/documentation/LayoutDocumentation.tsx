import {Typography} from '@mui/material'
import Grid from '@mui/material/Unstable_Grid2/Grid2'
import {useMemo, useState} from 'react'

import SectionEditor from '../../components/editor/SectionEditor'
import {LayoutItem} from '../../components/layout/Layout'
import Page, {PageTitle} from '../../components/page/Page'
import Value from '../../components/values/containers/Value'
import JSONData from '../../components/values/primitives/JSONData'

export default function LayoutDocumentation() {
  const defaultData = useMemo(
    () => ({
      voltage: 120,
    }),
    [],
  )
  const [data, setData] = useState(defaultData)

  const defaultLayout = useMemo(
    () =>
      ({
        type: 'quantity',
        property: 'voltage',
        label: 'Voltage',
        editable: true,
        unit: 'V',
        component: {
          Numeral: {},
          Unit: {},
          CopyToClipboard: {},
        },
      } as LayoutItem),
    [],
  )
  const [layout, setLayout] = useState(defaultLayout)

  return (
    <Page>
      <PageTitle>Layout Documentation</PageTitle>
      <Grid container spacing={2}>
        <Grid xs={4}>
          <Typography variant='h3'>Final appearance</Typography>
        </Grid>
        <Grid xs={4}>
          <Typography variant='h3'>Layout specification</Typography>
        </Grid>
        <Grid xs={4}>
          <Typography variant='h3'>Data</Typography>
        </Grid>
        <Grid xs={4}>
          <SectionEditor data={data} layout={layout} loading={false} />
        </Grid>
        <Grid xs={4}>
          <Value
            editable
            fullWidth
            helperText='press shift+enter'
            value={layout}
            onChange={setLayout}
          >
            <JSONData />
          </Value>
        </Grid>
        <Grid xs={4}>
          <Value
            editable
            fullWidth
            helperText='press shift+enter'
            value={data}
            onChange={setData}
          >
            <JSONData />
          </Value>
        </Grid>
      </Grid>
    </Page>
  )
}
