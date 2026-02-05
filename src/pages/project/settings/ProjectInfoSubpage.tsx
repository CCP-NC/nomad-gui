import {Button, CircularProgress} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useState} from 'react'

import {getProjectQuery} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {InfoIcon} from '../../../components/misc/icons'
import {PageActions} from '../../../components/page/PageActions'
import ProjectInfo from '../../../components/projectSettings/ProjectInfo'
import {Route as projectRoute} from '../../../routes/projects/$projectId'

export default function ProjectInfoSubpage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))

  const {main_author, upload_name: originalProjectName} = data
  const [projectName, setProjectName] = useState(originalProjectName)
  const [loading, setLoading] = useState(false)

  const handleSaveSettings = async () => {
    if (!api) return

    setLoading(true)

    const edit: Record<string, unknown> = {
      metadata: {
        upload_name: projectName,
      },
    }

    try {
      await api.post(`uploads/${projectId}/edit`, edit, undefined)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PageActions
        icon={<InfoIcon color='primary' />}
        title='Project Info'
        primaryActions={
          <Button
            onClick={handleSaveSettings}
            variant='contained'
            color='primary'
            disabled={loading}
            startIcon={
              loading ? <CircularProgress color='inherit' size={20} /> : null
            }
          >
            {loading ? 'Saving...' : 'Save'}
          </Button>
        }
      />
      <ProjectInfo
        projectName={projectName || ''}
        onProjectNameChange={(updatedProjectName) =>
          setProjectName(updatedProjectName)
        }
        owner={main_author?.name || ''}
        projectId={projectId || ''}
      />
    </>
  )
}
