import RouterMessage from './RouterMessage'

export default function NotFound() {
  return (
    <RouterMessage
      title='Route not found'
      message='Could not find the provided route.'
    />
  )
}
