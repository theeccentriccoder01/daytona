/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { DEFAULT_PAGE_SIZE } from '@/constants/Pagination'
import { cn } from '@/lib/utils'
import { Column, flexRender } from '@tanstack/react-table'
import { FileText } from 'lucide-react'
import { CSSProperties } from 'react'
import { Pagination } from '../Pagination'
import { Skeleton } from '../ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableEmptyState,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'
import { InvoicesTableHeader } from './InvoicesTableHeader'
import { InvoicesTableProps } from './types'
import { useInvoicesTable } from './useInvoicesTable'

function getColumnStyles(column: Column<any>): CSSProperties {
  if (column.id === 'actions') {
    return {
      width: column.getSize(),
      right: column.getIsPinned() === 'right' ? `${column.getAfter('right')}px` : undefined,
    }
  }

  return {
    width: column.id === 'number' ? '20%' : 'auto',
    maxWidth: column.getSize() + 80,
    minWidth: column.getSize(),
  }
}

export function InvoicesTable({
  data,
  pagination,
  totalItems,
  pageCount,
  onPaginationChange,
  loading,
  onViewInvoice,
  onVoidInvoice,
  onRowClick,
  onPayInvoice,
}: InvoicesTableProps) {
  const { table } = useInvoicesTable({
    data,
    pagination,
    pageCount,
    onPaginationChange,
    onViewInvoice,
    onVoidInvoice,
    onPayInvoice,
  })

  const isEmpty = !loading && table.getRowModel().rows.length === 0

  return (
    <div className="flex flex-col gap-3">
      <InvoicesTableHeader table={table} />

      <TableContainer
        className={isEmpty ? 'min-h-[20rem]' : undefined}
        empty={
          isEmpty ? (
            <TableEmptyState
              overlay
              colSpan={table.getAllColumns().length}
              message="No invoices yet."
              icon={<FileText className="w-8 h-8" />}
              description={
                <div className="space-y-2">
                  <p>Invoices will appear here once they are generated.</p>
                </div>
              }
            />
          ) : undefined
        }
      >
        <Table className="border-separate border-spacing-0">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    onClick={() =>
                      header.column.getCanSort() && header.column.toggleSorting(header.column.getIsSorted() === 'asc')
                    }
                    sticky={header.column.getIsPinned() || undefined}
                    className={cn(
                      'border-b border-border',
                      header.column.getCanSort() && 'hover:bg-muted cursor-pointer',
                    )}
                    style={getColumnStyles(header.column)}
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              <>
                {Array.from({ length: DEFAULT_PAGE_SIZE }).map((_, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {table.getVisibleLeafColumns().map((column) => (
                      <TableCell
                        key={`${rowIndex}-${column.id}`}
                        sticky={column.getIsPinned() || undefined}
                        style={getColumnStyles(column)}
                      >
                        <Skeleton className="h-4 w-10/12" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={`transition-colors duration-300 ${onRowClick ? 'cursor-pointer' : ''}`}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      onClick={(e) => {
                        if (cell.column.id === 'actions') {
                          e.stopPropagation()
                        }
                      }}
                      sticky={cell.column.getIsPinned() || undefined}
                      className="border-b border-border"
                      style={getColumnStyles(cell.column)}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : null}
          </TableBody>
        </Table>
      </TableContainer>

      <div className="flex items-center justify-end">
        <Pagination className="pb-2" table={table} entityName="Invoices" totalItems={totalItems} />
      </div>
    </div>
  )
}
