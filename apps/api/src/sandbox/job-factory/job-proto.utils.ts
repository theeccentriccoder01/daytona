/*
 * Copyright Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { fromJson, type Message } from '@bufbuild/protobuf'
import type { GenMessage } from '@bufbuild/protobuf/codegenv2'
import {
  CreateSandboxPayloadSchema,
  StartSandboxPayloadSchema,
  StopSandboxPayloadSchema,
  ResizeSandboxPayloadSchema,
  UpdateNetworkSettingsPayloadSchema,
  PullSnapshotPayloadSchema,
  InspectSnapshotInRegistryPayloadSchema,
  ForkSandboxPayloadSchema,
  SnapshotSandboxPayloadSchema,
  CreateSandboxResultSchema,
  StartSandboxResultSchema,
  ForkSandboxResultSchema,
  SnapshotSandboxResultSchema,
  SnapshotInfoResponseSchema,
  SnapshotDigestResponseSchema,
} from '@daytona/runner-proto'
import { JobType } from '../enums/job-type.enum'

type AnySchema = GenMessage<Message>

const PAYLOAD_SCHEMAS: Partial<Record<JobType, AnySchema>> = {
  [JobType.CREATE_SANDBOX]: CreateSandboxPayloadSchema as AnySchema,
  [JobType.START_SANDBOX]: StartSandboxPayloadSchema as AnySchema,
  [JobType.STOP_SANDBOX]: StopSandboxPayloadSchema as AnySchema,
  [JobType.RESIZE_SANDBOX]: ResizeSandboxPayloadSchema as AnySchema,
  [JobType.PULL_SNAPSHOT]: PullSnapshotPayloadSchema as AnySchema,
  [JobType.INSPECT_SNAPSHOT_IN_REGISTRY]: InspectSnapshotInRegistryPayloadSchema as AnySchema,
  [JobType.UPDATE_SANDBOX_NETWORK_SETTINGS]: UpdateNetworkSettingsPayloadSchema as AnySchema,
  [JobType.FORK_SANDBOX]: ForkSandboxPayloadSchema as AnySchema,
  [JobType.SNAPSHOT_SANDBOX]: SnapshotSandboxPayloadSchema as AnySchema,
}

const RESULT_SCHEMAS: Partial<Record<JobType, AnySchema>> = {
  [JobType.CREATE_SANDBOX]: CreateSandboxResultSchema as AnySchema,
  [JobType.START_SANDBOX]: StartSandboxResultSchema as AnySchema,
  [JobType.FORK_SANDBOX]: ForkSandboxResultSchema as AnySchema,
  [JobType.SNAPSHOT_SANDBOX]: SnapshotSandboxResultSchema as AnySchema,
  [JobType.PULL_SNAPSHOT]: SnapshotInfoResponseSchema as AnySchema,
  [JobType.INSPECT_SNAPSHOT_IN_REGISTRY]: SnapshotDigestResponseSchema as AnySchema,
}

function toPlainObject(value: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {}
  for (const [k, v] of Object.entries(value)) {
    if (k === '$typeName' || k === '$unknown') continue
    result[k] = convertValue(v)
  }
  return result
}

function convertValue(value: any): any {
  if (typeof value === 'bigint') return Number(value)
  if (Array.isArray(value)) return value.map(convertValue)
  if (value && typeof value === 'object') return toPlainObject(value)
  return value
}

export function parseProtoPayload(jobType: JobType, parsed: Record<string, any>): Record<string, any> | null {
  const schema = PAYLOAD_SCHEMAS[jobType]
  if (!schema) return null
  return toPlainObject(fromJson(schema, parsed))
}

export function parseProtoResult(jobType: JobType, parsed: Record<string, any>): Record<string, any> | null {
  const schema = RESULT_SCHEMAS[jobType]
  if (!schema) return null
  return toPlainObject(fromJson(schema, parsed))
}
