import Text, {TextProps} from './Text'

/**
 * A format for ids.
 */
export default function Id(props: TextProps) {
  return <Text {...props} displayStringProps={{variant: 'monospace'}} />
}
