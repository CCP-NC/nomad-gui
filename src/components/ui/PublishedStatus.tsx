import TextValue from '../values/TextValue'
import ValueControl from '../values/ValueControl'

/**
 * Props for the PublishedStatus component.
 */
interface PublishedStatusProps {
  published?: boolean
  with_embargo?: boolean
}

/**
 * A component to display the publication status and embargo status of content.
 */
export default function PublishedStatus({
  published,
  with_embargo,
}: PublishedStatusProps) {
  const title = published ? 'PUBLISHED' : 'UNPUBLISHED'
  return (
    <ValueControl value={with_embargo ? 'EMBARGO' : title}>
      <TextValue />
    </ValueControl>
  )
}
