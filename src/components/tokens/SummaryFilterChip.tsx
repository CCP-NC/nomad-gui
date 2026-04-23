import {Box, Chip} from '@mui/material'

type SummaryFilterChipProps = {
  label: string
  value?: number
  selected: boolean
  onClick: () => void
}

/**
 * Toolbar filter chip for PAT summaries.
 * Displayed counts are capped at "99+".
 */
export default function SummaryFilterChip({
  label,
  value,
  selected,
  onClick,
}: SummaryFilterChipProps) {
  const displayValue =
    typeof value === 'number' ? (value > 99 ? '99+' : String(value)) : null

  return (
    <Chip
      clickable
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
