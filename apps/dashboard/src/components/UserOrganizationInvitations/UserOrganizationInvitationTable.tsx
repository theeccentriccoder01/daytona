/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { useState } from 'react'
import { Check, MailPlus, X } from 'lucide-react'
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table'
import { OrganizationInvitation } from '@daytona/api-client'
import { Pagination } from '@/components/Pagination'
import { PageFooterPortal } from '@/components/PageLayout'
import { SearchInput } from '@/components/SearchInput'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  Table,
  TableContainer,
  TableEmptyState,
} from '@/components/ui/table'
import { DeclineOrganizationInvitationDialog } from '@/components/UserOrganizationInvitations/DeclineOrganizationInvitationDialog'
import { DEFAULT_PAGE_SIZE } from '@/constants/Pagination'

interface DataTableProps {
  data: OrganizationInvitation[]
  loadingData: boolean
  onAcceptInvitation: (invitation: OrganizationInvitation) => Promise<boolean>
  onDeclineInvitation: (invitation: OrganizationInvitation) => Promise<boolean>
  loadingInvitationAction: Record<string, boolean>
}

export function UserOrganizationInvitationTable({
  data,
  loadingData,
  onAcceptInvitation,
  onDeclineInvitation,
  loadingInvitationAction,
}: DataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [invitationToDecline, setInvitationToDecline] = useState<OrganizationInvitation | null>(null)
  const [isDeclineDialogOpen, setIsDeclineDialogOpen] = useState(false)

  const handleDecline = (invitation: OrganizationInvitation) => {
    setInvitationToDecline(invitation)
    setIsDeclineDialogOpen(true)
  }

  const handleConfirmDecline = async () => {
    if (invitationToDecline) {
      const success = await onDeclineInvitation(invitationToDecline)
      if (success) {
        setInvitationToDecline(null)
        setIsDeclineDialogOpen(false)
        return success
      }
    }
    return false
  }

  const columns = getColumns({ onAccept: onAcceptInvitation, onDecline: handleDecline })

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue) => {
      const invitation = row.original
      const searchValue = String(filterValue).toLowerCase()

      return (
        invitation.organizationName.toLowerCase().includes(searchValue) ||
        invitation.invitedBy.toLowerCase().includes(searchValue) ||
        new Date(invitation.expiresAt).toLocaleDateString().toLowerCase().includes(searchValue)
      )
    },
    state: {
      globalFilter,
      sorting,
    },
    initialState: {
      pagination: {
        pageSize: DEFAULT_PAGE_SIZE,
      },
      columnPinning: {
        right: ['actions'],
      },
    },
  })

  const isEmpty = !loadingData && table.getRowModel().rows.length === 0
  const hasSearch = globalFilter.trim().length > 0

  return (
    <div className="flex min-h-0 flex-1 flex-col pt-2">
      <div className="mb-3">
        <SearchInput
          debounced
          value={globalFilter}
          onChange={(event) => {
            setGlobalFilter(event.target.value)
            table.setPageIndex(0)
          }}
          placeholder="Search by Organization or Inviter"
          containerClassName="max-w-sm"
        />
      </div>
      <TableContainer
        className={isEmpty ? 'min-h-64' : undefined}
        empty={
          isEmpty ? (
            <TableEmptyState
              overlay
              colSpan={columns.length}
              message={hasSearch ? 'No matching Invitations found.' : 'No Invitations found.'}
              icon={<MailPlus className="h-5 w-5" />}
              description={hasSearch ? undefined : 'You have no pending organization invitations.'}
              action={
                hasSearch ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setGlobalFilter('')
                      table.setPageIndex(0)
                    }}
                  >
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : undefined
        }
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} sticky={header.column.getIsPinned() || undefined}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loadingData ? (
              <>
                {Array.from({ length: DEFAULT_PAGE_SIZE }).map((_, i) => (
                  <TableRow key={i} className="h-14">
                    {table.getVisibleLeafColumns().map((column) => (
                      <TableCell key={column.id} sticky={column.getIsPinned() || undefined}>
                        <Skeleton className="h-4 w-3/4" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className={`h-14 ${loadingInvitationAction[row.original.id] ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} sticky={cell.column.getIsPinned() || undefined}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : null}
          </TableBody>
        </Table>
      </TableContainer>
      <PageFooterPortal>
        <Pagination table={table} entityName="Invitations" />
      </PageFooterPortal>

      {invitationToDecline && (
        <DeclineOrganizationInvitationDialog
          open={isDeclineDialogOpen}
          onOpenChange={(open) => {
            setIsDeclineDialogOpen(open)
            if (!open) {
              setInvitationToDecline(null)
            }
          }}
          onDeclineInvitation={handleConfirmDecline}
          loading={loadingInvitationAction[invitationToDecline.id]}
        />
      )}
    </div>
  )
}

const getColumns = ({
  onAccept,
  onDecline,
}: {
  onAccept: (invitation: OrganizationInvitation) => void
  onDecline: (invitation: OrganizationInvitation) => void
}): ColumnDef<OrganizationInvitation>[] => {
  const columns: ColumnDef<OrganizationInvitation>[] = [
    {
      accessorKey: 'organizationName',
      header: 'Organization',
    },
    {
      accessorKey: 'invitedBy',
      header: 'Invited by',
    },
    {
      accessorKey: 'expiresAt',
      header: 'Expires',
      cell: ({ row }) => {
        return new Date(row.original.expiresAt).toLocaleDateString()
      },
    },
    {
      id: 'actions',
      size: 80,
      minSize: 80,
      maxSize: 80,
      cell: ({ row }) => {
        return (
          <div className="flex justify-end gap-2">
            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => onAccept(row.original)}>
              <span className="sr-only">Accept invitation</span>
              <Check className="h-4 w-4" />
            </Button>
            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => onDecline(row.original)}>
              <span className="sr-only">Decline invitation</span>
              <X className="h-4 w-4" />
            </Button>
          </div>
        )
      },
    },
  ]

  return columns
}
