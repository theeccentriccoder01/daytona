/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface DeleteOrganizationDialogProps {
  organizationName: string
  onDeleteOrganization: () => Promise<{ success: boolean; reasons: string[] }>
  loading: boolean
}

export const DeleteOrganizationDialog: React.FC<DeleteOrganizationDialogProps> = ({
  organizationName,
  onDeleteOrganization,
  loading,
}) => {
  const [open, setOpen] = useState(false)
  const [confirmName, setConfirmName] = useState('')
  const [errorReasons, setErrorReasons] = useState<string[]>([])

  const handleDeleteOrganization = async () => {
    setErrorReasons([])
    const result = await onDeleteOrganization()
    if (result.success) {
      setOpen(false)
      setConfirmName('')
      setErrorReasons([])
    } else {
      setErrorReasons(result.reasons)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen)
        if (!isOpen) {
          setConfirmName('')
          setErrorReasons([])
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="destructive" className="w-auto px-4">
          Delete Organization
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Organization</DialogTitle>
          <DialogDescription>
            This will permanently delete all associated data. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        {errorReasons.length > 0 && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive-foreground">
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {errorReasons.map((reason, index) => (
                <li key={`${reason}-${index}`}>{reason}</li>
              ))}
            </ul>
          </div>
        )}
        <form
          id="delete-organization-form"
          className="space-y-6 overflow-y-auto px-1 pb-1"
          onSubmit={async (e) => {
            e.preventDefault()
            await handleDeleteOrganization()
          }}
        >
          <div className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="confirm-action">
                Please type <span className="font-bold cursor-text select-all">{organizationName}</span> to confirm
              </Label>
              <Input
                id="confirm-action"
                value={confirmName}
                onChange={(e) => setConfirmName(e.target.value)}
                placeholder={organizationName}
              />
            </div>
          </div>
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary" disabled={loading}>
              Cancel
            </Button>
          </DialogClose>
          {loading ? (
            <Button type="button" variant="destructive" disabled>
              Deleting...
            </Button>
          ) : (
            <Button
              type="submit"
              form="delete-organization-form"
              variant="destructive"
              disabled={confirmName !== organizationName}
            >
              Delete
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
