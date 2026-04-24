/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

'use client'

import { SearchIcon, XIcon } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/utils'

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from './ui/input-group'

interface SearchInputProps extends Omit<React.ComponentProps<'input'>, 'type'> {
  containerClassName?: string
  clearButtonAriaLabel?: string
  debounced?: boolean
  onClear?: () => void
}

function SearchInput({
  className,
  containerClassName,
  clearButtonAriaLabel = 'Clear search',
  debounced = false,
  onChange,
  onClear,
  value,
  defaultValue,
  ...props
}: SearchInputProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const hasMountedRef = React.useRef(false)
  const skipDebounceRef = React.useRef(false)
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = React.useState((value ?? defaultValue)?.toString() ?? '')

  const currentValue = debounced ? internalValue : isControlled ? (value?.toString() ?? '') : internalValue
  const hasValue = currentValue !== ''

  React.useEffect(() => {
    if (isControlled) {
      setInternalValue(value?.toString() ?? '')
    }
  }, [isControlled, value])

  const emitChange = React.useCallback(
    (nextValue: string) => {
      if (!onChange) {
        return
      }

      onChange({
        target: { value: nextValue },
        currentTarget: { value: nextValue },
      } as React.ChangeEvent<HTMLInputElement>)
    },
    [onChange],
  )

  React.useEffect(() => {
    if (!debounced) {
      return
    }

    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }

    if (skipDebounceRef.current) {
      skipDebounceRef.current = false
      return
    }

    const timeout = window.setTimeout(() => {
      emitChange(internalValue)
    }, 500)

    return () => window.clearTimeout(timeout)
  }, [debounced, emitChange, internalValue])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value

    setInternalValue(nextValue)

    if (!debounced) {
      onChange?.(event)
    }
  }

  const handleClear = () => {
    const input = inputRef.current
    if (props.disabled || props.readOnly) {
      return
    }

    skipDebounceRef.current = true
    setInternalValue('')
    emitChange('')

    if (input) {
      input.value = ''
      input.focus()
    }

    onClear?.()
  }

  return (
    <InputGroup className={cn('h-8', containerClassName)} data-disabled={props.disabled ? true : undefined}>
      <InputGroupAddon align="inline-start">
        <SearchIcon className="size-4" />
      </InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        type="search"
        role="searchbox"
        autoComplete="off"
        value={debounced || !isControlled ? internalValue : value}
        defaultValue={isControlled ? undefined : defaultValue}
        onChange={handleChange}
        className={cn(
          'h-8',
          '[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden text-sm',
          className,
        )}
        {...props}
      />
      {hasValue ? (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={clearButtonAriaLabel}
            onClick={handleClear}
            disabled={props.disabled || props.readOnly}
          >
            <XIcon className="size-4" />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  )
}

export { SearchInput }
