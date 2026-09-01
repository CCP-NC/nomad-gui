import {
  Box,
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  CardHeader,
  Typography,
} from '@mui/material'
import {MouseEvent, useState} from 'react'

import ShowMoreButton from '../../components/buttons/ShowMoreButton'
import Markdown from '../../components/markdown/Markdown'
import DisplayString from '../../components/values/utils/DisplayString'

const DESCRIPTION_PREVIEW_LIMIT = 100

type ExampleProjectProps = {
  title: string
  description: string
  selected: boolean
  onSelect: () => void
}

const ExampleProject = ({
  title,
  description,
  selected,
  onSelect,
}: ExampleProjectProps) => {
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)
  const normalizedDescription = description
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/^\s{4,}/, ''))
    .join('\n')
    .trim()
  const descriptionIsLong =
    normalizedDescription.length > DESCRIPTION_PREVIEW_LIMIT

  return (
    <Card
      variant='outlined'
      sx={{
        height: '100%',
        minHeight: 180,
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        borderColor: selected ? 'primary.main' : 'divider',
        borderWidth: 2,
        '&:hover': {backgroundColor: 'action.hover'},
      }}
    >
      <CardActionArea
        aria-pressed={selected}
        disableRipple
        onClick={onSelect}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          alignItems: 'stretch',
          '& .MuiCardActionArea-focusHighlight': {display: 'none'},
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: '-2px',
          },
        }}
      >
        <CardHeader
          title={
            descriptionExpanded ? (
              <Typography variant='h3' sx={{overflowWrap: 'anywhere'}}>
                {title}
              </Typography>
            ) : (
              <DisplayString variant='h3' lines={2}>
                {title}
              </DisplayString>
            )
          }
          sx={{pb: 1, '& .MuiCardHeader-content': {minWidth: 0}}}
        />
        <CardContent
          sx={{
            pt: 0,
            pb: 1,
            flexGrow: 1,
          }}
        >
          <Box
            sx={
              !descriptionExpanded && descriptionIsLong
                ? {
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }
                : undefined
            }
          >
            <Markdown content={normalizedDescription} />
          </Box>
        </CardContent>
      </CardActionArea>
      {descriptionIsLong && (
        <CardActions onClick={onSelect} sx={{px: 2, pt: 0}}>
          <Box
            onClick={(event: MouseEvent<HTMLDivElement>) =>
              event.stopPropagation()
            }
          >
            <ShowMoreButton
              expanded={descriptionExpanded}
              onToggle={setDescriptionExpanded}
              label='Read more'
              expandedLabel='Show less'
            />
          </Box>
        </CardActions>
      )}
    </Card>
  )
}

export default ExampleProject
