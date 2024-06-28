import {
  FormControl,
  FormControlProps,
  FormHelperText,
  InputLabel,
  Stack,
  styled,
} from '@mui/material'
import {PropsWithChildren, useCallback} from 'react'

import useLocalState from '../../../hooks/useLocalState'
import PropsProvider from '../utils/PropsProvider'
import useProps from '../utils/useProps'
import ContainerProps, {ControlProps} from './ContainerProps'

const InputLabelWithAdornments = styled(InputLabel)(({theme}) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  '& .MuiChip-root': {
    marginBottom: 2,
    marginLeft: theme.spacing(0.5),
  },
  '& .MuiIconButton-root': {
    marginBottom: 2,
  },
}))

export type ValueFormControlProps = ControlProps &
  FormControlProps &
  PropsWithChildren & {
    editable?: boolean
  }

export function ValueFormControl({...props}: ValueFormControlProps) {
  const {
    children,
    label,
    helperText,
    focused,
    labelAdornments,
    fullWidth,
    error,
    editable,
    ...formControlProps
  } = props
  return (
    <FormControl
      fullWidth={fullWidth}
      variant='standard'
      error={error}
      focused={focused}
      size='small'
      {...formControlProps}
    >
      {label && (
        <InputLabelWithAdornments shrink htmlFor='input'>
          {label}
          {labelAdornments}
        </InputLabelWithAdornments>
      )}
      <Stack direction='row' width='100%'>
        {children}
      </Stack>
      {(editable || error) && helperText && (
        <FormHelperText>{helperText}</FormHelperText>
      )}
    </FormControl>
  )
}

function useControlledProps<Value>(
  props: Partial<ContainerProps<Value>>,
): ContainerProps<Value> {
  const {
    error: controlledError,
    helperText,
    onError,
    focused: controlledFocused,
    onFocus,
    onBlur,
    ...containerProps
  } = useProps(props)
  const [error, setError] = useLocalState(
    controlledError ? helperText : undefined,
    {
      onChange: (error: string) => {
        onError?.(error)
      },
    },
  )
  const [focused, setFocused] = useLocalState(false)
  const handleFocus = useCallback(() => {
    setFocused(true)
    onFocus?.()
  }, [onFocus, setFocused])
  const handleBlur = useCallback(() => {
    setFocused(false)
    onBlur?.()
  }, [onBlur, setFocused])

  return {
    ...containerProps,
    error: !!error,
    helperText: error || helperText,
    onError: setError as (error: string | undefined) => void,
    focused,
    onBlur: handleBlur,
    onFocus: handleFocus,
  }
}

export type Controllable = 'label' | 'helperText'

export type ContainerControlProps<Value = unknown> = ContainerProps<Value> &
  PropsWithChildren & {
    /**
     * Determines which container props are controlled by the ContainerControl.
     */
    controls?: Controllable | Controllable[]
  }

/**
 * Renders a form control with a label and helper text, depending on the
 * given props. It provides the given props to children using `useProps`.
 * It further provides control for the error and focused state of the control.
 */
export default function ContainerControl<Value = unknown>({
  children,
  controls = [],
  ...props
}: ContainerControlProps<Value>) {
  const {label, labelAdornments, helperText, focused, ...commonProps} =
    useControlledProps(props)

  const controlProps: ValueFormControlProps = {
    fullWidth: commonProps.fullWidth,
    editable: commonProps.editable,
    error: commonProps.error,
    focused,
  }
  const containerProps: ContainerProps<Value> = {...commonProps}

  if (controls.includes('label')) {
    controlProps.label = label
    controlProps.labelAdornments = labelAdornments
  } else {
    containerProps.label = label
    containerProps.labelAdornments = labelAdornments
  }

  if (controls.includes('helperText')) {
    controlProps.helperText = helperText
  } else {
    containerProps.helperText = helperText
  }

  return (
    <PropsProvider {...containerProps}>
      <ValueFormControl {...controlProps}>{children}</ValueFormControl>
    </PropsProvider>
  )
}
