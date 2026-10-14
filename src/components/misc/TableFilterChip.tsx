import {Box, Chip} from '@mui/material'

type TableFilterChipProps = {
  label: string
  value?: number
  selected: boolean
  onClick: () => void
}

/**
 * Filter chip. Displayed counts are capped at "99+".
 */
export default function TableFilterChip({
  label,
  value,
  selected,
  onClick,
}: TableFilterChipProps) {
  const displayValue =
    typeof value === 'number' ? (value > 99 ? '99+' : String(value)) : null

  return (
    <Chip
      clickable
      aria-pressed={selected}
      size='small'
      color={selected ? 'primary' : 'default'}
      variant={selected ? 'filled' : 'outlined'}
      label={
        <Box
          component='span'
          sx={{display: 'inline-flex', alignItems: 'center', gap: 0.75}}
        >
          <Box component='span'>{label}</Box>
          {displayValue ? (
            <Box
              component='span'
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 20,
                height: 20,
                px: 0.5,
                borderRadius: '999px',
                backgroundColor: selected ? 'common.white' : 'action.selected',
                color: selected ? 'primary.main' : 'inherit',
                fontSize: '0.78rem',
                lineHeight: 1,
              }}
            >
              {displayValue}
            </Box>
          ) : null}
        </Box>
      }
      onClick={onClick}
      sx={{
        borderRadius: 10,
        whiteSpace: 'nowrap',
        height: 32,
        '& .MuiChip-label': {
          px: 1,
          fontSize: '0.9rem',
        },
      }}
    />
  )
}
