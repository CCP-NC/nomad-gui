import {memo} from 'react'

import styles from './TableText.module.css'

export type TableTextProps = {
  value?: string | number | null
  title?: string
  placeholder?: string
}

/**
 * Lightweight read-only text for dense tables.
 *
 * This intentionally does not use the editable value primitives. Those
 * primitives are useful for archive/value editing, but their form-control,
 * debounce, tooltip, and resize-observer behavior is unnecessary for an
 * ordinary table cell.
 */
const TableText = memo(function TableText({
  value,
  title,
  placeholder = '',
}: TableTextProps) {
  const text = value == null ? '' : String(value)
  const className = `${styles.root} ${text ? '' : styles.italic}`

  return (
    <span className={className} title={title ?? (text || undefined)}>
      {text || placeholder}
    </span>
  )
})

TableText.displayName = 'TableText'

export default TableText
