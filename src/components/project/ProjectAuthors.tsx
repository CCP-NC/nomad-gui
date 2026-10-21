import {Stack, Typography} from '@mui/material'

import {UploadResponse, UserResponse} from '../../models/graphResponseModels'
import {
  AtAGlanceDetailRow,
  AtAGlanceSectionHeader,
} from '../page/AtAGlancePanel'

function getUserDisplayName(user: UserResponse) {
  return user.name || user.email || 'Unnamed user'
}

/** The authors section of a project's or an entry's at-a-glance panel. */
export default function ProjectAuthors({project}: {project?: UploadResponse}) {
  const mainAuthor = project?.main_author
  const coauthors = project?.coauthors ?? []

  return (
    <Stack spacing={1}>
      <AtAGlanceSectionHeader title='Authors' />
      {mainAuthor && (
        <AtAGlanceDetailRow
          label='Main author'
          value={getUserDisplayName(mainAuthor)}
        />
      )}
      {coauthors.length > 0 && (
        <AtAGlanceDetailRow
          label='Co-authors'
          value={coauthors.map(getUserDisplayName)}
        />
      )}
      {!mainAuthor && !coauthors.length && (
        <Typography variant='body2'>—</Typography>
      )}
    </Stack>
  )
}
