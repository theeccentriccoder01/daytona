/*
 * Copyright Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import {
  CreateSandboxDTO,
  CreateBackupDTO,
  BuildSnapshotRequestDTO,
  PullSnapshotRequestDTO,
  UpdateNetworkSettingsDTO,
  InspectSnapshotInRegistryRequest,
  RecoverSandboxDTO,
} from '@daytona/runner-api-client'
import { JobPayloadFactory } from './job-payload.factory'
import { Sandbox } from '../entities/sandbox.entity'
import { BuildInfo } from '../entities/build-info.entity'
import { DockerRegistry } from '../../docker-registry/entities/docker-registry.entity'

export class DtoJobPayloadFactory implements JobPayloadFactory {
  readonly schemaVersion = null

  private toRegistryDto(registry: DockerRegistry) {
    return {
      project: registry.project,
      url: registry.url.replace(/^(https?:\/\/)/, ''),
      username: registry.username,
      password: registry.password,
    }
  }

  createSandboxPayload(
    sandbox: Sandbox,
    snapshotRef: string,
    registry?: DockerRegistry,
    entrypoint?: string[],
    metadata?: { [key: string]: string },
    otelEndpoint?: string,
    skipStart?: boolean,
  ): Record<string, any> {
    const payload: CreateSandboxDTO = {
      id: sandbox.id,
      userId: sandbox.organizationId,
      snapshot: snapshotRef,
      osUser: sandbox.osUser,
      cpuQuota: sandbox.cpu,
      gpuQuota: sandbox.gpu,
      memoryQuota: sandbox.mem,
      storageQuota: sandbox.disk,
      env: sandbox.env,
      registry: registry ? this.toRegistryDto(registry) : undefined,
      entrypoint: entrypoint,
      volumes: sandbox.volumes?.map((volume) => ({
        volumeId: volume.volumeId,
        mountPath: volume.mountPath,
        subpath: volume.subpath,
      })),
      networkBlockAll: sandbox.networkBlockAll,
      networkAllowList: sandbox.networkAllowList,
      metadata: metadata,
      authToken: sandbox.authToken,
      otelEndpoint: otelEndpoint,
      skipStart: skipStart,
      organizationId: sandbox.organizationId,
      regionId: sandbox.region,
    }
    return payload
  }

  startSandboxPayload(authToken: string, metadata?: { [key: string]: string }): Record<string, any> {
    return { authToken, metadata }
  }

  stopSandboxPayload(force?: boolean): Record<string, any> {
    return { force }
  }

  recoverSandboxPayload(sandbox: Sandbox): Record<string, any> {
    const payload: RecoverSandboxDTO = {
      userId: sandbox.organizationId,
      snapshot: sandbox.snapshot,
      osUser: sandbox.osUser,
      cpuQuota: sandbox.cpu,
      gpuQuota: sandbox.gpu,
      memoryQuota: sandbox.mem,
      storageQuota: sandbox.disk,
      env: sandbox.env,
      volumes: sandbox.volumes?.map((volume) => ({
        volumeId: volume.volumeId,
        mountPath: volume.mountPath,
        subpath: volume.subpath,
      })),
      networkBlockAll: sandbox.networkBlockAll,
      networkAllowList: sandbox.networkAllowList,
      errorReason: sandbox.errorReason,
      backupErrorReason: sandbox.backupErrorReason,
    }
    return payload
  }

  createBackupPayload(backupSnapshotName: string, registry?: DockerRegistry): Record<string, any> {
    const payload: CreateBackupDTO = {
      snapshot: backupSnapshotName,
      registry: registry ? this.toRegistryDto(registry) : undefined,
    }
    return payload
  }

  buildSnapshotPayload(
    buildInfo: BuildInfo,
    organizationId?: string,
    sourceRegistries?: DockerRegistry[],
    registry?: DockerRegistry,
    pushToInternalRegistry?: boolean,
  ): Record<string, any> {
    const payload: BuildSnapshotRequestDTO = {
      snapshot: buildInfo.snapshotRef,
      dockerfile: buildInfo.dockerfileContent,
      organizationId: organizationId,
      context: buildInfo.contextHashes,
      pushToInternalRegistry: pushToInternalRegistry,
    }

    if (sourceRegistries) {
      payload.sourceRegistries = sourceRegistries.map((r) => this.toRegistryDto(r))
    }

    if (registry) {
      payload.registry = this.toRegistryDto(registry)
    }

    return payload
  }

  pullSnapshotPayload(
    snapshotName: string,
    registry?: DockerRegistry,
    destinationRegistry?: DockerRegistry,
    destinationRef?: string,
    newTag?: string,
  ): Record<string, any> {
    const payload: PullSnapshotRequestDTO = {
      snapshot: snapshotName,
      newTag,
    }

    if (registry) {
      payload.registry = this.toRegistryDto(registry)
    }

    if (destinationRegistry) {
      payload.destinationRegistry = this.toRegistryDto(destinationRegistry)
    }

    if (destinationRef) {
      payload.destinationRef = destinationRef
    }

    return payload
  }

  inspectSnapshotInRegistryPayload(snapshotName: string, registry?: DockerRegistry): Record<string, any> {
    const payload: InspectSnapshotInRegistryRequest = {
      snapshot: snapshotName,
      registry: registry ? this.toRegistryDto(registry) : undefined,
    }
    return payload
  }

  updateNetworkSettingsPayload(
    networkBlockAll?: boolean,
    networkAllowList?: string,
    networkLimitEgress?: boolean,
  ): Record<string, any> {
    const payload: UpdateNetworkSettingsDTO = {
      networkBlockAll,
      networkAllowList,
      networkLimitEgress,
    }
    return payload
  }

  forkSandboxPayload(_sourceSandboxId: string, _newSandboxId: string): Record<string, any> {
    throw new Error('forkSandbox is not supported for v2 runners')
  }

  createSnapshotFromSandboxPayload(
    _sandboxId: string,
    _snapshotName: string,
    _organizationId: string,
    _registry?: DockerRegistry,
  ): Record<string, any> {
    throw new Error('createSnapshotFromSandbox is not supported for v2 runners')
  }

  resizeSandboxPayload(cpu?: number, memory?: number, disk?: number): Record<string, any> {
    return { cpu, memory, disk }
  }
}
