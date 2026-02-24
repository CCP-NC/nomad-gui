import {ENV} from '../../../utils/env'
import useArchive from '../../archive/useArchive'
import {QuantitySelectOptions} from '../../navigation/useSelect'
import Reference, {DynamicReferenceProps, ReferenceProps} from './Reference'

export type QuantityReferenceProps = ReferenceProps & {
  quantityDefinition: string
}

export type DynamicQuantityReferenceProps = DynamicReferenceProps & {
  quantityDefinition: string
}

/**
 * A primitive for displaying and editing references to quantities.
 */
export default function QuantityReference({
  quantityDefinition,
  ...props
}: QuantityReferenceProps) {
  const archive = useArchive()

  const selectOptions = {
    entity: 'quantity',
    quantityDefinition,
  } satisfies QuantitySelectOptions

  const initialPath = `${ENV.API_URL?.replace(/\/+$/, '')}/uploads/${archive?.entry?.upload_id}/archive/${archive?.entry?.entry_id}`

  return (
    <Reference<QuantitySelectOptions>
      {...props}
      initialPath={initialPath}
      selectOptions={selectOptions}
    />
  )
}
