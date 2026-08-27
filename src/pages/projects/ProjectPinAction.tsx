import PinButton from '../../components/buttons/PinButton'

export function ProjectPinAction({
  pinned,
  onPin,
}: {
  pinned?: boolean
  onPin?: () => void
}) {
  return <PinButton pinned={pinned} onPin={onPin} itemLabel='project' />
}
