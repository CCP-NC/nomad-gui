import IconButton from '@mui/material/IconButton'
import FirstPageIcon from '@mui/icons-material/FirstPage'
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft'
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight'
import LastPageIcon from '@mui/icons-material/LastPage'
import {Link} from 'wouter'
import {useTableNavigation} from '../../hooks/useTableNavigation'
import {Box} from '@mui/material'

interface TablePaginationActionsProps {
  count: number
  page: number
  rowsPerPage: number
  onPageChange: (
    event: React.MouseEvent<HTMLButtonElement>,
    newPage: number,
  ) => void
}

export default function TablePaginationActions(
  props: TablePaginationActionsProps,
) {
  const {getPaginationChangeURL} = useTableNavigation()
  const {count, page, rowsPerPage} = props

  return (
    <Box sx={{flexShrink: 0, ml: 2.5}}>
      <IconButton
        component={Link}
        to={getPaginationChangeURL({pageIndex: 0, pageSize: rowsPerPage})}
        disabled={page === 0}
        aria-label='first page'
        title='Go to first page'
      >
        <FirstPageIcon />
      </IconButton>
      <IconButton
        component={Link}
        to={getPaginationChangeURL({
          pageIndex: page - 1,
          pageSize: rowsPerPage,
        })}
        disabled={page === 0}
        aria-label='previous page'
        title='Go to previous page'
      >
        <KeyboardArrowLeft />
      </IconButton>
      <IconButton
        component={Link}
        to={getPaginationChangeURL({
          pageIndex: page + 1,
          pageSize: rowsPerPage,
        })}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label='next page'
        title='Go to next page'
      >
        <KeyboardArrowRight />
      </IconButton>
      <IconButton
        component={Link}
        to={getPaginationChangeURL({
          pageIndex: Math.ceil(count / rowsPerPage) - 1,
          pageSize: rowsPerPage,
        })}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label='last page'
        title='Go to last page'
      >
        <LastPageIcon />
      </IconButton>
    </Box>
  )
}
