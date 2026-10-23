import {
  Box,
  Button,
  Checkbox,
  Divider,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material'
import {MouseEvent, useId, useState} from 'react'

import {usePreviewToggle} from '../../components/archive/PreviewButton'
import {ArrowDropDownIcon, TuneIcon} from '../../components/misc/icons'
import {usePermissions} from '../../hooks/usePermissions'
import {PermissionsData} from '../../utils/permissions'
import useEntry from './EntryContext'
import useTechnicalViewToggle from './useTechnicalViewToggle'

export default function EntryViewMenu({showLayout}: {showLayout: boolean}) {
  const {index, layout, matchingLayouts, setLayout} = useEntry()
  const {canWrite} = usePermissions(index as unknown as PermissionsData)
  const writable = canWrite && index.parser_name === 'parsers/archive'
  const {technicalView, onTechnicalViewToggle} = useTechnicalViewToggle()
  const {preview, togglePreview} = usePreviewToggle()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const id = useId()
  const open = Boolean(anchorEl)
  const isPreviewActive = Boolean(writable && preview)
  const activeLabels = [
    technicalView && 'Technical view',
    isPreviewActive && 'Preview',
  ].filter(Boolean)
  const tooltipTitle =
    activeLabels.length > 0
      ? `View options (${activeLabels.join(', ')})`
      : 'View options'

  return (
    <>
      <Tooltip title={tooltipTitle}>
        <Button
          id={`${id}-button`}
          variant='outlined'
          size='small'
          aria-label='View options'
          aria-haspopup='menu'
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={(event: MouseEvent<HTMLButtonElement>) =>
            setAnchorEl(event.currentTarget)
          }
          sx={{
            minWidth: {xs: 44, sm: 'auto'},
            height: 32,
            px: {xs: 0.75, sm: 1.5},
            py: 0.5,
            display: 'inline-flex',
            alignItems: 'center',
            gap: {xs: 0.75, sm: 1},
          }}
        >
          <TuneIcon fontSize='small' />
          <Box component='span' sx={{display: {xs: 'none', sm: 'inline'}}}>
            View
          </Box>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            <Box
              component='span'
              aria-hidden='true'
              data-testid='technical-view-dot'
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: technicalView ? 'primary.main' : 'action.disabled',
                opacity: technicalView ? 1 : 0.35,
                transition: 'all 0.15s ease-in-out',
              }}
            />
            {writable && (
              <Box
                component='span'
                aria-hidden='true'
                data-testid='preview-dot'
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: isPreviewActive ? 'primary.main' : 'action.disabled',
                  opacity: isPreviewActive ? 1 : 0.35,
                  transition: 'all 0.15s ease-in-out',
                }}
              />
            )}
          </Box>
          <ArrowDropDownIcon
            sx={{
              display: {xs: 'none', sm: 'inline-block'},
              fontSize: 18,
              ml: -0.25,
            }}
          />
        </Button>
      </Tooltip>
      <Menu
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        onClick={(event) => event.stopPropagation()}
        anchorOrigin={{vertical: 'bottom', horizontal: 'right'}}
        transformOrigin={{vertical: 'top', horizontal: 'right'}}
        slotProps={{
          list: {
            id,
            'aria-labelledby': `${id}-button`,
          },
          paper: {
            sx: {
              minWidth: 200,
              maxWidth: 'calc(100vw - 32px)',
            },
          },
        }}
      >
        {showLayout && <ListSubheader>Layout</ListSubheader>}
        {showLayout &&
          matchingLayouts.map((matchingLayout) => (
            <MenuItem
              key={matchingLayout.id}
              role='menuitemradio'
              aria-checked={matchingLayout.id === layout.id}
              selected={matchingLayout.id === layout.id}
              onClick={() => {
                setLayout(matchingLayout.id)
                setAnchorEl(null)
              }}
            >
              {matchingLayout.label}
            </MenuItem>
          ))}
        {showLayout && <Divider />}
        <ListSubheader>Display</ListSubheader>
        <MenuItem
          role='menuitemcheckbox'
          aria-checked={technicalView}
          onClick={onTechnicalViewToggle}
        >
          <Checkbox
            size='small'
            checked={technicalView}
            readOnly
            tabIndex={-1}
            aria-hidden='true'
            sx={{p: 0, mr: 1, pointerEvents: 'none'}}
          />
          <ListItemText>Technical view</ListItemText>
        </MenuItem>
        {writable && (
          <MenuItem
            role='menuitemcheckbox'
            aria-checked={preview}
            onClick={togglePreview}
          >
            <Checkbox
              size='small'
              checked={preview}
              readOnly
              tabIndex={-1}
              aria-hidden='true'
              sx={{p: 0, mr: 1, pointerEvents: 'none'}}
            />
            <ListItemText>Preview</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </>
  )
}
