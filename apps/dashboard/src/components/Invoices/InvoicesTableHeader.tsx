/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import React from 'react'
import { SearchInput } from '../SearchInput'
import { InvoicesTableHeaderProps } from './types'

export function InvoicesTableHeader({ table }: InvoicesTableHeaderProps) {
  const [globalFilter, setGlobalFilter] = React.useState('')

  return (
    <div className="flex items-center">
      <SearchInput
        debounced
        placeholder="Search invoices..."
        value={globalFilter ?? ''}
        onChange={(event) => {
          setGlobalFilter(event.target.value)
          table.setGlobalFilter(event.target.value)
        }}
        containerClassName="w-full max-w-sm"
        data-search-input
      />
    </div>
  )
}
