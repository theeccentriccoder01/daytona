/*
 * Copyright 2025 Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { OrganizationEmail, OrganizationTier, OrganizationWallet } from '@/billing-api'
import { Invoice, PaginatedInvoices, PaymentUrl } from '@/billing-api/types/Invoice'
import { Tier } from '@/billing-api/types/tier'
import {
  DaytonaConfiguration,
  Region,
  RegionType,
  Runner,
  RunnerClass,
  RunnerState,
  SandboxClass,
} from '@daytona/api-client/src'
import { bypass, http, HttpResponse } from 'msw'

const BILLING_API_URL = 'http://localhost:3000/api/billing'
const API_URL = import.meta.env.VITE_API_URL
const MOCK_ORGANIZATION_ID = 'org-mock-001'

const mockSharedRegions: Region[] = [
  {
    id: 'region-shared-us-east',
    name: 'US East',
    regionType: RegionType.SHARED,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T09:00:00.000Z',
    proxyUrl: 'https://proxy.use1.daytona.mock',
    sshGatewayUrl: 'ssh.use1.daytona.mock:2222',
    snapshotManagerUrl: 'https://snapshots.use1.daytona.mock',
  },
  {
    id: 'region-shared-eu-west',
    name: 'EU West',
    regionType: RegionType.SHARED,
    createdAt: '2026-01-10T09:05:00.000Z',
    updatedAt: '2026-01-10T09:05:00.000Z',
    proxyUrl: 'https://proxy.euw1.daytona.mock',
    sshGatewayUrl: 'ssh.euw1.daytona.mock:2222',
    snapshotManagerUrl: 'https://snapshots.euw1.daytona.mock',
  },
]

const mockAvailableRegions: Region[] = [
  ...mockSharedRegions,
  {
    id: 'region-custom-build',
    name: 'Build Cluster',
    organizationId: MOCK_ORGANIZATION_ID,
    regionType: RegionType.CUSTOM,
    createdAt: '2026-02-03T12:00:00.000Z',
    updatedAt: '2026-02-14T08:30:00.000Z',
    proxyUrl: 'https://proxy.build.internal.mock',
    sshGatewayUrl: 'ssh.build.internal.mock:2222',
    snapshotManagerUrl: 'https://snapshots.build.internal.mock',
  },
  {
    id: 'region-custom-gpu',
    name: 'GPU Fleet',
    organizationId: MOCK_ORGANIZATION_ID,
    regionType: RegionType.CUSTOM,
    createdAt: '2026-02-05T10:15:00.000Z',
    updatedAt: '2026-02-16T11:45:00.000Z',
    proxyUrl: 'https://proxy.gpu.internal.mock',
    sshGatewayUrl: 'ssh.gpu.internal.mock:2222',
    snapshotManagerUrl: 'https://snapshots.gpu.internal.mock',
  },
]

const mockRunners: Runner[] = [
  {
    id: 'runner-build-01',
    name: 'build-01',
    region: 'region-custom-build',
    domain: 'build-01.internal.mock',
    apiUrl: 'https://build-01.internal.mock/api',
    proxyUrl: 'https://build-01.internal.mock/proxy',
    cpu: 16,
    memory: 64,
    disk: 500,
    gpu: 0,
    class: SandboxClass.MEDIUM,
    currentCpuUsagePercentage: 37,
    currentMemoryUsagePercentage: 42,
    currentDiskUsagePercentage: 28,
    currentAllocatedCpu: 6,
    currentAllocatedMemoryGiB: 26,
    currentAllocatedDiskGiB: 140,
    currentSnapshotCount: 8,
    currentStartedSandboxes: 5,
    availabilityScore: 98,
    state: RunnerState.READY,
    unschedulable: false,
    createdAt: '2026-03-01T07:00:00.000Z',
    updatedAt: '2026-04-23T08:15:00.000Z',
    lastChecked: '2026-04-23T08:15:00.000Z',
    version: '0.58.0',
    apiVersion: '0.58.0',
    runnerClass: RunnerClass.VM,
    appVersion: '0.58.0',
  },
  {
    id: 'runner-build-02',
    name: 'build-02',
    region: 'region-custom-build',
    domain: 'build-02.internal.mock',
    apiUrl: 'https://build-02.internal.mock/api',
    proxyUrl: 'https://build-02.internal.mock/proxy',
    cpu: 16,
    memory: 64,
    disk: 500,
    gpu: 0,
    class: SandboxClass.MEDIUM,
    currentCpuUsagePercentage: 12,
    currentMemoryUsagePercentage: 18,
    currentDiskUsagePercentage: 19,
    currentAllocatedCpu: 2,
    currentAllocatedMemoryGiB: 11,
    currentAllocatedDiskGiB: 95,
    currentSnapshotCount: 3,
    currentStartedSandboxes: 2,
    availabilityScore: 100,
    state: RunnerState.READY,
    unschedulable: true,
    createdAt: '2026-03-02T07:00:00.000Z',
    updatedAt: '2026-04-23T08:10:00.000Z',
    lastChecked: '2026-04-23T08:10:00.000Z',
    version: '0.58.0',
    apiVersion: '0.58.0',
    runnerClass: RunnerClass.VM,
    appVersion: '0.58.0',
  },
  {
    id: 'runner-gpu-01',
    name: 'gpu-01',
    region: 'region-custom-gpu',
    domain: 'gpu-01.internal.mock',
    apiUrl: 'https://gpu-01.internal.mock/api',
    proxyUrl: 'https://gpu-01.internal.mock/proxy',
    cpu: 32,
    memory: 128,
    disk: 1000,
    gpu: 2,
    gpuType: 'NVIDIA A10',
    class: SandboxClass.LARGE,
    currentCpuUsagePercentage: 81,
    currentMemoryUsagePercentage: 74,
    currentDiskUsagePercentage: 52,
    currentAllocatedCpu: 24,
    currentAllocatedMemoryGiB: 95,
    currentAllocatedDiskGiB: 520,
    currentSnapshotCount: 14,
    currentStartedSandboxes: 7,
    availabilityScore: 61,
    state: RunnerState.UNRESPONSIVE,
    unschedulable: false,
    createdAt: '2026-03-08T09:30:00.000Z',
    updatedAt: '2026-04-23T07:55:00.000Z',
    lastChecked: '2026-04-23T07:40:00.000Z',
    version: '0.57.3',
    apiVersion: '0.57.3',
    runnerClass: RunnerClass.VM,
    appVersion: '0.57.3',
  },
]

export const handlers = [
  http.get(`${API_URL}/config`, async () => {
    const originalConfig = await fetch(bypass(`${API_URL}/config`)).then((res) => res.json())

    return HttpResponse.json<Partial<DaytonaConfiguration>>({
      ...originalConfig,
      billingApiUrl: BILLING_API_URL,
    })
  }),
  http.get(`${BILLING_API_URL}/organization/:organizationId/portal-url`, async () => {
    return HttpResponse.json<string>(`${BILLING_API_URL}/portal`)
  }),
  http.get(`${API_URL}/shared-regions`, async () => {
    return HttpResponse.json<Region[]>(mockSharedRegions)
  }),
  http.get(`${API_URL}/regions`, async () => {
    return HttpResponse.json<Region[]>(mockAvailableRegions)
  }),
  http.get(`${API_URL}/runners`, async () => {
    return HttpResponse.json<Runner[]>(mockRunners)
  }),
  http.get(`${BILLING_API_URL}/tier`, async () => {
    return HttpResponse.json<Tier[]>([
      {
        tier: 1,
        tierLimit: {
          concurrentCPU: 10,
          concurrentRAMGiB: 20,
          concurrentDiskGiB: 30,
        },
        minTopUpAmountCents: 0,
        topUpIntervalDays: 0,
      },
      {
        tier: 2,
        tierLimit: {
          concurrentCPU: 100,
          concurrentRAMGiB: 200,
          concurrentDiskGiB: 300,
        },
        minTopUpAmountCents: 2500,
        topUpIntervalDays: 0,
      },
      {
        tier: 3,
        tierLimit: {
          concurrentCPU: 250,
          concurrentRAMGiB: 500,
          concurrentDiskGiB: 2000,
        },
        minTopUpAmountCents: 50000,
        topUpIntervalDays: 0,
      },
      {
        tier: 4,
        tierLimit: {
          concurrentCPU: 500,
          concurrentRAMGiB: 1000,
          concurrentDiskGiB: 5000,
        },
        minTopUpAmountCents: 200000,
        topUpIntervalDays: 30,
      },
    ])
  }),
  http.get(`${BILLING_API_URL}/organization/:organizationId/wallet`, async () => {
    return HttpResponse.json<OrganizationWallet>({
      balanceCents: 1000,
      ongoingBalanceCents: 1000,
      name: 'Wallet',
      creditCardConnected: false,
      automaticTopUp: undefined,
      hasFailedOrPendingInvoice: true,
    })
  }),
  http.get(`${BILLING_API_URL}/organization/:organizationId/tier`, async () => {
    return HttpResponse.json<OrganizationTier>({
      tier: 2,
      largestSuccessfulPaymentDate: new Date(),
      largestSuccessfulPaymentCents: 1000,
      expiresAt: new Date(),
      hasVerifiedBusinessEmail: true,
    })
  }),
  http.get(`${BILLING_API_URL}/organization/:organizationId/email`, async () => {
    return HttpResponse.json<OrganizationEmail[]>([
      {
        email: 'user@example.com',
        verified: true,
        owner: true,
        business: false,
        verifiedAt: new Date(),
      },
    ])
  }),
  http.get(`${BILLING_API_URL}/organization/:organizationId/invoices`, async ({ request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const perPage = parseInt(url.searchParams.get('perPage') || '50', 10)

    const mockInvoices: Invoice[] = [
      {
        id: 'inv-001',
        number: 'INV-2026-001',
        currency: 'USD',
        issuingDate: new Date('2026-01-01').toISOString(),
        paymentDueDate: new Date('2026-01-15').toISOString(),
        paymentOverdue: false,
        paymentStatus: 'succeeded',
        sequentialId: 1,
        status: 'finalized',
        totalAmountCents: 9847,
        totalDueAmountCents: 0,
        type: 'subscription',
        fileUrl: 'https://example.com/invoices/inv-001.pdf',
      },
      {
        id: 'inv-004',
        number: 'INV-2025-010',
        currency: 'USD',
        issuingDate: new Date('2025-10-01').toISOString(),
        paymentDueDate: new Date('2025-10-15').toISOString(),
        paymentOverdue: true,
        paymentStatus: 'pending',
        sequentialId: 10,
        status: 'finalized',
        totalAmountCents: 12150,
        totalDueAmountCents: 12150,
        type: 'subscription',
        fileUrl: 'https://example.com/invoices/inv-004.pdf',
      },
      {
        id: 'inv-009',
        number: 'INV-2030-010',
        currency: 'USD',
        issuingDate: new Date('2025-10-01').toISOString(),
        paymentDueDate: new Date('2030-10-15').toISOString(),
        paymentOverdue: false,
        paymentStatus: 'pending',
        sequentialId: 10,
        status: 'pending',
        totalAmountCents: 12150,
        totalDueAmountCents: 12150,
        type: 'subscription',
        fileUrl: 'https://example.com/invoices/inv-004.pdf',
      },
      {
        id: 'inv-005',
        number: 'INV-2025-009',
        currency: 'USD',
        issuingDate: new Date('2025-09-01').toISOString(),
        paymentDueDate: new Date('2025-09-15').toISOString(),
        paymentOverdue: false,
        paymentStatus: 'failed',
        sequentialId: 9,
        status: 'failed',
        totalAmountCents: 8900,
        totalDueAmountCents: 0,
        type: 'add_on',
        fileUrl: 'https://example.com/invoices/inv-005.pdf',
      },
    ]

    const startIndex = (page - 1) * perPage
    const endIndex = startIndex + perPage
    const paginatedItems = mockInvoices.slice(startIndex, endIndex)
    const totalItems = mockInvoices.length
    const totalPages = Math.ceil(totalItems / perPage)

    return HttpResponse.json<PaginatedInvoices>({
      items: paginatedItems,
      totalItems,
      totalPages,
    })
  }),
  http.post(`${BILLING_API_URL}/organization/:organizationId/invoices/:invoiceId/payment-url`, async () => {
    return HttpResponse.json<PaymentUrl>({
      url: 'https://checkout.stripe.com/pay/cs_test_1234567890',
    })
  }),
  http.post(`${BILLING_API_URL}/organization/:organizationId/invoices/:invoiceId/void`, async () => {
    return HttpResponse.json({})
  }),
  http.post(`${BILLING_API_URL}/organization/:organizationId/wallet/top-up`, async () => {
    return HttpResponse.json<PaymentUrl>({
      url: `https://checkout.stripe.com/pay/cs_test_${Date.now()}`,
    })
  }),
]
