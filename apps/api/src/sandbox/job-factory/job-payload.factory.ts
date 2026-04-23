/*
 * Copyright Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { Sandbox } from '../entities/sandbox.entity'
import { BuildInfo } from '../entities/build-info.entity'
import { DockerRegistry } from '../../docker-registry/entities/docker-registry.entity'
import { ProtoJobPayloadFactory } from './proto-job-payload.factory'
import { DtoJobPayloadFactory } from './dto-job-payload.factory'

export interface JobPayloadFactory {
  readonly schemaVersion: string | null

  createSandboxPayload(
    sandbox: Sandbox,
    snapshotRef: string,
    registry?: DockerRegistry,
    entrypoint?: string[],
    metadata?: { [key: string]: string },
    otelEndpoint?: string,
    skipStart?: boolean,
  ): Record<string, any>

  startSandboxPayload(authToken: string, metadata?: { [key: string]: string }): Record<string, any>

  stopSandboxPayload(force?: boolean): Record<string, any>

  recoverSandboxPayload(sandbox: Sandbox): Record<string, any>

  createBackupPayload(backupSnapshotName: string, registry?: DockerRegistry): Record<string, any>

  buildSnapshotPayload(
    buildInfo: BuildInfo,
    organizationId?: string,
    sourceRegistries?: DockerRegistry[],
    registry?: DockerRegistry,
    pushToInternalRegistry?: boolean,
  ): Record<string, any>

  pullSnapshotPayload(
    snapshotName: string,
    registry?: DockerRegistry,
    destinationRegistry?: DockerRegistry,
    destinationRef?: string,
    newTag?: string,
  ): Record<string, any>

  inspectSnapshotInRegistryPayload(snapshotName: string, registry?: DockerRegistry): Record<string, any>

  updateNetworkSettingsPayload(
    networkBlockAll?: boolean,
    networkAllowList?: string,
    networkLimitEgress?: boolean,
  ): Record<string, any>

  forkSandboxPayload(sourceSandboxId: string, newSandboxId: string): Record<string, any>

  createSnapshotFromSandboxPayload(
    sandboxId: string,
    snapshotName: string,
    organizationId: string,
    registry?: DockerRegistry,
  ): Record<string, any>

  resizeSandboxPayload(cpu?: number, memory?: number, disk?: number): Record<string, any>
}

export function createJobPayloadFactory(apiVersion: string): JobPayloadFactory {
  switch (apiVersion) {
    case '1':
      return new ProtoJobPayloadFactory()
    case '2':
      return new DtoJobPayloadFactory()
    default:
      throw new Error(`Unsupported runner API version for job payload factory: ${apiVersion}`)
  }
}
