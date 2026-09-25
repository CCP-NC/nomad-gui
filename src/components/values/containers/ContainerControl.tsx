import {
  Box,
  FormControl,
  FormControlProps,
  FormHelperText,
  InputLabel,
  Stack,
  SxProps,
  Theme,
  styled,
} from '@mui/material'
import {FocusEvent, PropsWithChildren, useCallback, useEffect} from 'react'

import useLocalState from '../../../hooks/useLocalState'
import DisplayString from '../utils/DisplayString'
import PropsProvider from '../utils/PropsProvider'
import useProps from '../utils/useProps'
import ContainerProps, {ControlProps} from './ContainerProps'

const LabelContainer = styled(Box)(({theme}) => ({
  position: 'static',
  marginTop: theme.spacing(0),
  marginBottom: theme.spacing(0.5),
  height: theme.spacing(2),
  width: '100%',
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'nowrap',
  flexFlow: 'flex-start',
  alignItems: 'center',
}))

const StaticInputLabel = styled(InputLabel)(() => ({
  position: 'static', // normal "shrink" will not work anymore but was already disabled
  transform: 'none', // overrides shrink transformations to help position label actions
  overflow: 'visible', // otherwise label is clipped for short inputs
  textOverflow: 'ellipsis',
  fontSize: '0.75rem',
}))

const LabelActionsContainer = styled(Box)(({theme}) => ({
  position: 'static',
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  '& .MuiIconButton-root': {},
  '& .MuiChip-root': {
    marginLeft: theme.spacing(0.5),
    height: 'fit-content',
  },
}))

export type ValueFormControlProps = ControlProps &
  FormControlProps &
  PropsWithChildren & {
    edit?: boolean
    /**
     * Styles for the row that holds the children, e.g. to control their
     * alignment.
     */
    rowSx?: SxProps<Theme>
  }

export function ValueFormControl({...props}: ValueFormControlProps) {
  'use no memo'

  const {
    children,
    label,
    helperText,
    focused,
    labelActions,
    fullWidth,
    error,
    edit,
    rowSx,
    ...formControlProps
  } = props
  const {inputId, editable} = useProps<ContainerProps>()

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
        <LabelContainer>
          <StaticInputLabel
            shrink
            id={editable ? undefined : inputId && `${inputId}-label`}
            htmlFor={editable ? inputId : undefined}
            sx={{
              '&.MuiInputLabel-filled': {
                marginLeft: 1.5,
              },
            }}
          >
            {label}
          </StaticInputLabel>
          <LabelActionsContainer>{labelActions}</LabelActionsContainer>
        </LabelContainer>
      )}
      <Stack
        direction='row'
        sx={[
          {width: fullWidth ? '100%' : 'inherit'},
          ...(Array.isArray(rowSx) ? rowSx : rowSx ? [rowSx] : []),
        ]}
      >
        {children}
      </Stack>
      {(edit || error) && helperText && (
        <FormHelperText>
          <DisplayString>{helperText}</DisplayString>
        </FormHelperText>
      )}
    </FormControl>
  )
}

function useControlledProps<Value>(
  props: Partial<ContainerProps<Value>>,
): ContainerProps<Value> {
  'use no memo'

  const {
    editable,
    edit: controlledEdit,
    onEditChange,
    error: controlledError,
    helperText,
    onError,
    focused: controlledFocused,
    onFocus,
    onBlur,
    ...containerProps
  } = useProps(props)
  const [edit, setEdit] = useLocalState(
    editable ? (controlledEdit === undefined ? true : controlledEdit) : false,
    {
      onChange: onEditChange,
    },
  )

  const [error, setError] = useLocalState(
    controlledError ? helperText : undefined,
    {
      onChange: (error: string) => {
        onError?.(error)
      },
    },
  )
  const [focused, setFocused] = useLocalState(false)

  useEffect(() => {
    if (!edit) {
      setFocused(false)
    }
  }, [edit, setFocused])

  const handleFocus = useCallback(
    (event: FocusEvent<HTMLInputElement>) => {
      setFocused(true)
      onFocus?.(event)
    },
    [onFocus, setFocused],
  )
  const handleBlur = useCallback(
    (event: FocusEvent<HTMLInputElement>) => {
      setFocused(false)
      onBlur?.(event)
    },
    [onBlur, setFocused],
  )

  const handleError = useCallback((error: string | undefined) => {
    setError(error || '')
    // setError identity changes due to useLocalState implementation; deps are intentionally fixed to avoid re-creating this callback
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    ...containerProps,
    editable,
    edit,
    onEditChange: setEdit,
    error: !!error,
    helperText: error || helperText,
    onError: handleError,
    focused,
    onBlur: handleBlur,
    onFocus: handleFocus,
  }
}

export type Controllable = 'label'

export type ContainerControlProps<Value = unknown> = ContainerProps<Value> &
  PropsWithChildren & {
    /**
     * Determines if the label is shown in the control or passed to the
     * children to show.
     */
    showLabel?: boolean
    /**
     * When true, appends an asterisk to the label.
     */
    required?: boolean
  }

/**
 * Renders a form control with a label and helper text, depending on the
 * given props. It provides the given props to children using `useProps`.
 * It further provides control for the error and focused state of the control.
 */
export default function ContainerControl<Value = unknown>({
  children,
  showLabel = false,
  required,
  ...props
}: ContainerControlProps<Value>) {
  'use no memo'

  const {
    label: rawLabel,
    labelActions,
    focused,
    helperText,
    ...commonProps
  } = useControlledProps(props)
  const label = required && rawLabel ? `${rawLabel}\u2009*` : rawLabel

  const controlProps: ValueFormControlProps = {
    fullWidth: commonProps.fullWidth,
    edit: commonProps.edit,
    error: commonProps.error,
    helperText,
    focused,
  }
  const containerProps: ContainerProps<Value> = {...commonProps}

  if (showLabel) {
    controlProps.label = label
    controlProps.labelActions = labelActions
  } else {
    containerProps.label = label
    containerProps.labelActions = labelActions
  }

  return (
    <PropsProvider {...containerProps}>
      <ValueFormControl {...controlProps}>{children}</ValueFormControl>
    </PropsProvider>
  )
}
