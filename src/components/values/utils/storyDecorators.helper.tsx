import {Box, Typography} from '@mui/material'
import {Parameters, StoryFn} from '@storybook/react'
import React, {useMemo, useState} from 'react'

import ContainerProps from '../containers/ContainerProps'
import PropsProvider from './PropsProvider'

export function baseDecorator(Story: StoryFn) {
  return (
    <Box
      sx={{
        width: 400,
        margin: 1,
        padding: 1,
        border: 1,
        borderColor: 'grey.300',
        display: 'flex',
        position: 'relative',
      }}
    >
      <Story />
    </Box>
  )
}

/**
 * Provides state and controls value container props like value, display unit,
 * and error.
 */
export function editorDecorator<Value>(
  Story: StoryFn,
  {
    args,
    parameters,
  }: {
    args: ContainerProps<Value>
    parameters: Parameters
  },
) {
  const {
    value: parameterValue,
    render = (props: ContainerProps, story: React.ReactNode) => (
      <PropsProvider {...props}>{story}</PropsProvider>
    ),
  } = parameters
  const {
    value: storyValue,
    onChange,
    onError,
    onBlur,
    onFocus,
    onDisplayUnitChange,
    onDisplayUnitLockedChange,
    ...storyArgs
  } = args
  function Component() {
    const [value, setValue] = useState(parameterValue || storyValue)
    const story = useMemo(() => <Story args={storyArgs} />, [])
    return (
      <>
        <Box
          sx={{position: 'absolute', left: 432, width: 300, overflow: 'auto'}}
        >
          <Typography>{value?.toString() || ''}</Typography>
        </Box>
        {render(
          {
            value,
            onChange: setValue,
          },
          story,
        )}
      </>
    )
  }
  return <Component />
}

export default {}
