import {CircularProgress, Stack, Typography} from '@mui/material'
import React, {useCallback, useEffect, useMemo, useState} from 'react'

import {useUserSearch} from '../../../hooks/useUserSearch'
import {RestUser} from '../../../utils/types'
import {ControlProps} from '../containers/ContainerProps'
import useProps from '../utils/useProps'
import Autocomplete from './Autocomplete'
import PrimitiveProps from './PrimitiveProps'
import Text from './Text'

/**
 * Represents the data structure for an author, including user identification and contact details.
 */
export type AuthorData = {
  user_id?: string
  first_name?: string
  last_name?: string
  email?: string
  affiliation?: string
  affiliation_address?: string
}

/**
 * Props for the Author component, extending primitive props for editing and display.
 */
export type AuthorProps = PrimitiveProps<AuthorData | string | undefined> &
  ControlProps & {
    /**
     * The delay (in milliseconds) before triggering a submission action after the user stops typing.
     * Used to provide a buffer period to avoid excessive or premature submissions while typing.
     * By default, it is set to 700 milliseconds.
     */
    submitOnTypingDelay?: number
    /**
     * Defines the layout type that is either 'Author' or 'User'.
     * The layout variable determines the display configuration to
     * be used, which supports the following options:
     * - 'User': Represents a layout optimized for querying users.
     * - 'Author': Represents a layout tailored for querying authors along with details shown in different fields.
     * By default, it is set to show the 'Author' layout.
     */
    layout?: 'User' | 'Author'
    /**
     * When true, the quantity is a reference to a `User`/`Author`
     * section (served as `type_kind: 'reference'`). In that case the value is
     * persisted as the selected user's `user_id` **reference string** rather
     * than an inline object
     */
    asReference?: boolean
  }

/**
 * A primitive component to display and edit author information, supporting both user selections
 * via autocomplete and manual entry of author details.
 */
