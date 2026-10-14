import {
  Alert,
  Box,
  Card,
  CardContent,
  Skeleton,
  Typography,
} from '@mui/material'
import {Theme} from '@mui/material/styles'
import {useQuery} from '@tanstack/react-query'
import {useState} from 'react'

import {getProjectReadmeOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import ShowMoreButton from '../../components/buttons/ShowMoreButton'
import Markdown from '../../components/markdown/Markdown'

type ProjectReadmePanelProps = {
  projectId: string
  canWrite: boolean
}

const README_TOGGLE_LINE_LIMIT = 10
const COLLAPSED_MAX_HEIGHT = 200

/** The project's README content shown on the project overview. */
export default function ProjectReadmePanel({
  projectId,
  canWrite,
}: ProjectReadmePanelProps) {
  if (!canWrite) return null

  return <ProjectReadmePanelContent projectId={projectId} />
}

function ProjectReadmePanelContent({projectId}: {projectId: string}) {
  const api = useApi()
  const [expanded, setExpanded] = useState(true)
  const {
    data: readme,
    error,
    isLoading,
  } = useQuery(getProjectReadmeOptions(api, projectId))
  const showToggle =
    (readme?.split(/\r?\n/).length ?? 0) > README_TOGGLE_LINE_LIMIT
  const collapsed = showToggle && !expanded

  return (
    <Card data-testid='project-about-panel' sx={{mt: 4}}>
      <CardContent>
        <Typography variant='h3'>Readme</Typography>
        {isLoading ? (
          <Skeleton variant='rounded' height={300} sx={{mt: 1}} />
        ) : error ? (
          <Alert severity='error' sx={{mt: 1}}>
            {error.message}
          </Alert>
        ) : readme === null ? (
          <Typography color='text.secondary' sx={{mt: 1}}>
            You can add a readme by uploading a README.md file to the project
          </Typography>
        ) : readme ? (
          <>
            <Box
              sx={(theme: Theme) => ({
                mt: 1,
                overflow: 'hidden',
                position: 'relative',
                ...(collapsed && {
                  maxHeight: COLLAPSED_MAX_HEIGHT,
                  '&::after': {
                    background: `linear-gradient(transparent, ${theme.palette.background.paper})`,
                    bottom: 0,
                    content: '""',
                    height: '4rem',
                    left: 0,
                    pointerEvents: 'none',
                    position: 'absolute',
                    right: 0,
                  },
                }),
              })}
            >
              <Markdown content={readme} />
            </Box>
            {showToggle && (
              <ShowMoreButton
                expanded={expanded}
                onToggle={setExpanded}
                sx={{mt: 1}}
              />
            )}
          </>
        ) : null}
      </CardContent>
    </Card>
  )
}
