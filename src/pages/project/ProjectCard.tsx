import {useNavigate} from '@tanstack/react-router'

import InfoCard from '../../components/cards/InfoCard'
import {ProjectIcon} from '../../components/misc/icons'
import {formatRelativeDate} from '../../utils/utils'

export type Project = {
  url: string
  name: string
  lastVisited: Date
}

export default function ProjectCard({project}: {project: Project}) {
  const navigate = useNavigate()

  return (
    <InfoCard
      height={145}
      title={project.name || `Unnamed Project`}
      description={`Accessed ${formatRelativeDate(project.lastVisited)}`}
      avatar={<ProjectIcon sx={{fontSize: '30px', color: 'primary.main'}} />}
      onClick={() => navigate({to: project.url, search: {}})}
    />
  )
}
