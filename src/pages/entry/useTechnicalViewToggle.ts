import {useState} from 'react'

import {useUserStorage} from '../../components/userStorage/useUserStorage'

export default function useTechnicalViewToggle() {
  const [technicalViewLocal, setTechnicalViewLocal] = useState(false)
  const [
    technicalViewPreference,
    setTechnicalViewPreference,
    ,
    storageEnabled,
  ] = useUserStorage<boolean>('entry.archive.technicalView')
  const technicalView = storageEnabled
    ? (technicalViewPreference ?? false)
    : technicalViewLocal
  const onTechnicalViewToggle = () => {
    return storageEnabled
      ? setTechnicalViewPreference((value) => !value)
      : setTechnicalViewLocal((value) => !value)
  }

  return {technicalView, onTechnicalViewToggle}
}