export default function Author(props: AuthorProps) {
  const {
    value: rawValue,
    onChange,
    error,
    onError,
    editable,
    edit,
    placeholder,
    fullWidth,
    label,
    layout = 'Author',
    asReference,
    submitOnTypingDelay = 700,
  } = useProps<AuthorProps>(props)

  const value: AuthorData | undefined = useMemo(
    () => (typeof rawValue === 'string' ? {user_id: rawValue} : rawValue),
    [rawValue],
  )

  const showEdit = edit ?? editable ?? false
  const userOnly = layout === 'User'
  const {setQuery, suggestions, searching, getUsers} = useUserSearch(
    submitOnTypingDelay,
    onError,
  )
  const [selectedUser, setSelectedUser] = useState<RestUser | undefined>(
    undefined,
  )
  const [justSelected, setJustSelected] = useState(false)
  const [lastFetchedUserId, setLastFetchedUserId] = useState<
    string | undefined
  >(undefined)

  const fetchUser = useCallback(() => {
    if (value?.user_id && value.user_id !== lastFetchedUserId) {
      getUsers({user_id: value.user_id})
        .then((users) => {
          if (users.length) {
            setSelectedUser(users[0])
            setLastFetchedUserId(value.user_id)
          } else {
            setSelectedUser(undefined)
            setLastFetchedUserId(undefined)
          }
        })
        .catch(() => {
          setSelectedUser(undefined)
          setLastFetchedUserId(undefined)
        })
    } else if (!value?.user_id) {
      setSelectedUser(undefined)
      setLastFetchedUserId(undefined)
    }
  }, [value?.user_id, lastFetchedUserId, getUsers])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  const isValidEmail = useCallback((email: string): boolean => {
    return !!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  }, [])

  const formatUserOption = useCallback((user: RestUser) => {
    const name =
      user.name ?? [user.first_name, user.last_name].filter(Boolean).join(' ')
    return user.affiliation ? `${name} (${user.affiliation})` : name
  }, [])

  const suggestionStrings = useMemo(
    () => suggestions.map(formatUserOption),
    [suggestions, formatUserOption],
  )

  const selectedUserString = useMemo(
    () => (selectedUser ? formatUserOption(selectedUser) : undefined),
    [selectedUser, formatUserOption],
  )

  // Search suggestions are transient and are cleared when the search query
  // is cleared. Keep the resolved current user in the options so that the
  // autocomplete does not report a valid persisted value as invalid.
  const userOptionStrings = selectedUserString
    ? [
        selectedUserString,
        ...suggestionStrings.filter((option) => option !== selectedUserString),
      ]
    : suggestionStrings

  const handleUserSelectionChange = useCallback(
    (selectedOptionString: string | undefined) => {
      setJustSelected(true)
      if (selectedOptionString) {
        const selected =
          suggestions.find(
            (user) => formatUserOption(user) === selectedOptionString,
          ) ??
          (selectedUser &&
          formatUserOption(selectedUser) === selectedOptionString
            ? selectedUser
            : undefined)
        if (selected) {
          const newAuthorData: AuthorData = {
            user_id: selected.user_id,
            first_name: selected.first_name,
            last_name: selected.last_name,
            affiliation: selected.affiliation,
            affiliation_address: selected.affiliation_address,
            email: undefined,
          }
          onChange?.(asReference ? selected.user_id : newAuthorData)
          setSelectedUser(selected)
          setLastFetchedUserId(selected.user_id)
        } else {
          onChange?.(undefined)
          setSelectedUser(undefined)
          setLastFetchedUserId(undefined)
        }
      } else {
        onChange?.(undefined)
        setSelectedUser(undefined)
        setLastFetchedUserId(undefined)
      }
      setQuery('')
    },
    [
      onChange,
      suggestions,
      selectedUser,
      formatUserOption,
      setQuery,
      asReference,
    ],
  )

  const handleAutocompleteInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const newInputValue = event.target.value
      if (!justSelected) {
        setQuery(newInputValue)
      }
      if (justSelected) {
        setJustSelected(false)
      }
    },
    [setQuery, justSelected],
  )

  const handleFieldChange = useCallback(
    (key: keyof AuthorData, fieldValue: string | undefined) => {
      if (value?.user_id) return

      onChange?.({...value, [key]: fieldValue || undefined})
    },
    [onChange, value],
  )

  const isManualFieldDisabled = !!value?.user_id || !showEdit

  return (
    <Stack spacing={2} sx={{width: fullWidth ? '100%' : 'auto'}}>
      <Autocomplete
        label={userOnly ? label : 'User account'}
        placeholder={placeholder}
        fullWidth={fullWidth}
        error={error}
        editable={showEdit}
        value={selectedUserString}
        values={userOptionStrings}
        onChange={handleUserSelectionChange}
        allowNone={true}
        allowCustom={false}
        inputProps={{
          onChange: handleAutocompleteInputChange,
          endAdornment: searching ? (
            <CircularProgress color='inherit' size={20} />
          ) : null,
        }}
        sx={{width: '100%'}}
      />

      {!userOnly && (
        <>
          <Typography variant='h6' sx={{mt: 2, mb: 1, color: 'text.secondary'}}>
            Or provide author information manually:
          </Typography>
          <Text
            {...{label: 'First name'}}
            value={value?.first_name}
            onChange={(newValue) => handleFieldChange('first_name', newValue)}
            editable={!isManualFieldDisabled}
            fullWidth={fullWidth}
            placeholder={placeholder}
            error={error}
            submitOnTypingDelay={submitOnTypingDelay}
            sx={{width: '100%'}}
          />
          <Text
            {...{label: 'Last name'}}
            value={value?.last_name}
            onChange={(newValue) => handleFieldChange('last_name', newValue)}
            editable={!isManualFieldDisabled}
            fullWidth={fullWidth}
            placeholder={placeholder}
            error={error}
            submitOnTypingDelay={submitOnTypingDelay}
            sx={{width: '100%'}}
          />
          <Text
            {...{label: 'Affiliation'}}
            value={value?.affiliation}
            onChange={(newValue) => handleFieldChange('affiliation', newValue)}
            editable={!isManualFieldDisabled}
            fullWidth={fullWidth}
            placeholder={placeholder}
            error={error}
            submitOnTypingDelay={submitOnTypingDelay}
            sx={{width: '100%'}}
          />
          <Text
            {...{label: 'Email'}}
            value={value?.email}
            onChange={(newValue) => {
              const email = newValue || ''
              if (isValidEmail(email) || email === '') {
                handleFieldChange('email', email)
              }
            }}
            error={!!value?.email && !isValidEmail(value.email)}
            editable={!isManualFieldDisabled}
            fullWidth={fullWidth}
            placeholder={placeholder}
            submitOnTypingDelay={submitOnTypingDelay}
            sx={{width: '100%'}}
          />
          {!!value?.email &&
            !isValidEmail(value.email) &&
            !isManualFieldDisabled && (
              <Typography
                variant='h5'
                color='error'
                sx={{pl: '12px', mt: '-12px'}}
              >
                Invalid email format
              </Typography>
            )}
          <Text
            {...{label: 'Address'}}
            value={value?.affiliation_address}
            onChange={(newValue) =>
              handleFieldChange('affiliation_address', newValue)
            }
            editable={!isManualFieldDisabled}
            fullWidth={fullWidth}
            placeholder={placeholder}
            error={error}
            submitOnTypingDelay={submitOnTypingDelay}
            sx={{width: '100%'}}
          />
        </>
      )}
    </Stack>
  )
}
