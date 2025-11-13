import {useMemo} from 'react'

import {useChangedArchives} from '../../components/archive/useArchive'
import NavItem from '../../components/navigation/NavItem'
import useSelect from '../../components/navigation/useSelect'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'

type UnsavedChangesNavProps = {
  projectId?: string
}

export default function UnsavedChangesNav({projectId}: UnsavedChangesNavProps) {
  const {isPage} = useSelect()
  const changedArchives = useChangedArchives()
  const {url} = useRoute()
  const relevantChangedArchives = useMemo(() => {
    if (!projectId) {
      return changedArchives
    }
    return changedArchives.filter((archive) => {
      return archive.entry.upload_id === projectId
    })
  }, [projectId, changedArchives])

  if (!isPage) {
    return ''
  }

  if (relevantChangedArchives.length === 0) {
    return ''
  }

  return (
    <NavItem
      expandable
      expanded
      label={'Entries with unsaved changes'}
      badge={{badgeContent: relevantChangedArchives.length, color: 'error'}}
    >
      {relevantChangedArchives
        .filter((archive) => {
          return archive.entry.entry_id && archive.entry.upload_id
        })
        .map((archive, index) => (
          <NavItem
            key={archive.entry.entry_id || index}
            variant='treeNode'
            label={
              archive.entry.mainfile_path ||
              archive.entry.entry_id ||
              'Unknown name'
            }
            component={Link}
            to={url({
              path: `/projects/${archive.entry.upload_id}/entries/${archive.entry.entry_id}`,
            })}
          />
        ))}
    </NavItem>
  )
}
