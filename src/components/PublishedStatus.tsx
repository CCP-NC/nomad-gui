import TextValue from './values/TextValue/TextValue'
import Value from './values/Value/Value'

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
    <Value value={with_embargo ? 'EMBARGO' : title}>
      <TextValue />
    </Value>
  )
}
