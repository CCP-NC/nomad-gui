import {Box, IconButton, Typography} from '@mui/material'
import {Theme} from '@mui/system'
import {Link, useNavigate} from '@tanstack/react-router'
import {useState} from 'react'

import {
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
} from '../../utils/metainfo'
import {assert} from '../../utils/utils'
import {ArchiveProperty} from '../archive/useArchive'
import {AddCircleIcon, RemoveIcon} from '../misc/icons'
import NavItem, {isNavItemActionTarget} from '../navigation/NavItem'
import Pagination from '../page/CustomPagination'
import {SubSectionData} from './SubSectionNavEditor'
import {getSubSectionLabel} from './subSectionLabel'

interface SubsectionListProps {
  label: string
  editable?: boolean
  forceExpand?: boolean
  sectionPath: string
  getArchiveRoute: (archivePath: string) => string
  schemaButton: React.ReactNode
  handleAdd: (event: React.MouseEvent<HTMLElement>, path: string) => void
  handleRemove: (
    event: React.MouseEvent<HTMLSpanElement>,
    index?: number,
  ) => void
  expanded: boolean
  setHovered: (hovered: boolean) => void
  property: ArchiveProperty<SubSectionData, SubSectionDefinition>
  handleExpand: () => void
  cancelArchivePrefetch: (archivePath: string) => void
  prefetchArchive: (archivePath: string) => void
}
const SubsectionList = ({
  forceExpand,
  editable,
  label,
  sectionPath,
  getArchiveRoute,
  schemaButton,
  handleAdd,
  handleRemove,
  expanded,
  setHovered,
  handleExpand,
  property,
  cancelArchivePrefetch,
  prefetchArchive,
}: SubsectionListProps) => {
  const {value, path} = property
  assert(value === undefined || Array.isArray(value))
  const navigate = useNavigate()
  const subSections = value || []
  const newSectionPath = `${sectionPath}/${subSections.length}`
  const empty = subSections.length === 0
  const pageSize = 10
  const initialPage = 0
  const storageKey = `pagination:${sectionPath}`

  let itemSectionDef: SectionDefinition | undefined
  try {
    itemSectionDef = property.getDefinition()?.sub_section
  } catch {
    itemSectionDef = undefined
  }

  const [currentPage, setCurrentPageState] = useState(() => {
    const stored = sessionStorage.getItem(storageKey)
    return stored !== null ? Number(stored) : initialPage
  })

  const setCurrentPage = (page: number) => {
    sessionStorage.setItem(storageKey, String(page))
    setCurrentPageState(page)
  }

  return (
    <Box
      onMouseEnter={(event: React.MouseEvent<HTMLElement>) => {
        setHovered(true)
        if (!empty && !isNavItemActionTarget(event)) {
          prefetchArchive(sectionPath)
          if (subSections.length === 1) {
            prefetchArchive(`${path}/0`)
          }
        }
      }}
      onMouseLeave={(event: React.MouseEvent<HTMLElement>) => {
        setHovered(false)
        if (!empty && !isNavItemActionTarget(event)) {
          cancelArchivePrefetch(sectionPath)
          if (subSections.length === 1) {
            cancelArchivePrefetch(`${path}/0`)
          }
        }
      }}
      onFocus={(event: React.FocusEvent<HTMLElement>) => {
        setHovered(true)
        if (!empty && !isNavItemActionTarget(event)) {
          prefetchArchive(sectionPath)
          if (subSections.length === 1) {
            prefetchArchive(`${path}/0`)
          }
        }
      }}
      onBlur={(event: React.FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setHovered(false)
        }
        if (!empty && !isNavItemActionTarget(event)) {
          cancelArchivePrefetch(sectionPath)
          if (subSections.length === 1) {
            cancelArchivePrefetch(`${path}/0`)
          }
        }
      }}
    >
      <NavItem
        disabled={empty}
        label={label}
        variant='wide'
        expandable
        expanded={empty ? false : forceExpand || expanded}
        onToggle={handleExpand}
        onSelect={
          subSections.length == 1
            ? () => {
                navigate({to: getArchiveRoute(`${path}/0`)})
              }
            : handleExpand
        }
        actions={
          <>
            {schemaButton}
            {editable && (
              <IconButton
                size='small'
                onClick={(event: React.MouseEvent<HTMLElement>) =>
                  handleAdd(event, newSectionPath)
                }
                data-testid={`${sectionPath}-add-subsection-button`}
                aria-label={`Add ${label} subsection`}
                tabIndex={0}
              >
                <AddCircleIcon />
              </IconButton>
            )}
          </>
        }
      >
        {(forceExpand || expanded) && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 0,
              marginBottom: 0,
            }}
          >
            {empty ? (
              <Typography
                sx={(theme: Theme) => ({
                  marginLeft: 6,
                  fontStyle: 'italic',
                  color: theme.palette.action.disabled,
                })}
              >
                empty
              </Typography>
            ) : (
              <>
                {subSections
                  .slice(currentPage * pageSize, (currentPage + 1) * pageSize)
                  .map((subSection, index) => (
                    <Box
                      key={currentPage * pageSize + index}
                      onMouseEnter={(event: React.MouseEvent<HTMLElement>) => {
                        if (!isNavItemActionTarget(event)) {
                          prefetchArchive(
                            `${path}/${currentPage * pageSize + index}`,
                          )
                        }
                      }}
                      onMouseLeave={(event: React.MouseEvent<HTMLElement>) => {
                        if (!isNavItemActionTarget(event)) {
                          cancelArchivePrefetch(
                            `${path}/${currentPage * pageSize + index}`,
                          )
                        }
                      }}
                      onFocus={(event: React.FocusEvent<HTMLElement>) => {
                        if (!isNavItemActionTarget(event)) {
                          prefetchArchive(
                            `${path}/${currentPage * pageSize + index}`,
                          )
                        }
                      }}
                      onBlur={(event: React.FocusEvent<HTMLElement>) => {
                        if (!isNavItemActionTarget(event)) {
                          cancelArchivePrefetch(
                            `${path}/${currentPage * pageSize + index}`,
                          )
                        }
                      }}
                    >
                      <NavItem
                        variant='wide'
                        label={
                          getSubSectionLabel(subSection, itemSectionDef) ||
                          `${currentPage * pageSize + index}`
                        }
                        expandable={false}
                        expanded={false}
                        component={Link}
                        to={getArchiveRoute(
                          `${path}/${currentPage * pageSize + index}`,
                        )}
                        actions={
                          editable && (
                            <IconButton
                              size='small'
                              onClick={(
                                event: React.MouseEvent<HTMLButtonElement>,
                              ) =>
                                handleRemove(
                                  event,
                                  currentPage * pageSize + index,
                                )
                              }
                              data-testid={`${sectionPath}-${currentPage * pageSize + index}-remove-subsection-button`}
                              aria-label={`Remove ${
                                getSubSectionLabel(subSection, itemSectionDef) ||
                                `${label} ${currentPage * pageSize + index}`
                              } subsection`}
                              tabIndex={0}
                            >
                              <RemoveIcon />
                            </IconButton>
                          )
                        }
                        sx={{
                          '& .NavItem-button': {
                            paddingLeft: 5,
                          },
                        }}
                      />
                    </Box>
                  ))}
                {subSections.length > pageSize && (
                  <Pagination
                    nestedLevel={1}
                    pagination={{
                      page: currentPage + 1,
                      page_size: pageSize,
                      total: subSections.length,
                      order: 'asc',
                    }}
                    items={subSections.length}
                    loadPage={(page) => setCurrentPage(page - 1)}
                    baseTestId={`${sectionPath}-subsection-list`}
                  />
                )}
              </>
            )}
          </Box>
        )}
      </NavItem>
    </Box>
  )
}

export default SubsectionList
