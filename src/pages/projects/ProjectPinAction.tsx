import PinButton from '../../components/buttons/PinButton'

export function ProjectPinAction({
  pinned,
  onPin,
  projectName,
}: {
  pinned?: boolean
  onPin?: () => void
  projectName?: string
}) {
  return (
    <PinButton
      pinned={pinned}
      onPin={onPin}
      itemLabel='project'
      itemName={projectName}
    />
  )
}
