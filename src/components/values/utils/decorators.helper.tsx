import {Box} from '@mui/material'
import {Parameters, StoryFn} from '@storybook/react'
import {useState} from 'react'

import ContainerProps from '../containers/ContainerProps'
import {propsContext} from './useProps'

export function baseDecorator(Story: StoryFn) {
  return (
    <Box
      sx={{
        width: 300,
        margin: 1,
        padding: 1,
        border: 1,
        borderColor: 'grey.300',
        display: 'flex',
      }}
    >
      <Story />
    </Box>
  )
}

export function editorDecorator<Value, ItemValue>(
  Story: StoryFn,
  {
    args,
    parameters,
  }: {args: ContainerProps<Value, ItemValue>; parameters: Parameters},
) {
  const {
    value: parameterValue,
    render = (props: ContainerProps, story: React.ReactNode) => (
      <propsContext.Provider value={props}>{story}</propsContext.Provider>
    ),
  } = parameters
  const {value: storyValue, onChange, onError, ...storyArgs} = args
  function Component() {
    const [value, setValue] = useState(parameterValue || storyValue)
    const [error, setError] = useState<string | undefined>()
    return render(
      {
        value,
        onChange: setValue,
        onError: setError,
        error: storyArgs.error || !!error,
        ...(error && {helperText: error}),
      },
      <Story args={storyArgs} />,
    )
  }
  return <Component />
}

export default {}
