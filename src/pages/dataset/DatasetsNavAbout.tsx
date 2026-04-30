import {Stack, Typography} from '@mui/material'

import NavAbout from '../../components/navigation/NavAbout'
import CopyToClipboardAction from '../../components/values/actions/CopyToClipboardAction'
import Value from '../../components/values/containers/Value'
import Text from '../../components/values/primitives/Text'
import {DatasetResponse} from '../../models/graphResponseModels'

export default function DatasetsNavAbout({
  datasets,
}: {
  datasets: DatasetResponse[]
}) {
  return (
    <NavAbout label='Datasets'>
      <Stack sx={{width: '100%'}}>
        {datasets ? (
          datasets.map((dataset) => (
            <Dataset key={dataset.dataset_id} dataset={dataset} />
          ))
        ) : (
          <Typography>no datasets</Typography>
        )}
      </Stack>
    </NavAbout>
  )
}

function Dataset({dataset}: {dataset: DatasetResponse}) {
  return (
    <>
      <Value value={dataset.dataset_name} label='Dataset name' fullWidth>
        <Text />
        <CopyToClipboardAction />
      </Value>
    </>
  )
}
