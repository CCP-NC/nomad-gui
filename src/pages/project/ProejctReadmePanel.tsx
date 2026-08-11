import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material'
import {Theme} from '@mui/material/styles'
import {useQuery} from '@tanstack/react-query'
import {useState} from 'react'

import {getProjectReadmeOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import ShowMoreButton from '../../components/buttons/ShowMoreButton'
import Markdown from '../../components/markdown/Markdown'

type ProejctReadmePanelProps = {
  projectId: string
  hasReadme: boolean
}

const README_TOGGLE_LINE_LIMIT = 10

/** The project's README content shown on the project overview. */
export default function ProejctReadmePanel({
  projectId,
  hasReadme,
}: ProejctReadmePanelProps) {
  const api = useApi()
  const [expanded, setExpanded] = useState(true)
  const {data: readme, isLoading} = useQuery({
    ...getProjectReadmeOptions(api, projectId),
    enabled: hasReadme,
  })

  const showToggle =
    (readme?.split(/\r?\n/).length ?? 0) > README_TOGGLE_LINE_LIMIT

  return (
    <Card data-testid='project-about-panel' sx={{mt: 4}}>
      <CardContent>
        <Typography variant='h3'>Readme</Typography>
        {hasReadme ? (
          <Stack spacing={1}>
            <Box
              sx={{
                mt: 1,
                maxHeight: expanded ? undefined : 200,
                overflow: 'hidden',
                position: 'relative',
                ...(!expanded &&
                  showToggle && {
                    '&::after': {
                      background: (theme: Theme) =>
                        `linear-gradient(transparent, ${theme.palette.background.paper})`,
                      bottom: 0,
                      content: '""',
                      height: '4rem',
                      left: 0,
                      pointerEvents: 'none',
                      position: 'absolute',
                      right: 0,
                    },
                  }),
              }}
            >
              {readme ? (
                <Markdown content={readme} />
              ) : isLoading ? (
                <CircularProgress size={24} />
              ) : null}
            </Box>
            {showToggle && (
              <ShowMoreButton
                expanded={expanded}
                onToggle={setExpanded}
                sx={{alignSelf: 'flex-start'}}
              />
            )}
          </Stack>
        ) : (
          <Typography color='text.secondary' sx={{mt: 1}}>
            You can add a readme by uploading a README.md file to the project
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}
