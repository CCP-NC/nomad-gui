import {Box, IconButton, Typography} from '@mui/material'
import {Theme} from '@mui/system'
import {Link, useNavigate} from '@tanstack/react-router'
import {useState} from 'react'

import {SubSection as SubSectionDefinition} from '../../utils/metainfo'
import {assert} from '../../utils/utils'
import {ArchiveProperty} from '../archive/useArchive'
import {AddCircleIcon, RemoveIcon} from '../misc/icons'
import NavItem from '../navigation/NavItem'
import Pagination from '../page/CustomPagination'
import {SubSectionData} from './SubSectionNavEditor'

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
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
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
                    <NavItem
                      key={currentPage * pageSize + index}
                      variant='wide'
                      label={
                        (subSection.label as string) ||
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
